# Prosty serwer podgladu: udostepnia ten folder tylko na tym komputerze.
param([int]$Port = 8123)

$folder = [IO.Path]::GetFullPath($PSScriptRoot).TrimEnd('\') + '\'
$typy = @{
    '.html' = 'text/html; charset=utf-8'; '.js' = 'text/javascript; charset=utf-8'
    '.css' = 'text/css; charset=utf-8'; '.json' = 'application/json; charset=utf-8'
    '.png' = 'image/png'; '.ogg' = 'audio/ogg'; '.mp3' = 'audio/mpeg'; '.wav' = 'audio/wav'
}

$serwer = New-Object Net.HttpListener
$serwer.Prefixes.Add("http://localhost:$Port/")
$serwer.Start()
Write-Host "Gra: http://localhost:$Port/   Fragmenty: http://localhost:$Port/fragmenty.html"

while ($serwer.IsListening) {
    $polaczenie = $serwer.GetContext()
    $odpowiedz = $polaczenie.Response
    try {
        $sciezka = [Uri]::UnescapeDataString($polaczenie.Request.Url.AbsolutePath).TrimStart('/')
        if ($sciezka -eq '_zmiany') {
            # Czas ostatniej zmiany w plikach gry, dla podgladu na zywo.
            $ostatnia = (Get-ChildItem ($folder + 'kod'), ($folder + 'dane'), ($folder + 'index.html'), ($folder + 'edytor.html') -Recurse -File | Measure-Object LastWriteTimeUtc -Maximum).Maximum.Ticks
            $bajty = [Text.Encoding]::ASCII.GetBytes([string]$ostatnia)
            $odpowiedz.OutputStream.Write($bajty, 0, $bajty.Length)
            continue
        }
        $plik = [IO.Path]::GetFullPath([IO.Path]::Combine($folder, $sciezka))
        if ([IO.Directory]::Exists($plik)) { $plik = [IO.Path]::Combine($plik, 'index.html') }
        if ($plik.StartsWith($folder, [StringComparison]::OrdinalIgnoreCase) -and [IO.File]::Exists($plik)) {
            $typ = $typy[[IO.Path]::GetExtension($plik).ToLower()]
            if (-not $typ) { $typ = 'application/octet-stream' }
            $bajty = [IO.File]::ReadAllBytes($plik)
            $odpowiedz.ContentType = $typ
            $odpowiedz.Headers['Cache-Control'] = 'no-store'
            $odpowiedz.ContentLength64 = $bajty.Length
            $odpowiedz.OutputStream.Write($bajty, 0, $bajty.Length)
        } else {
            $odpowiedz.StatusCode = 404
        }
    } catch {
        Write-Host "Blad: $_"
    } finally {
        try { $odpowiedz.Close() } catch { }
    }
}
