# Uruchom przed publikacja. Dopisuje w index.html przy kazdym skrypcie skrot jego zawartosci (?v=...),
# zeby po zmianie pliku przegladarka od razu wziela nowy, a nie stary z pamieci podrecznej.
$folder = Split-Path $PSScriptRoot
$strona = Join-Path $folder 'index.html'
$utf8 = New-Object Text.UTF8Encoding($false)
$sha = [Security.Cryptography.SHA1]::Create()
$stara = [IO.File]::ReadAllText($strona, $utf8)
$nowa = [regex]::Replace($stara, '(<script src=")([^"?]+)(?:\?v=\w+)?(")', {
    param($m)
    $bajty = [IO.File]::ReadAllBytes((Join-Path $folder $m.Groups[2].Value))
    $skrot = -join ($sha.ComputeHash($bajty)[0..3] | ForEach-Object { $_.ToString('x2') })
    $m.Groups[1].Value + $m.Groups[2].Value + '?v=' + $skrot + $m.Groups[3].Value
})
if ($nowa -ceq $stara) { 'Wersje sa aktualne.'; return }
[IO.File]::WriteAllText($strona, $nowa, $utf8)
'Zaktualizowano wersje w index.html.'