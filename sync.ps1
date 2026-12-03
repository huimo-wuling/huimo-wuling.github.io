param(
    [string]$Message = "Update site"
)

$ErrorActionPreference = "Stop"
Push-Location $PSScriptRoot

try {
    git add -A

    if (git diff --cached --quiet) {
        Write-Host "No changes to sync."
        return
    }

    git commit -m $Message
    if ($LASTEXITCODE -ne 0) {
        throw "git commit failed with exit code $LASTEXITCODE"
    }

    git push origin main
    if ($LASTEXITCODE -ne 0) {
        throw "git push failed with exit code $LASTEXITCODE"
    }

    Write-Host "Synced to origin/main."
}
finally {
    Pop-Location
}
