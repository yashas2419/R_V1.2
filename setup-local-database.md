# Local PostgreSQL Database Setup Guide

## Step 1: Install PostgreSQL

### Option A: Download from Official Website (Recommended)
1. Go to https://www.postgresql.org/download/windows/
2. Download PostgreSQL installer (latest version)
3. Run the installer and follow these settings:
   - **Port**: 5432 (default)
   - **Username**: postgres
   - **Password**: Choose a strong password (remember this!)
   - **Database**: postgres (default)

### Option B: Using Chocolatey (if you have it)
```powershell
choco install postgresql
```

### Option C: Using Scoop (if you have it)
```powershell
scoop install postgresql
```

## Step 2: Verify Installation

Open Command Prompt or PowerShell and run:
```bash
psql --version
```

## Step 3: Create SchoolPilot Database

1. Open Command Prompt as Administrator
2. Connect to PostgreSQL:
```bash
psql -U postgres
```
3. Enter your password when prompted
4. Create the database:
```sql
CREATE DATABASE schoolpilot;
```
5. Exit psql:
```sql
\q
```

## Step 4: Test Connection

Test if you can connect to your new database:
```bash
psql -U postgres -d schoolpilot
```

If successful, you should see:
```
schoolpilot=#
```

Type `\q` to exit.

## Step 5: Update Environment Variables

Your `.env` file will be automatically updated by the setup script.

## Step 6: Initialize Database Schema

Run the following command to create all tables:
```bash
npm run db:push
```

## Troubleshooting

### If PostgreSQL service isn't running:
```bash
# Start PostgreSQL service
net start postgresql-x64-14
```

### If you get permission errors:
- Run Command Prompt as Administrator
- Make sure PostgreSQL service is running

### If you forget your password:
1. Find `pg_hba.conf` file (usually in `C:\Program Files\PostgreSQL\[version]\data\`)
2. Temporarily change authentication method to `trust`
3. Restart PostgreSQL service
4. Reset password using `ALTER USER postgres PASSWORD 'newpassword';`
5. Change authentication back to `md5`

## Default Connection Details

- **Host**: localhost
- **Port**: 5432
- **Database**: schoolpilot
- **Username**: postgres
- **Password**: [your chosen password]

## Connection String Format

```
postgresql://postgres:[password]@localhost:5432/schoolpilot
```
