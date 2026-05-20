<#
Convert a certificate and private key (PEM) into a PKCS#12 keystore that Spring Boot can use.

Usage:
  .\convert-cert-to-keystore.ps1 -CertPath 'C:\path\to\cert.crt' -KeyPath 'C:\path\to\private.key' -CaBundle 'C:\path\to\ca-bundle.crt' -Out 'D:\certs\keystore.p12' -Password 'YourPass'

Requires OpenSSL on PATH (WSL or Windows build of OpenSSL).
#>
param(
  [Parameter(Mandatory=$false)][string]$CertPath = 'C:\nginx\ssl\nginx.crt',
  [Parameter(Mandatory=$false)][string]$KeyPath  = 'C:\nginx\ssl\nginx.key',
  [string]$CaBundle = $null,
  [Parameter(Mandatory=$false)][string]$Out = 'C:\nginx\ssl\keystore.p12',
  [string]$Password = 'YourKeystorePass',
  [string]$Alias = 'enplan'
)

if (-not (Test-Path $CertPath)) { Write-Error "Certificate not found: $CertPath"; exit 1 }
if (-not (Test-Path $KeyPath)) { Write-Error "Private key not found: $KeyPath"; exit 1 }

$caArg = ''
if ($CaBundle -and (Test-Path $CaBundle)) { $caArg = "-certfile `"$CaBundle`"" }

Write-Host "Creating PKCS12 keystore at: $Out"

$cmd = "openssl pkcs12 -export -out `"$Out`" -inkey `"$KeyPath`" -in `"$CertPath`" $caArg -name $Alias -passout pass:$Password"
Write-Host $cmd
Invoke-Expression $cmd

if ($LASTEXITCODE -eq 0) { Write-Host 'Keystore created.' } else { Write-Error 'Failed to create keystore.' }