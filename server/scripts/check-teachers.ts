import { altDb } from '../alt-db.js';
import { teachers, users } from '../../shared/schema.js';
import { eq } from 'drizzle-orm';

async function checkTeachers() {
  try {
    console.log('Checking teachers in database...');
    const result = await altDb
      .select()
      .from(teachers)
      .innerJoin(users, eq(teachers.userId, users.id));

    console.log(`Found ${result.length} teachers:`);
    result.forEach((row, index) => {
      console.log(`${index + 1}. ${row.users.firstName} ${row.users.lastName} (${row.teachers.teacherId}) - ${row.teachers.category}`);
    });
  } catch (error) {
    console.error('Error:', error);
  } finally {
    process.exit(0);
  }
}

checkTeachers();
