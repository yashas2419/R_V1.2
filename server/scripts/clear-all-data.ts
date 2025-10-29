import { altDb } from '../alt-db.js';
import { sql } from 'drizzle-orm';

async function clearAllData() {
  try {
    console.log('Clearing all data...');

    // Use raw SQL to clear all data except admin user
    await altDb.execute(sql`
      DELETE FROM fee_payments;
      DELETE FROM fee_structures;
      DELETE FROM assessment_results;
      DELETE FROM assessments;
      DELETE FROM attendance;
      DELETE FROM course_teachers;
      DELETE FROM courses;
      DELETE FROM student_guardians;
      DELETE FROM students;
      DELETE FROM teachers;
      DELETE FROM guardians;
      DELETE FROM users WHERE email != 'adminsbdigital@gmail.com';
    `);

    console.log('All data cleared successfully!');
  } catch (error) {
    console.error('Error clearing data:', error);
  } finally {
    process.exit(0);
  }
}

clearAllData();



