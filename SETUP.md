# SchoolPilot Setup Guide

## 🚀 Quick Start

### 1. Environment Setup
The project now uses a `.env` file for configuration. Simply run:

```bash
npm run dev
```

No more manual environment variable setup needed!

### 2. Environment Variables
The `.env` file contains:
```env
# Database Configuration
DATABASE_URL=postgresql://postgres:password@localhost:5432/schoolpilot
ALT_DATABASE_URL=postgresql://postgres:password@localhost:5432/schoolpilot

# Session Configuration
SESSION_SECRET=your-super-secret-session-key-here-change-in-production
ALT_SESSION_SECRET=your-alternate-super-secret-session-key-here-change-in-production

# Server Configuration
PORT=5000
NODE_ENV=development
```

### 3. Available Scripts
- `npm run dev` - Start development server (uses .env file)
- `npm run dev:env` - Start with explicit environment variables
- `npm run build` - Build for production
- `npm run start` - Start production server

## 🔐 Authentication System

### Unified Authentication
The project now uses a **single, unified authentication system** that:
- Checks both main and alternate databases
- Supports both scrypt and bcrypt password hashing
- Automatically handles user lookup across databases
- Eliminates the need for duplicate auth files

### Why There Were Two Auth Files
Previously, the project had:
- `auth.ts` - Main authentication (primary database)
- `alt-auth.ts` - Alternate authentication (alternate database)

This was created to support two different database systems, but it created confusion and maintenance overhead. Now everything is unified in `auth.ts`.

## 🗄️ Database Configuration

The system automatically:
- Uses environment variables from `.env` file
- Falls back to default database URLs if not set
- Updates grade enums on server startup
- Handles both main and alternate database connections

## 📁 Project Structure

```
SchoolPilot/
├── .env                    # Environment variables
├── client/                 # React frontend
├── server/                 # Express backend
│   ├── auth.ts            # Unified authentication
│   ├── db.ts              # Main database connection
│   ├── alt-db.ts          # Alternate database connection
│   └── index.ts           # Server entry point
└── shared/                # Shared schemas
```

## 🎯 School Hierarchy

The dashboard now displays a comprehensive school hierarchy:
- **Principal** → **Teaching** → **Non-Teaching** → **Classes**
- Supports all grade levels: Pre-KG, LKG, UKG, Montessori, Grades 1-12
- Expandable/collapsible tree view
- Clickable nodes with detailed information

## 🛠️ Development

1. **Start the server**: `npm run dev`
2. **Access the application**: http://localhost:5000
3. **Login**: Use admin credentials or create new users
4. **Explore**: Navigate through the school hierarchy

## 🔧 Troubleshooting

- **Port already in use**: Kill existing processes on port 5000
- **Database connection issues**: Check PostgreSQL is running
- **Environment variables**: Ensure `.env` file exists and is properly configured

