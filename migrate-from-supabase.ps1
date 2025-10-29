#!/usr/bin/env pwsh

# SchoolPilot Data Migration from Supabase to Local Database

Write-Host "MIGRATION: SchoolPilot Data Migration Tool" -ForegroundColor Green
Write-Host "==========================================" -ForegroundColor Green
Write-Host ""

Write-Host "This script will help you migrate data from Supabase to your local database." -ForegroundColor Yellow
Write-Host ""

# Check if both databases are configured
if (-not (Test-Path ".env")) {
    Write-Host "ERROR: .env file not found!" -ForegroundColor Red
    exit 1
}

$envContent = Get-Content ".env" -Raw

# Extract database URLs
$script:localDbUrl = ""
$script:supabaseDbUrl = ""

$envContent -split "`n" | ForEach-Object {
    if ($_ -match '^DATABASE_URL="?([^"]*)"?') {
        $script:localDbUrl = $matches[1]
    }
    if ($_ -match '^#?\s*ALT_DATABASE_URL="?([^"]*)"?') {
        $script:supabaseDbUrl = $matches[1]
    }
}

Write-Host "DATABASE: Configuration:" -ForegroundColor Cyan
Write-Host "- Local DB: $($script:localDbUrl -replace 'postgresql://[^@]*@', 'postgresql://***@')" -ForegroundColor Gray
Write-Host "- Supabase DB: $($script:supabaseDbUrl -replace 'postgresql://[^@]*@', 'postgresql://***@')" -ForegroundColor Gray
Write-Host ""

if (-not $script:localDbUrl -or -not $script:supabaseDbUrl) {
    Write-Host "ERROR: Database URLs not properly configured in .env file!" -ForegroundColor Red
    exit 1
}

Write-Host "WARNING: IMPORTANT NOTES:" -ForegroundColor Yellow
Write-Host "- This will export data from Supabase and import to local database" -ForegroundColor Gray
Write-Host "- Make sure your local database is set up and empty" -ForegroundColor Gray
Write-Host "- This process may take several minutes depending on data size" -ForegroundColor Gray
Write-Host ""

$confirm = Read-Host "Do you want to proceed with data migration? (y/N)"
if ($confirm -ne "y" -and $confirm -ne "Y") {
    Write-Host "Migration cancelled." -ForegroundColor Yellow
    exit 0
}

# Create temporary directory for migration files
$tempDir = "temp_migration_$(Get-Date -Format 'yyyyMMdd_HHmmss')"
New-Item -ItemType Directory -Path $tempDir -Force | Out-Null

Write-Host ""
Write-Host "EXPORT: Exporting data from Supabase..." -ForegroundColor Yellow

# List of tables to export (in dependency order)
$tables = @(
    "users",
    "students",
    "teachers",
    "non_teaching_staff",
    "guardians",
    "student_guardians",
    "courses",
    "course_teachers",
    "fee_structures",
    "fee_payments",
    "attendance",
    "assessments",
    "assessment_results"
)

$exportSuccess = $true

foreach ($table in $tables) {
    Write-Host "  Exporting $table..." -ForegroundColor Gray
    
    try {
        $exportFile = "$tempDir/$table.sql"
        
        # Export table structure and data
        pg_dump $script:supabaseDbUrl --table=$table --data-only --column-inserts --file=$exportFile
        
        if ($LASTEXITCODE -eq 0) {
            Write-Host "    SUCCESS: $table exported" -ForegroundColor Green
        } else {
            Write-Host "    ERROR: Failed to export $table" -ForegroundColor Red
            $exportSuccess = $false
        }
    } catch {
        Write-Host "    ERROR: Error exporting $table - $_" -ForegroundColor Red
        $exportSuccess = $false
    }
}

if (-not $exportSuccess) {
    Write-Host ""
    Write-Host "ERROR: Export failed! Please check your Supabase connection." -ForegroundColor Red
    Write-Host "Make sure pg_dump is installed and accessible." -ForegroundColor Yellow
    Remove-Item -Recurse -Force $tempDir
    exit 1
}

Write-Host ""
Write-Host "IMPORT: Importing data to local database..." -ForegroundColor Yellow

$importSuccess = $true

foreach ($table in $tables) {
    $importFile = "$tempDir/$table.sql"
    
    if (Test-Path $importFile) {
        Write-Host "  Importing $table..." -ForegroundColor Gray
        
        try {
            psql $script:localDbUrl -f $importFile -q
            
            if ($LASTEXITCODE -eq 0) {
                Write-Host "    SUCCESS: $table imported" -ForegroundColor Green
            } else {
                Write-Host "    ERROR: Failed to import $table" -ForegroundColor Red
                $importSuccess = $false
            }
        } catch {
            Write-Host "    ERROR: Error importing $table - $_" -ForegroundColor Red
            $importSuccess = $false
        }
    }
}

# Clean up temporary files
Remove-Item -Recurse -Force $tempDir

Write-Host ""
if ($importSuccess) {
    Write-Host "COMPLETE: Data migration completed successfully!" -ForegroundColor Green
    Write-Host ""
    Write-Host "NEXT STEPS:" -ForegroundColor Cyan
    Write-Host "1. Test your application with local database" -ForegroundColor Gray
    Write-Host "2. Verify all data is present and correct" -ForegroundColor Gray
    Write-Host "3. Update your application to use local database permanently" -ForegroundColor Gray
} else {
    Write-Host "ERROR: Migration completed with errors!" -ForegroundColor Red
    Write-Host "Please check the error messages above and try again." -ForegroundColor Yellow
}

Write-Host ""
Write-Host "TIP: You can always switch back to Supabase by updating DATABASE_URL in .env" -ForegroundColor Cyan
