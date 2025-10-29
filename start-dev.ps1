#!/usr/bin/env pwsh

# SchoolPilot Development Server Startup Script
# This script loads environment variables and starts the development server

Write-Host "STARTING: SchoolPilot Development Server..." -ForegroundColor Green
Write-Host "LOADING: Environment variables..." -ForegroundColor Yellow

# Load environment variables from .env file
if (Test-Path ".env") {
    Get-Content ".env" | ForEach-Object {
        if ($_ -match "^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$") {
            $name = $matches[1].Trim()
            $value = $matches[2].Trim()
            # Remove quotes if present
            $value = $value -replace '^"(.*)"$', '$1'
            [Environment]::SetEnvironmentVariable($name, $value, "Process")
            Write-Host "SUCCESS: Set $name" -ForegroundColor Gray
        }
    }
} else {
    Write-Host "ERROR: .env file not found!" -ForegroundColor Red
    exit 1
}

Write-Host "SERVER: Starting development server on all interfaces..." -ForegroundColor Yellow
Write-Host "ACCESS: Your app at: http://localhost:5002" -ForegroundColor Cyan
Write-Host "NETWORK: Or from other devices at: http://[your-ip]:5002" -ForegroundColor Cyan
Write-Host ""
Write-Host "Press Ctrl+C to stop the server" -ForegroundColor Gray
Write-Host "----------------------------------------" -ForegroundColor Gray

# Start the development server
npm run dev -- -H 0.0.0.0
