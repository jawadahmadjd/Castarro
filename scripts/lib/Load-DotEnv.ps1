# Loads KEY=VALUE pairs from the repository's .env into this PowerShell session.
# Variables that are already set (for example GitHub Actions secrets) are kept.
# Usage: . (Join-Path $PSScriptRoot "lib\Load-DotEnv.ps1")

function Import-CastarroDotEnv {
    param([string]$Path)

    if (-not $Path) {
        $Path = if ($env:CASTARRO_ENV_FILE) { $env:CASTARRO_ENV_FILE } else { Join-Path (Split-Path -Parent (Split-Path -Parent $PSScriptRoot)) ".env" }
    }
    if (-not (Test-Path -LiteralPath $Path -PathType Leaf)) {
        return
    }

    foreach ($Raw in Get-Content -LiteralPath $Path -Encoding UTF8) {
        $Line = $Raw.Trim()
        if (-not $Line -or $Line.StartsWith("#") -or -not $Line.Contains("=")) {
            continue
        }
        $Index = $Line.IndexOf("=")
        $Key = $Line.Substring(0, $Index).Trim() -replace '^export\s+', ''
        $Value = $Line.Substring($Index + 1).Trim()
        if ($Value.Length -ge 2 -and $Value[0] -eq $Value[$Value.Length - 1] -and ($Value[0] -eq '"' -or $Value[0] -eq "'")) {
            $Value = $Value.Substring(1, $Value.Length - 2)
        } elseif ($Value.Contains(" #")) {
            $Value = $Value.Substring(0, $Value.IndexOf(" #")).TrimEnd()
        }
        if ($Key -and -not (Test-Path -Path "Env:$Key")) {
            Set-Item -Path "Env:$Key" -Value $Value
        }
    }
}

Import-CastarroDotEnv
