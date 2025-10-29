Write-Host "============================================" -ForegroundColor Cyan
Write-Host "BULK UPLOAD TEST WITH DETAILED LOGGING" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "This will test the bulk upload API and show detailed error logs" -ForegroundColor White
Write-Host "to identify exactly what's causing the timestamp error." -ForegroundColor White
Write-Host ""
Write-Host "Make sure your server is running on port 5002 first!" -ForegroundColor Yellow
Write-Host ""
Read-Host "Press Enter to continue"

Write-Host ""
Write-Host "Running bulk upload test..." -ForegroundColor Yellow
Write-Host ""

try {
    & node bulk-upload-test.js
    Write-Host ""
    Write-Host "============================================" -ForegroundColor Cyan
    Write-Host "TEST COMPLETED" -ForegroundColor Green
    Write-Host "============================================" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Check the output above for detailed logs." -ForegroundColor White
    Write-Host "Look for lines starting with ❌ to see error details." -ForegroundColor Red
    Write-Host ""
} catch {
    Write-Host "Error running test: $_" -ForegroundColor Red
}

Read-Host "Press Enter to exit"
