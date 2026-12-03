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
    git push origin main
    Write-Host "Synced to origin/main."
}
finally {
    Pop-Location
}
