import { altStorage } from '../alt-storage.js';

async function createSampleData() {
  try {
    console.log('=== Creating Sample Data ===');

    // Create a sample student if none exist
    const students = await altStorage.getStudents();
    if (students.length === 0) {
      console.log('Creating sample student...');

      // Create user first
      const user = await altStorage.createUser({
        username: 'student001',
        email: 'student001@school.edu',
        password: 'password123',
        firstName: 'John',
        lastName: 'Doe',
        role: 'student',
        isActive: true,
      });

      // Create student
      const student = await altStorage.createStudent({
        studentId: 'STU001',
        category: 'Primary',
        grade: '1',
        section: 'A',
        rollNumber: 1,
        firstName: 'John',
        lastName: 'Doe',
        gender: 'male',
        nationality: 'Indian',
        motherTongue: 'English',
        religion: 'Hindu',
        caste: 'General',
        address: '123 Main St',
        emergencyContact: '9876543210',
        bloodGroup: 'O+',
        isActive: true,
      }, user.id);

      console.log('Sample student created:', student.students.studentId);
    }

    // Create a sample teacher if none exist
    const teachers = await altStorage.getTeachers();
    if (teachers.length === 0) {
      console.log('Creating sample teacher...');

      // Create user first
      const user = await altStorage.createUser({
        username: 'teacher001',
        email: 'teacher001@school.edu',
        password: 'password123',
        firstName: 'Jane',
        lastName: 'Smith',
        role: 'teacher',
        isActive: true,
      });

      // Create teacher
      const teacher = await altStorage.createTeacher({
        teacherId: 'TCH001',
        category: 'Primary',
        qualification: 'B.Ed',
        experience: '5 years',
        classTeacherOf: '1-A',
        isActive: true,
      }, user.id);

      console.log('Sample teacher created:', teacher.teachers.teacherId);
    }

    // Create sample timetables if none exist
    const timetables = await altStorage.getTimetables();
    if (timetables.length === 0) {
      console.log('Creating sample timetables...');

      const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
      const periods = [
        { timeSlot: '9:00-9:55', subject: 'Mathematics' },
        { timeSlot: '9:55-10:50', subject: 'English' },
        { timeSlot: '11:10-12:05', subject: 'Science' },
        { timeSlot: '12:05-1:00', subject: 'Social Studies' },
        { timeSlot: '1:40-2:30', subject: 'Computer Science' },
        { timeSlot: '2:30-3:20', subject: 'Art' },
        { timeSlot: '3:20-4:10', subject: 'Physical Education' },
      ];

      const teachers = await altStorage.getTeachers();
      const teacherId = teachers[0]?.teachers?.id;

      if (teacherId) {
        for (const day of days) {
          for (const period of periods) {
            await altStorage.createTimetable({
              category: 'Primary',
              grade: '1',
              section: 'A',
              day: day,
              timeSlot: period.timeSlot,
              subject: period.subject,
              teacherId: teacherId,
              academicYear: '2024',
              isActive: true,
            });
          }
        }
        console.log('Sample timetables created');
      }
    }

    console.log('Sample data creation complete!');

  } catch (error) {
    console.error('Error creating sample data:', error);
  }
}

createSampleData();
