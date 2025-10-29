import { altStorage } from '../alt-storage.js';

async function findPrimary1A() {
  try {
    console.log('=== Finding Primary Grade 1 Section A Students ===');
    
    const students = await altStorage.getStudents();
    const primary1A = students.filter(s => 
      s.students.category === 'Primary' && 
      s.students.grade === '1' && 
      s.students.section === 'A'
    );
    
    console.log(`\nFound ${primary1A.length} students in Primary 1-A:`);
    
    primary1A.forEach((student, index) => {
      console.log(`\n${index + 1}. ${student.users.firstName} ${student.users.lastName}`);
      console.log(`   Student ID: ${student.students.studentId}`);
      console.log(`   User ID: ${student.users.id}`);
      console.log(`   Username: ${student.users.username}`);
    });
    
  } catch (error) {
    console.error('Error:', error);
  }
}

findPrimary1A();
