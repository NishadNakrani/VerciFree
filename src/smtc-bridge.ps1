# Persistent streaming Windows SMTC bridge for VerciFree
# First-class Mochy priority + Spotify / Apple Music / Media support.
# Emits one JSON line every ~200ms on stdout and accepts JSON command lines on stdin.

$ErrorActionPreference = 'SilentlyContinue'
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
[Console]::InputEncoding  = [System.Text.Encoding]::UTF8

Add-Type -AssemblyName System.Runtime.WindowsRuntime
[void][Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager, Windows.Media.Control, ContentType = WindowsRuntime]
[void][Windows.Storage.Streams.IRandomAccessStreamWithContentType, Windows.Storage.Streams, ContentType = WindowsRuntime]

$script:AsTaskGeneric = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {
    $_.Name -eq 'AsTask' -and
    $_.GetParameters().Count -eq 1 -and
    $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1'
})[0]

function Wait-WinRtOp {
    param($Operation, [Type]$ResultType)
    if ($null -eq $Operation) { return $null }
    try {
        $task = $script:AsTaskGeneric.MakeGenericMethod($ResultType).Invoke($null, @($Operation))
        if ($task.Wait(2200) -and -not $task.IsFaulted) {
            return $task.Result
        }
    } catch {}
    return $null
}

$script:Mgr = $null
function Get-Manager {
    if ($null -eq $script:Mgr) {
        $op = [Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager]::RequestAsync()
        $script:Mgr = Wait-WinRtOp -Operation $op -ResultType ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager])
    }
    return $script:Mgr
}

function Get-FriendlySource {
    param([string]$AppId)
    if ([string]::IsNullOrWhiteSpace($AppId)) { return 'Media' }
    $low = $AppId.ToLowerInvariant()
    if ($low -like '*mochy*')       { return 'Mochy' }
    if ($low -like '*spotify*')     { return 'Spotify' }
    if ($low -like '*applemusic*' -or $low -like '*apple*music*' -or $low -like '*itunes*') { return 'Apple Music' }
    if ($low -like '*chrome*')      { return 'Chrome' }
    if ($low -like '*msedge*' -or $low -like '*edge*') { return 'Edge' }
    if ($low -like '*firefox*')     { return 'Firefox' }
    if ($low -like '*brave*')       { return 'Brave' }
    if ($low -like '*opera*')       { return 'Opera' }
    if ($low -like '*tidal*')       { return 'TIDAL' }
    if ($low -like '*vlc*')         { return 'VLC' }
    if ($low -like '*youtube*')     { return 'YouTube Music' }
    $clean = ($AppId -split '!' | Select-Object -Last 1)
    $clean = ($clean -split '\\' | Select-Object -Last 1)
    $clean = $clean -replace '\.exe$', ''
    $clean = $clean -replace '[-_ ]v?\d+\.\d+.*$', ''
    $clean = $clean -replace '[-_ ](win|x64|x86|amd64|arm64).*$', ''
    if ([string]::IsNullOrWhiteSpace($clean)) { return 'Media' }
    return $clean.Trim()
}

function Get-BestSession {
    param([string]$Pref)
    $mgr = Get-Manager
    if ($null -eq $mgr) { return $null }
    $sessions = $mgr.GetSessions()
    if ($null -eq $sessions -or $sessions.Count -eq 0) {
        return $mgr.GetCurrentSession()
    }
    $best = $null
    $bestScore = -1
    foreach ($s in $sessions) {
        try {
            $id = [string]$s.SourceAppUserModelId
            $low = $id.ToLowerInvariant()
            $pb = $s.GetPlaybackInfo()
            $playing = ($null -ne $pb -and [string]$pb.PlaybackStatus -eq 'Playing')
            $isMochy   = ($low -like '*mochy*')
            $isSpotify = ($low -like '*spotify*')
            $isApple   = ($low -like '*applemusic*' -or $low -like '*apple*music*' -or $low -like '*itunes*')
            $isBrowser = ($low -like '*brave*' -or $low -like '*chrome*' -or $low -like '*msedge*' -or $low -like '*firefox*' -or $low -like '*opera*')

            if ($Pref -eq 'mochy'   -and -not $isMochy)   { continue }
            if ($Pref -eq 'spotify' -and -not $isSpotify) { continue }
            if ($Pref -eq 'apple'   -and -not $isApple)   { continue }

            $score = 0
            # Dedicated music players ALWAYS beat browsers (so YouTube videos in Brave never hijack Mochy!)
            if ($isMochy)   { $score += 220 }
            if ($isSpotify) { $score += 180 }
            if ($isApple)   { $score += 180 }
            if ($isBrowser) { $score += 10 }
            if ($playing)   { $score += 120 }
            if ($score -gt $bestScore) {
                $bestScore = $score
                $best = $s
            }
        } catch {}
    }
    # If locked to 'mochy', never fall back to Brave/Chrome!
    if ($null -eq $best -and $Pref -eq 'auto') {
        $best = $mgr.GetCurrentSession()
    }
    return $best
}

