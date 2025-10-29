import { altDb } from '../alt-db.js';

async function checkTeachersFull() {
  try {
    console.log('Checking teachers with full details...');
    const result = await altDb.execute(`
      SELECT t.teacher_id, u.first_name, u.last_name, t.category,
             t.class_teacher_of, t.subject_teacher_of
      FROM teachers t
      INNER JOIN users u ON t.user_id = u.id
      ORDER BY t.teacher_id
    `);

    console.log(`Found ${result.rows.length} teachers:`);
    result.rows.forEach((row: any, index: number) => {
      console.log(`${index + 1}. ${row.first_name} ${row.last_name} (${row.teacher_id}) - ${row.category}`);
      console.log(`   Class Teacher: ${row.class_teacher_of || 'Not assigned'}`);
      console.log(`   Subject Teacher: ${row.subject_teacher_of || 'Not assigned'}`);
      console.log('');
    });
  } catch (error) {
    console.error('Error:', error);
  } finally {
    process.exit(0);
  }
}

checkTeachersFull();
