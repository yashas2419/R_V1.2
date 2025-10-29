import { altDb } from '../alt-db.js';
import { users, students, teachers, guardians, courses, attendance, assessments, feeStructures, feePayments } from '@shared/schema';
import { ne } from 'drizzle-orm';

async function clearDemoData() {
  try {
    console.log('Clearing existing demo data...');

    // Delete in reverse order of dependencies
    await altDb.delete(feePayments);
    await altDb.delete(feeStructures);
    await altDb.delete(assessments);
    await altDb.delete(attendance);
    await altDb.delete(courses);
    await altDb.delete(students);
    await altDb.delete(teachers);
    await altDb.delete(guardians);
    
    // Delete users except the admin user
    await altDb.delete(users).where(ne(users.email, 'adminsbdigital@gmail.com'));

    console.log('Demo data cleared successfully!');
  } catch (error) {
    console.error('Error clearing demo data:', error);
  } finally {
    process.exit(0);
  }
}

clearDemoData();