# Read stdin commands asynchronously without blocking poll loop
$cmdQueue = [System.Collections.Concurrent.ConcurrentQueue[string]]::new()
$stdinTask = [System.Threading.Tasks.Task]::Run([Action]{
    while ($true) {
        $line = [Console]::In.ReadLine()
        if ($null -eq $line) { break }
        $cmdQueue.Enqueue($line)
    }
})

$pref = 'mochy'
$lastThumbKey = ''
$lastThumbData = ''
$lastRawPos = -1.0
$lastRawTrack = ''
$lastRawPosChangeUtc = [DateTimeOffset]::UtcNow

while ($true) {
    $cmdLine = $null
    while ($cmdQueue.TryDequeue([ref]$cmdLine)) {
        try {
            $cmd = $cmdLine | ConvertFrom-Json
            if ($cmd.type -eq 'pref' -and $cmd.value) {
                $pref = [string]$cmd.value
            } elseif ($cmd.type -eq 'quit') {
                exit 0
            } elseif ($cmd.type -eq 'control') {
                $ctrlSession = Get-BestSession -Pref $pref
                if ($null -ne $ctrlSession) {
                    switch ([string]$cmd.action) {
                        'toggle' { [void](Wait-WinRtOp -Operation ($ctrlSession.TryTogglePlayPauseAsync()) -ResultType ([bool])) }
                        'play'   { [void](Wait-WinRtOp -Operation ($ctrlSession.TryPlayAsync()) -ResultType ([bool])) }
                        'pause'  { [void](Wait-WinRtOp -Operation ($ctrlSession.TryPauseAsync()) -ResultType ([bool])) }
                        'next'   { [void](Wait-WinRtOp -Operation ($ctrlSession.TrySkipNextAsync()) -ResultType ([bool])) }
                        'prev'   { [void](Wait-WinRtOp -Operation ($ctrlSession.TrySkipPreviousAsync()) -ResultType ([bool])) }
                    }
                }
            }
        } catch {}
    }

    $payload = [ordered]@{
        ok          = $true
        hasMedia    = $false
        playing     = $false
        title       = ''
        artist      = ''
        album       = ''
        source      = ''
        mochyOpen   = $false
        spotifyOpen = $false
        appleOpen   = $false
        sources     = @()
        position    = 0.0
        duration    = 0.0
        thumbKey    = ''
        thumbnail   = $null
        ts          = [DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds()
    }

    $mgr = Get-Manager
    if ($null -ne $mgr) {
        $srcList = @()
        try {
            foreach ($s in $mgr.GetSessions()) {
                $sid = ([string]$s.SourceAppUserModelId).ToLowerInvariant()
                if ($sid -like '*mochy*') { $payload.mochyOpen = $true }
                if ($sid -like '*spotify*') { $payload.spotifyOpen = $true }
                if ($sid -like '*applemusic*' -or $sid -like '*apple*music*' -or $sid -like '*itunes*') { $payload.appleOpen = $true }
                $srcList += (Get-FriendlySource -AppId ([string]$s.SourceAppUserModelId))
            }
        } catch {}
        $payload.sources = @($srcList | Select-Object -Unique)

        $session = Get-BestSession -Pref $pref
        if ($null -ne $session) {
            try {
                $props = Wait-WinRtOp -Operation ($session.TryGetMediaPropertiesAsync()) -ResultType ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionMediaProperties])
                if ($null -ne $props -and -not [string]::IsNullOrWhiteSpace($props.Title)) {
                    $pb = $session.GetPlaybackInfo()
                    $tl = $session.GetTimelineProperties()
                    $isPlaying = ($null -ne $pb -and [string]$pb.PlaybackStatus -eq 'Playing')
                    $title  = ([string]$props.Title).Trim()
                    $artist = ([string]$props.Artist).Trim()
                    $album  = ([string]$props.AlbumTitle).Trim()
                    $src    = Get-FriendlySource -AppId ([string]$session.SourceAppUserModelId)
                    $tk     = "$src|$artist|$title|$album"
                    $nowUtc = [DateTimeOffset]::UtcNow

                    $pos = 0.0
                    $dur = 0.0
                    if ($null -ne $tl) {
                        $dur = [math]::Max(0.0, ($tl.EndTime - $tl.StartTime).TotalSeconds)
                        $rawPos = [math]::Max(0.0, ($tl.Position - $tl.StartTime).TotalSeconds)

                        # Track when raw SMTC Position actually changes so stale LastUpdatedTime cannot pull clock backward!
                        if ($tk -ne $lastRawTrack -or [math]::Abs($rawPos - $lastRawPos) -gt 0.01) {
                            $lastRawTrack = $tk
                            $lastRawPos = $rawPos
                            $lastRawPosChangeUtc = $nowUtc
                        }

                        if ($isPlaying -and $tl.LastUpdatedTime.Year -gt 2000) {
                            $winRtElapsed = ($nowUtc - $tl.LastUpdatedTime.ToUniversalTime()).TotalSeconds
                            if ($winRtElapsed -ge 0 -and $winRtElapsed -lt 300) {
                                $pos = $rawPos + $winRtElapsed
                            } else {
                                $pos = $rawPos + ($nowUtc - $lastRawPosChangeUtc).TotalSeconds
                            }
                        } else {
                            $pos = $rawPos
                        }
                        if ($dur -gt 0 -and $pos -gt $dur) { $pos = $dur }
                    }

                    $payload.thumbKey = $tk
                    if ($tk -ne $lastThumbKey) {
                        $lastThumbKey = $tk
                        $lastThumbData = ''
                        if ($null -ne $props.Thumbnail) {
                            try {
                                $ws = Wait-WinRtOp -Operation ($props.Thumbnail.OpenReadAsync()) -ResultType ([Windows.Storage.Streams.IRandomAccessStreamWithContentType])
                                if ($null -ne $ws) {
                                    $ns = [System.IO.WindowsRuntimeStreamExtensions]::AsStreamForRead($ws)
                                    $ms = New-Object System.IO.MemoryStream
                                    $ns.CopyTo($ms)
                                    $bytes = $ms.ToArray()
                                    $ms.Dispose(); $ns.Dispose()
                                    $ct = [string]$ws.ContentType
                                    if ([string]::IsNullOrWhiteSpace($ct)) { $ct = 'image/jpeg' }
                                    $ws.Dispose()
                                    if ($bytes.Length -gt 0 -and $bytes.Length -lt 2097152) {
                                        $lastThumbData = "data:$ct;base64," + [Convert]::ToBase64String($bytes)
                                    }
                                }
                            } catch {}
                        }
                        $payload.thumbnail = $lastThumbData
                    }

                    $payload.hasMedia = $true
                    $payload.playing  = $isPlaying
                    $payload.title    = $title
                    $payload.artist   = $artist
                    $payload.album    = $album
                    $payload.source   = $src
                    $payload.position = [math]::Round($pos, 3)
                    $payload.duration = [math]::Round($dur, 3)
                    $payload.ts       = $nowUtc.ToUnixTimeMilliseconds()
                }
            } catch {}
        }
    }

    $json = $payload | ConvertTo-Json -Compress -Depth 4
    [Console]::Out.WriteLine($json)
    [Console]::Out.Flush()

    if ($stdinTask.IsCompleted -and $cmdQueue.IsEmpty) {
        break
    }
    Start-Sleep -Milliseconds 200
}
