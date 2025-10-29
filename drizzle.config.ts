import { defineConfig } from "drizzle-kit";

// Use ALT_DATABASE_URL if DATABASE_URL is not set
const databaseUrl = process.env.DATABASE_URL || process.env.ALT_DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL or ALT_DATABASE_URL must be set, ensure the database is provisioned");
}

export default defineConfig({
  out: "./migrations",
  schema: "./shared/schema.ts",
  dialect: "postgresql",
  dbCredentials: {
    url: databaseUrl,
  },
});
