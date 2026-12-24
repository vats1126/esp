<#
.SYNOPSIS
  One-time Windows PowerShell helper to generate a dedicated PKCS12 release keystore
  for Should I? (in.shouldi.planner) outside the repository and store GitHub Actions
  signing secrets securely via authenticated gh CLI stdin.

.NOTES
  - Never overwrites an existing keystore.
  - Never prints passwords, private keys, or base64 keystore contents.
  - Keep an encrypted offline backup of the keystore and password separately.
#>
[CmdletBinding()]
param(
  [string]$Repo = "vats1126/ai-",
  [string]$Environment = "android-release",
  [string]$KeystorePath = (Join-Path $env:USERPROFILE ".android\should-i-release.p12"),
  [string]$Alias = "should-i-release"
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

function Require-Command([string]$Name) {
  if (-not (Get-Command $Name -ErrorAction SilentlyContinue)) {
    throw "Required tool '$Name' was not found on PATH. Install it and retry."
  }
}

Require-Command "keytool"
Require-Command "gh"

Write-Host "Checking GitHub CLI authentication..." -ForegroundColor Cyan
gh auth status
if ($LASTEXITCODE -ne 0) {
  throw "GitHub CLI is not authenticated. Run 'gh auth login' first."
}

$ksDir = Split-Path -Parent $KeystorePath
if (-not (Test-Path $ksDir)) {
  New-Item -ItemType Directory -Path $ksDir -Force | Out-Null
}

$pass1 = $null
$pass2 = $null
$plainPass = $null
$bstr = [IntPtr]::Zero

try {
  $pass1 = Read-Host -Prompt "Enter release keystore password (min 12 chars, hidden)" -AsSecureString
  if (Test-Path $KeystorePath) {
    Write-Host "Existing keystore found at $KeystorePath — reusing it without overwriting." -ForegroundColor Yellow
  } else {
    $pass2 = Read-Host -Prompt "Confirm release keystore password (hidden)" -AsSecureString
    $b1 = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($pass1)
    $b2 = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($pass2)
    $p1 = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($b1)
    $p2 = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($b2)
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b1)
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b2)
    if ($p1.Length -lt 12) { throw "Password must be at least 12 characters." }
    if ($p1 -cne $p2) { throw "Passwords do not match." }
    $p2 = $null
    $env:SHOULD_I_KS_PASS = $p1

    Write-Host "Generating dedicated PKCS12 release keystore..." -ForegroundColor Cyan
    & keytool -genkeypair -v `
      -storetype PKCS12 `
      -keystore $KeystorePath `
      -alias $Alias `
      -keyalg RSA `
      -keysize 4096 `
      -validity 10950 `
      -dname "CN=Should I Planner, OU=Mobile, O=Should I, L=Mysuru, ST=Karnataka, C=IN" `
      -storepass:env SHOULD_I_KS_PASS `
      -keypass:env SHOULD_I_KS_PASS
    if ($LASTEXITCODE -ne 0) { throw "keytool failed to create keystore." }
    $p1 = $null
  }

  $bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($pass1)
  $plainPass = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr)
  $env:SHOULD_I_KS_PASS = $plainPass

  # Extract public SHA-256 certificate fingerprint (non-secret)
  $certOut = & keytool -list -v -keystore $KeystorePath -alias $Alias -storepass:env SHOULD_I_KS_PASS 2>&1
  if ($LASTEXITCODE -ne 0) { throw "Failed to read keystore certificate. Check password and alias." }
  $shaLine = ($certOut | Select-String -Pattern "SHA256:" | Select-Object -First 1).Line
  if (-not $shaLine) { throw "Could not extract SHA-256 certificate fingerprint." }
  $shaHex = ($shaLine -replace ".*SHA256:\s*", "") -replace ":", ""
  $shaHex = $shaHex.Trim().ToUpperInvariant()

  # Encode binary keystore bytes without line breaks
  $bytes = [System.IO.File]::ReadAllBytes($KeystorePath)
  $b64 = [Convert]::ToBase64String($bytes)

  Write-Host "Uploading signing secrets to GitHub ($Repo, environment: $Environment) via stdin..." -ForegroundColor Cyan
  gh api --method PUT "repos/$Repo/environments/$Environment" | Out-Null

  $b64 | gh secret set ANDROID_KEYSTORE_BASE64 --repo $Repo --env $Environment
  if ($LASTEXITCODE -ne 0) { throw "Failed setting ANDROID_KEYSTORE_BASE64." }

  $plainPass | gh secret set ANDROID_KEYSTORE_PASSWORD --repo $Repo --env $Environment
  if ($LASTEXITCODE -ne 0) { throw "Failed setting ANDROID_KEYSTORE_PASSWORD." }

  $Alias | gh secret set ANDROID_KEY_ALIAS --repo $Repo --env $Environment
  if ($LASTEXITCODE -ne 0) { throw "Failed setting ANDROID_KEY_ALIAS." }

  # PKCS12 requires store password and key password to match.
  $plainPass | gh secret set ANDROID_KEY_PASSWORD --repo $Repo --env $Environment
  if ($LASTEXITCODE -ne 0) { throw "Failed setting ANDROID_KEY_PASSWORD." }

  gh variable set ANDROID_EXPECTED_SIGNER_SHA256 --repo $Repo --body $shaHex
  if ($LASTEXITCODE -ne 0) { throw "Failed setting ANDROID_EXPECTED_SIGNER_SHA256 variable." }

  Write-Host ""
  Write-Host "Signing setup complete." -ForegroundColor Green
  Write-Host "  Keystore path : $KeystorePath"
  Write-Host "  Key alias     : $Alias"
  Write-Host "  Signer SHA256 : $shaHex"
  Write-Host ""
  Write-Host "IMPORTANT BACKUP REMINDER:" -ForegroundColor Yellow
  Write-Host "  Copy $KeystorePath to a secure encrypted backup (separate from GitHub)."
  Write-Host "  Store the password in a password manager. Losing this key prevents in-place app updates."
  Write-Host ""
  Write-Host "Next step: run the release workflow on GitHub Actions:" -ForegroundColor Cyan
  Write-Host "  gh workflow run android-release.yml --repo $Repo --ref main"
} finally {
  Remove-Item Env:SHOULD_I_KS_PASS -ErrorAction SilentlyContinue
  if ($bstr -ne [IntPtr]::Zero) { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr) }
  $plainPass = $null
  $b64 = $null
  $bytes = $null
}
