import 'dotenv/config';
import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import * as schema from "@shared/schema";

const altDatabaseUrl = process.env.DATABASE_URL || "postgresql://postgres:sbdigital@localhost:5432/schoolpilot";

if (!process.env.DATABASE_URL) {
  console.log("DATABASE_URL not set, using default connection");
}

export const altPool = new Pool({ 
  connectionString: altDatabaseUrl,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

export const altDb = drizzle(altPool, { schema });



