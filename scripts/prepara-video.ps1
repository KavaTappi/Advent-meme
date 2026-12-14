param(
    [Parameter(Mandatory = $true, Position = 0)]
    [ValidateNotNullOrEmpty()]
    [string]$Path
)

$ErrorActionPreference = 'Stop'

foreach ($program in @('ffprobe', 'ffmpeg')) {
    if (-not (Get-Command $program -ErrorAction SilentlyContinue)) {
        throw "Serve $program nel PATH. Installa FFmpeg e riapri PowerShell."
    }
}

$source = (Resolve-Path -LiteralPath $Path -ErrorAction Stop).ProviderPath
if (-not (Test-Path -LiteralPath $source -PathType Leaf)) {
    throw "Non e' un file: $source"
}

function Get-MediaInfo([string]$file) {
    $result = & ffprobe -v error -show_entries format=format_name:stream=codec_type,codec_name,pix_fmt -of json -- $file
    if ($LASTEXITCODE -ne 0) { throw "Impossibile leggere il video: $file" }
    return ($result | ConvertFrom-Json)
}

function Test-WebCompatible($info) {
    $videos = @($info.streams | Where-Object codec_type -eq 'video')
    $audios = @($info.streams | Where-Object codec_type -eq 'audio')
    return ($info.format.format_name -split ',' -contains 'mp4') -and
        ($videos.Count -eq 1) -and ($videos[0].codec_name -eq 'h264') -and
        ($videos[0].pix_fmt -eq 'yuv420p') -and
        (@($audios | Where-Object codec_name -ne 'aac').Count -eq 0)
}

$info = Get-MediaInfo $source
if (-not @($info.streams | Where-Object codec_type -eq 'video').Count) {
    throw "Il file non contiene una traccia video: $source"
}
if (Test-WebCompatible $info) {
    Write-Output "Gia' compatibile (MP4, H.264, AAC se presente): $source"
    exit 0
}

$folder = Split-Path -Parent $source
$name = [IO.Path]::GetFileNameWithoutExtension($source)
$destination = Join-Path $folder "$name-web.mp4"
if (Test-Path -LiteralPath $destination) {
    throw "Esiste gia' $destination. Rinominalo o rimuovilo prima di riconvertire."
}

$temporary = Join-Path $folder ".$name.$([guid]::NewGuid().ToString('N')).tmp.mp4"
try {
    $hasAudio = @($info.streams | Where-Object codec_type -eq 'audio').Count -gt 0
    $arguments = @('-hide_banner', '-loglevel', 'error', '-nostdin', '-i', $source,
        '-map', '0:v:0')
    if ($hasAudio) { $arguments += @('-map', '0:a:0') }
    $arguments += @('-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23',
        '-vf', 'scale=in_range=auto:out_range=tv,format=yuv420p',
        '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', $temporary)
    & ffmpeg @arguments
    if ($LASTEXITCODE -ne 0) { throw "Conversione fallita: $source" }
    if (-not (Test-WebCompatible (Get-MediaInfo $temporary))) {
        throw "La verifica del file convertito non e' riuscita: $temporary"
    }
    Move-Item -LiteralPath $temporary -Destination $destination
    Write-Output "Video compatibile creato: $destination"
    Write-Output "Usa questo file nel campo videoGallery di js/content.js. L'originale e' invariato."
} finally {
    if (Test-Path -LiteralPath $temporary) { Remove-Item -LiteralPath $temporary }
}
