import { altStorage } from '../alt-storage.js';

async function checkAnayData() {
  try {
    console.log('=== Checking Anay Sharma Data ===');
    
    const students = await altStorage.getStudents();
    const anay = students.find(s => s.students.firstName === 'Anay' && s.students.lastName === 'Sharma');
    
    if (!anay) {
      console.log('Anay Sharma not found!');
      return;
    }
    
    console.log('\nAnay Sharma found:');
    console.log('User ID:', anay.users.id);
    console.log('Student ID:', anay.students.studentId);
    console.log('Category:', anay.students.category);
    console.log('Grade:', anay.students.grade);
    console.log('Section:', anay.students.section);
    
    console.log('\nFull student object structure:');
    console.log(JSON.stringify(anay, null, 2));
    
  } catch (error) {
    console.error('Error:', error);
  }
}

checkAnayData();
