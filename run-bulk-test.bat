@echo off
echo ============================================
echo BULK UPLOAD TEST WITH DETAILED LOGGING
echo ============================================
echo.
echo This will test the bulk upload API and show detailed error logs
echo to identify exactly what's causing the timestamp error.
echo.
echo Make sure your server is running on port 5002 first!
echo.
pause
echo.
echo Running bulk upload test...
echo.
node bulk-upload-test.js
echo.
echo ============================================
echo TEST COMPLETED
echo ============================================
echo.
echo Check the output above for detailed logs.
echo Look for lines starting with ❌ to see error details.
echo.
pause
