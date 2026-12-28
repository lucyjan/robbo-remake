# Uruchom przed publikacja. Dopisuje w stronach gry i edytora przy kazdym skrypcie i stylu skrot jego zawartosci (?v=...),
# zeby po zmianie pliku przegladarka od razu wziela nowy, a nie stary z pamieci podrecznej.
# Pilnuje tez, zeby numer wersji byl ten sam w pomocy w grze, w README.md i na gorze CHANGELOG.md.
$folder = Split-Path $PSScriptRoot
$utf8 = New-Object Text.UTF8Encoding($false)
$sha = [Security.Cryptography.SHA1]::Create()
foreach ($nazwa in 'index.html', 'edytor.html') {
    $strona = Join-Path $folder $nazwa
    $stara = [IO.File]::ReadAllText($strona, $utf8)
    $nowa = [regex]::Replace($stara, '(<script src="|<link rel="(?:stylesheet|prefetch)" href=")([^"?]+)(?:\?v=\w+)?(")', {
        param($m)
        $bajty = [IO.File]::ReadAllBytes((Join-Path $folder $m.Groups[2].Value))
        $skrot = -join ($sha.ComputeHash($bajty)[0..3] | ForEach-Object { $_.ToString('x2') })
        $m.Groups[1].Value + $m.Groups[2].Value + '?v=' + $skrot + $m.Groups[3].Value
    })
    if ($nowa -ceq $stara) { "Wersje w $nazwa sa aktualne."; continue }
    [IO.File]::WriteAllText($strona, $nowa, $utf8)
    "Zaktualizowano wersje w $nazwa."
}
$numery = foreach ($m in @(('kod\sceny\pomoc.js', "WERSJA = '([\d.]+)'"), ('README.md', 'Version \*\*([\d.]+)\*\*'), ('CHANGELOG.md', '(?m)^## ([\d.]+)'))) {
    [regex]::Match([IO.File]::ReadAllText((Join-Path $folder $m[0]), $utf8), $m[1]).Groups[1].Value
}
if (@($numery | Select-Object -Unique).Count -ne 1) { "UWAGA: rozne numery wersji: gra $($numery[0]), README $($numery[1]), CHANGELOG $($numery[2])" }
