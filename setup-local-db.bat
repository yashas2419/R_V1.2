@echo off
echo 🗄️ Setting up Local PostgreSQL Database...
powershell -ExecutionPolicy Bypass -File "setup-local-db.ps1"
pause
