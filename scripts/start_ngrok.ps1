param(
  [int]$Port = 3000
)

# Starts ngrok (if installed) and prints the public URL for the local server.
# Usage: .\scripts\start_ngrok.ps1 -Port 3000

function Die($msg){ Write-Error $msg; exit 1 }

# Check if ngrok is installed
if (-not (Get-Command ngrok -ErrorAction SilentlyContinue)) {
  Die "ngrok not found in PATH. Download from https://ngrok.com/download and add to PATH, and run 'ngrok authtoken <your-token>' if you want a stable URL."
}

Write-Host "Starting ngrok tunnel on port $Port..."

# Start ngrok in a new process
$ngrokProc = Start-Process ngrok -ArgumentList "http $Port" -PassThru -WindowStyle Hidden
Start-Sleep -Seconds 1

# Poll the local ngrok API for tunnels
$api = 'http://127.0.0.1:4040/api/tunnels'
$attempts = 0
while ($attempts -lt 20) {
  try {
    $res = Invoke-RestMethod -Uri $api -Method Get -ErrorAction Stop
    if ($res.tunnels -and $res.tunnels.Count -gt 0) {
      $public = $res.tunnels[0].public_url
      Write-Host "ngrok public URL: $public"
      Write-Host "Use this URL + '/webhook' as the Baggy webhook endpoint."
      Write-Host "Setting environment variable WEBHOOK_URL for this session."
      $env:WEBHOOK_URL = "$public/webhook"
      Write-Host "WEBHOOK_URL=$($env:WEBHOOK_URL)"
      exit 0
    }
  } catch {
    Start-Sleep -Seconds 1
    $attempts++
  }
}

Die "ngrok did not return a tunnel in time. Check ngrok logs or run 'ngrok http $Port' manually."