# Generates a timestamped UN ICT Security Evidence Report (UN_ICT_Security_Evidence_Report.txt).
# Usage (PowerShell):
#   powershell -ExecutionPolicy Bypass -File ".\scripts\generate_evidence_packet.ps1"

$ErrorActionPreference = "Continue"
$env:PATH = "C:\Program Files\nodejs;$env:PATH"
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

$outFile = Join-Path $root "UN_ICT_Security_Evidence_Report.txt"
$nowUtc = (Get-Date).ToUniversalTime().ToString("yyyy-MM-ddTHH:mm:ssZ")
$gitSha = (git rev-parse --short HEAD 2>$null)
$gitBranch = (git rev-parse --abbrev-ref HEAD 2>$null)
$nodeVer = (node --version 2>$null)

$lines = New-Object System.Collections.Generic.List[string]
$lines.Add("========================================================================")
$lines.Add("  UN HOUSE ABUJA VISITOR MANAGEMENT SYSTEM (UNVMS)")
$lines.Add("  UN ICT SECURITY EVIDENCE & VERIFICATION REPORT")
$lines.Add("========================================================================")
$lines.Add("Generated (UTC): $nowUtc")
$lines.Add("Git Branch/SHA : $gitBranch @ $gitSha")
$lines.Add("Node.js Runtime: $nodeVer")
$lines.Add("Firebase Proj  : unhouse-vms-abj26")
$lines.Add("")

$lines.Add("---- [1] 6-STAGE STATIC CODE & RULES SCAN (run_code_scan.js) ----")
$scanOut = (node run_code_scan.js 2>&1) -join "`n"
$lines.Add($scanOut)
$lines.Add("")

$lines.Add("---- [2] CRYPTOGRAPHIC FILE INTEGRITY (SHA-256 CHECKSUMS) ----")
$keyFiles = @(
  "firebase-app\firestore.rules",
  "firebase-app\firebase.json",
  "firebase-app\functions\index.js",
  "firebase-app\public\trust.html",
  "firebase-app\public\.well-known\security.txt",
  "firebase-app\test\firestore.rules.test.js",
  "docs\UN_ICT_Entra_ID_SSO_Guide.md"
)
foreach ($f in $keyFiles) {
  $full = Join-Path $root $f
  if (Test-Path $full) {
    $h = (Get-FileHash $full -Algorithm SHA256).Hash
    $lines.Add("$h  $f")
  } else {
    $lines.Add("MISSING                                                           $f")
  }
}
$lines.Add("")

$lines.Add("---- [3] BACKEND CLOUD FUNCTIONS DEPENDENCY AUDIT (npm audit) ----")
Push-Location (Join-Path $root "firebase-app\functions")
$auditOut = (npm.cmd audit --omit=dev 2>&1) -join "`n"
$lines.Add($auditOut)
Pop-Location
$lines.Add("")

$lines.Add("---- [4] RFC 9116 SECURITY.TXT CONTENTS ----")
$secTxt = Join-Path $root "firebase-app\public\.well-known\security.txt"
if (Test-Path $secTxt) {
  $lines.Add((Get-Content $secTxt -Raw))
}
$lines.Add("")

$lines.Add("---- [5] DEPLOYED CLOUD FUNCTIONS STATUS (if authenticated) ----")
Push-Location (Join-Path $root "firebase-app")
$fnOut = (npx.cmd firebase-tools functions:list --project unhouse-vms-abj26 2>&1) -join "`n"
$lines.Add($fnOut)
Pop-Location
$lines.Add("")
$lines.Add("========================================================================")
$lines.Add("Attach alongside GitHub Actions CodeQL SARIF & Semgrep workflow logs.")
$lines.Add("========================================================================")

[System.IO.File]::WriteAllText($outFile, ($lines -join "`r`n"), (New-Object System.Text.UTF8Encoding($false)))
Write-Host "Security Evidence Report written to: $outFile"
