import { altDb } from '../alt-db.js';

async function updateTeachersSchema() {
  try {
    console.log('Updating teachers table schema...');

    // Add class_teacher_of column if it doesn't exist
    try {
      await altDb.execute(`
        ALTER TABLE teachers
        ADD COLUMN IF NOT EXISTS class_teacher_of VARCHAR(20);
      `);
      console.log('✓ Added class_teacher_of column');
    } catch (error) {
      console.log('class_teacher_of column may already exist:', error instanceof Error ? error.message : String(error));
    }

    // Add subject_teacher_of column if it doesn't exist
    try {
      await altDb.execute(`
        ALTER TABLE teachers
        ADD COLUMN IF NOT EXISTS subject_teacher_of TEXT;
      `);
      console.log('✓ Added subject_teacher_of column');
    } catch (error) {
      console.log('subject_teacher_of column may already exist:', error instanceof Error ? error.message : String(error));
    }

    // Check if columns were added
    const columns = await altDb.execute(`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns
      WHERE table_name = 'teachers' AND table_schema = 'public'
      ORDER BY ordinal_position;
    `);

    console.log('Teachers table columns:');
    columns.rows.forEach((row: any) => {
      console.log(`- ${row.column_name}: ${row.data_type} (${row.is_nullable})`);
    });

    console.log('Schema update completed!');
    process.exit(0);
  } catch (error) {
    console.error('Error updating schema:', error);
    process.exit(1);
  }
}

updateTeachersSchema();
