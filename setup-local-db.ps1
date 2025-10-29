#!/usr/bin/env pwsh

# SchoolPilot Local Database Setup Script

Write-Host "DATABASE SETUP: SchoolPilot Local Database Setup" -ForegroundColor Green
Write-Host "=====================================================" -ForegroundColor Green
Write-Host ""

# Check if PostgreSQL is installed
Write-Host "CHECKING: PostgreSQL installation..." -ForegroundColor Yellow

try {
    $pgVersion = psql --version 2>$null
    if ($pgVersion) {
        Write-Host "SUCCESS: PostgreSQL found: $pgVersion" -ForegroundColor Green
    } else {
        throw "PostgreSQL not found"
    }
} catch {
    Write-Host "ERROR: PostgreSQL not found!" -ForegroundColor Red
    Write-Host "Please install PostgreSQL first. See setup-local-database.md for instructions." -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Quick install options:" -ForegroundColor Cyan
    Write-Host "1. Download from: https://www.postgresql.org/download/windows/" -ForegroundColor Gray
    Write-Host "2. Or use Chocolatey: choco install postgresql" -ForegroundColor Gray
    Write-Host "3. Or use Scoop: scoop install postgresql" -ForegroundColor Gray
    exit 1
}

# Get database password
Write-Host ""
Write-Host "CONFIG: Database Configuration" -ForegroundColor Yellow
$dbPassword = Read-Host -Prompt "Enter PostgreSQL password for user 'postgres'" -AsSecureString
$dbPasswordPlain = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($dbPassword))

# Test connection
Write-Host ""
Write-Host "TESTING: Database connection..." -ForegroundColor Yellow

$env:PGPASSWORD = $dbPasswordPlain
try {
    $testConnection = psql -U postgres -d postgres -c "SELECT version();" 2>$null
    if ($testConnection) {
        Write-Host "SUCCESS: Database connection successful!" -ForegroundColor Green
    } else {
        throw "Connection failed"
    }
} catch {
    Write-Host "ERROR: Failed to connect to PostgreSQL!" -ForegroundColor Red
    Write-Host "Please check your password and ensure PostgreSQL service is running." -ForegroundColor Yellow
    Write-Host "Try: net start postgresql-x64-14" -ForegroundColor Gray
    exit 1
}

# Create database if it doesn't exist
Write-Host ""
Write-Host "CREATING: SchoolPilot database..." -ForegroundColor Yellow

$createDbResult = psql -U postgres -d postgres -c "CREATE DATABASE schoolpilot;" 2>$null
if ($LASTEXITCODE -eq 0) {
    Write-Host "SUCCESS: Database 'schoolpilot' created successfully!" -ForegroundColor Green
} else {
    # Check if database already exists
    $dbExists = psql -U postgres -d postgres -c "SELECT 1 FROM pg_database WHERE datname='schoolpilot';" -t 2>$null
    if ($dbExists -match "1") {
        Write-Host "INFO: Database 'schoolpilot' already exists." -ForegroundColor Cyan
    } else {
        Write-Host "ERROR: Failed to create database!" -ForegroundColor Red
        exit 1
    }
}

# Update .env file
Write-Host ""
Write-Host "UPDATING: Environment configuration..." -ForegroundColor Yellow

$connectionString = "postgresql://postgres:$dbPasswordPlain@localhost:5432/schoolpilot"

# Read current .env file
$envContent = Get-Content ".env" -Raw

# Update DATABASE_URL
$envContent = $envContent -replace 'DATABASE_URL="[^"]*"', "DATABASE_URL=`"$connectionString`""

# Comment out ALT_DATABASE_URL (keep as backup)
$envContent = $envContent -replace '^ALT_DATABASE_URL=', '# ALT_DATABASE_URL='
$envContent = $envContent -replace '^# ALT_DATABASE_URL=', '# ALT_DATABASE_URL='

# Write updated .env file
$envContent | Set-Content ".env"

Write-Host "SUCCESS: Environment variables updated!" -ForegroundColor Green

# Initialize database schema
Write-Host ""
Write-Host "INITIALIZING: Database schema..." -ForegroundColor Yellow

try {
    npm run db:push
    Write-Host "SUCCESS: Database schema created successfully!" -ForegroundColor Green
} catch {
    Write-Host "ERROR: Failed to create database schema!" -ForegroundColor Red
    Write-Host "You can try running 'npm run db:push' manually later." -ForegroundColor Yellow
}

# Clean up password from environment
$env:PGPASSWORD = $null

Write-Host ""
Write-Host "COMPLETE: Local Database Setup Complete!" -ForegroundColor Green
Write-Host "=========================================" -ForegroundColor Green
Write-Host ""
Write-Host "SUMMARY:" -ForegroundColor Cyan
Write-Host "- Database: schoolpilot" -ForegroundColor Gray
Write-Host "- Host: localhost:5432" -ForegroundColor Gray
Write-Host "- User: postgres" -ForegroundColor Gray
Write-Host "- Connection string updated in .env" -ForegroundColor Gray
Write-Host ""
Write-Host "NEXT STEPS: You can now start your application with:" -ForegroundColor Cyan
Write-Host "   .\start-dev.ps1" -ForegroundColor Gray
Write-Host ""
Write-Host "HELP: For troubleshooting, see: setup-local-database.md" -ForegroundColor Yellow
