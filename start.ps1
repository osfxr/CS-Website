$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
Push-Location $Root
try {
    if (-not (Test-Path "out")) {
        New-Item -ItemType Directory -Path "out" | Out-Null
    }
    Write-Host "Compiling Java 21 Academy Server..."
    javac --release 21 -encoding UTF-8 -d out server\JavaAcademyServer.java
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
    $port = if ($args.Count -gt 0) { $args[0] } else { "8765" }
    Write-Host "Starting Java 21 Academy at http://127.0.0.1:$port"
    java -cp out JavaAcademyServer $port
} finally {
    Pop-Location
}
