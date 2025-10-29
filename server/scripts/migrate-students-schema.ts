import { altDb } from '../alt-db.js';

async function migrateStudentsTable() {
  console.log("Starting student table migration...");

  try {
    // Add new columns to students table
    console.log("Adding personal information columns...");
    await altDb.execute(`
      ALTER TABLE students
      ADD COLUMN IF NOT EXISTS nationality VARCHAR(100),
      ADD COLUMN IF NOT EXISTS place_of_birth VARCHAR(100),
      ADD COLUMN IF NOT EXISTS mother_tongue VARCHAR(50),
      ADD COLUMN IF NOT EXISTS religion VARCHAR(50),
      ADD COLUMN IF NOT EXISTS caste VARCHAR(50),
      ADD COLUMN IF NOT EXISTS aadhar_number VARCHAR(20)
    `);

    console.log("Adding academic information columns...");
    await altDb.execute(`
      ALTER TABLE students
      ADD COLUMN IF NOT EXISTS category TEXT,
      ADD COLUMN IF NOT EXISTS previous_school_name VARCHAR(255),
      ADD COLUMN IF NOT EXISTS previous_school_address TEXT,
      ADD COLUMN IF NOT EXISTS reason_for_transfer TEXT
    `);

    console.log("Adding parent/guardian information columns...");
    await altDb.execute(`
      ALTER TABLE students
      ADD COLUMN IF NOT EXISTS father_name VARCHAR(100),
      ADD COLUMN IF NOT EXISTS father_occupation VARCHAR(100),
      ADD COLUMN IF NOT EXISTS father_phone VARCHAR(20),
      ADD COLUMN IF NOT EXISTS father_email VARCHAR(255),
      ADD COLUMN IF NOT EXISTS mother_name VARCHAR(100),
      ADD COLUMN IF NOT EXISTS mother_occupation VARCHAR(100),
      ADD COLUMN IF NOT EXISTS mother_phone VARCHAR(20),
      ADD COLUMN IF NOT EXISTS mother_email VARCHAR(255),
      ADD COLUMN IF NOT EXISTS guardian_name VARCHAR(100),
      ADD COLUMN IF NOT EXISTS guardian_phone VARCHAR(20),
      ADD COLUMN IF NOT EXISTS guardian_email VARCHAR(255),
      ADD COLUMN IF NOT EXISTS guardian_relationship VARCHAR(50)
    `);

    // Make grade and section optional (remove NOT NULL constraint)
    console.log("Making grade and section optional...");
    await altDb.execute(`
      ALTER TABLE students
      ALTER COLUMN grade DROP NOT NULL,
      ALTER COLUMN section DROP NOT NULL
    `);

    // Create category enum if it doesn't exist
    console.log("Creating category enum...");
    await altDb.execute(`
      DO $$ BEGIN
        CREATE TYPE category AS ENUM ('Nursery', 'Montessori', 'Primary', 'Higher Primary', 'High School', 'PUC');
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `);

    console.log("Migration completed successfully!");
  } catch (error) {
    console.error("Migration failed:", error);
    throw error;
  }
}

// Run migration
migrateStudentsTable()
  .then(() => {
    console.log("Student table migration completed!");
    process.exit(0);
  })
  .catch((error) => {
    console.error("Migration failed:", error);
    process.exit(1);
  });
