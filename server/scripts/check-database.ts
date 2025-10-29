import { altStorage } from '../alt-storage.js';

async function checkDatabaseState() {
  try {
    console.log('=== Checking Database State ===');

    // Check students
    const students = await altStorage.getStudents();
    console.log(`Found ${students.length} students:`);
    students.forEach((student, index) => {
      console.log(`${index + 1}. ${student.users.firstName} ${student.users.lastName} (${student.students.studentId})`);
      console.log(`   Category: ${student.students.category || 'Not set'}`);
      console.log(`   Grade: ${student.students.grade || 'Not set'}`);
      console.log(`   Section: ${student.students.section || 'Not set'}`);
      console.log(`   User ID: ${student.users.id}`);
      console.log('');
    });

    // Check timetables
    const timetables = await altStorage.getTimetables();
    console.log(`Found ${timetables.length} timetables:`);
    if (timetables.length > 0) {
      timetables.forEach((timetable, index) => {
        console.log(`${index + 1}. ${timetable.timetables.category} ${timetable.timetables.grade}-${timetable.timetables.section} ${timetable.timetables.day} ${timetable.timetables.timeSlot}`);
        console.log(`   Subject: ${timetable.timetables.subject}`);
        console.log(`   Teacher: ${timetable.teachers ? `${timetable.teachers.firstName} ${timetable.teachers.lastName}` : 'Not assigned'}`);
        console.log('');
      });
    }

    // Check teachers
    const teachers = await altStorage.getTeachers();
    console.log(`Found ${teachers.length} teachers:`);
    teachers.forEach((teacher, index) => {
      console.log(`${index + 1}. ${teacher.users.firstName} ${teacher.users.lastName} (${teacher.teachers.teacherId})`);
      console.log(`   Category: ${teacher.teachers.category || 'Not set'}`);
      console.log(`   Class Teacher: ${teacher.teachers.classTeacherOf || 'Not assigned'}`);
      console.log('');
    });

  } catch (error) {
    console.error('Error checking database:', error);
  }
}

checkDatabaseState();
