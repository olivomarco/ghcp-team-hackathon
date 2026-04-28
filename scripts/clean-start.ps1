$ErrorActionPreference = 'Stop'

$repoRoot = Split-Path -Parent $PSScriptRoot
$githubDir = Join-Path $repoRoot '.github'

New-Item -ItemType Directory -Path $githubDir -Force | Out-Null
Set-Content -Path (Join-Path $githubDir 'copilot-instructions.md') -Value ''

$agentsDir = Join-Path $githubDir 'agents'
$skillsDir = Join-Path $githubDir 'skills'
$workflowsDir = Join-Path $githubDir 'workflows'

if (Test-Path $agentsDir) {
    Remove-Item -Path $agentsDir -Recurse -Force
}

if (Test-Path $skillsDir) {
    Remove-Item -Path $skillsDir -Recurse -Force
}

if (Test-Path $workflowsDir) {
    Get-ChildItem -Path $workflowsDir -Force | Remove-Item -Recurse -Force
}
else {
    New-Item -ItemType Directory -Path $workflowsDir -Force | Out-Null
}

$originUrl = git -C $repoRoot remote get-url origin 2>$null
if ($LASTEXITCODE -eq 0 -and $originUrl) {
    git -C $repoRoot remote remove origin
}

Write-Host 'Repository reset for a clean team-sprint start.'