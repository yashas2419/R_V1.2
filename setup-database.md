# Database Setup Instructions

The grade enum needs to be updated in the database to include LKG, UKG, and grades 1-7.

## Option 1: Using PostgreSQL directly

1. Connect to your PostgreSQL database:
   ```bash
   psql -U postgres -d schoolpilot
   ```

2. Run these SQL commands to update the enum:
   ```sql
   ALTER TYPE grade ADD VALUE IF NOT EXISTS 'LKG';
   ALTER TYPE grade ADD VALUE IF NOT EXISTS 'UKG';
   ALTER TYPE grade ADD VALUE IF NOT EXISTS '1';
   ALTER TYPE grade ADD VALUE IF NOT EXISTS '2';
   ALTER TYPE grade ADD VALUE IF NOT EXISTS '3';
   ALTER TYPE grade ADD VALUE IF NOT EXISTS '4';
   ALTER TYPE grade ADD VALUE IF NOT EXISTS '5';
   ALTER TYPE grade ADD VALUE IF NOT EXISTS '6';
   ALTER TYPE grade ADD VALUE IF NOT EXISTS '7';
   ALTER TYPE grade ADD VALUE IF NOT EXISTS '8';
   ```

3. Verify the enum was updated:
   ```sql
   SELECT unnest(enum_range(NULL::grade));
   ```

## Option 2: Using Drizzle (if database connection works)

1. Set the correct database URL in your environment:
   ```bash
   export DATABASE_URL="postgresql://username:password@localhost:5432/schoolpilot"
   ```

2. Push the schema changes:
   ```bash
   npm run db:push
   ```

## Option 3: Temporary workaround

I've temporarily changed the validation to accept any string for grade. This will work for now, but you should update the database enum for proper data integrity.

## After updating the database

1. Revert the validation change in `client/src/components/forms/student-form.tsx`:
   ```typescript
   grade: z.enum(["LKG","UKG","1","2","3","4","5","6","7","8","9", "10", "11", "12"]),
   ```

2. Restart your server and test adding students with the new grades.
