import { apiRequest } from './queryClient';
import demoData from './demo-data';

// Function to import demo data into Supabase
export async function importDemoData() {
  try {
    console.log('Starting demo data import...');
    
    // Clear existing data (optional - uncomment if you want to clear first)
    // console.log('Clearing existing data...');
    // await supabase.from('students').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    // await supabase.from('teachers').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    
    // Import students
    console.log('Importing students...');
    const studentsToInsert = demoData.students.map(student => ({
      studentId: student.students.admissionNumber,
      firstName: student.students.name.split(' ')[0],
      lastName: student.students.name.split(' ').slice(1).join(' ') || '',
      grade: student.students.grade,
      section: student.students.section,
      email: `${student.students.admissionNumber}@school.edu`,
      phone: '', // Demo data doesn't have phone numbers
      address: '', // Demo data doesn't have addresses
      gender: 'male', // Default gender
      dateOfBirth: null, // Demo data doesn't have dates of birth
      fatherName: '', // Demo data doesn't have parent names
      fatherPhone: '',
      motherName: '',
      motherPhone: '',
      rollNumber: 1, // Default roll number
    }));
    
    const studentResults = [];
    for (const student of studentsToInsert) {
      try {
        const response = await apiRequest('POST', '/api/students', student);
        const result = await response.json();
        studentResults.push(result);
      } catch (error) {
        console.error('Error importing student:', student, error);
      }
    }
    
    console.log(`✅ Successfully imported ${studentResults.length} students`);
    
    // Import teachers
    console.log('Importing teachers...');
    const teachersToInsert = demoData.teachers.map(teacher => ({
      teacherId: teacher.teachers.teacherId,
      firstName: teacher.teachers.name.split(' ')[0],
      lastName: teacher.teachers.name.split(' ').slice(1).join(' ') || '',
      email: teacher.teachers.email,
      phone: teacher.teachers.phone || '',
      category: teacher.teachers.category,
      experience: teacher.teachers.experience,
      qualification: teacher.teachers.qualification,
      classTeacherOf: teacher.teachers.classTeacherOf,
      subjectTeacherOf: teacher.teachers.subjectTeacherOf,
    }));
    
    const teacherResults = [];
    for (const teacher of teachersToInsert) {
      try {
        const response = await apiRequest('POST', '/api/teachers', teacher);
        const result = await response.json();
        teacherResults.push(result);
      } catch (error) {
        console.error('Error importing teacher:', teacher, error);
      }
    }
    
    console.log(`✅ Successfully imported ${teacherResults.length} teachers`);
    
    console.log('🎉 Demo data import completed successfully!');
    
    return {
      success: true,
      studentsCount: studentResults.length,
      teachersCount: teacherResults.length
    };
    
  } catch (error) {
    console.error('❌ Error importing demo data:', error);
    return {
      success: false,
      error: error
    };
  }
}

// Function to check if demo data already exists
export async function checkDemoDataExists() {
  try {
    const studentsResponse = await apiRequest('GET', '/api/students');
    const students = await studentsResponse.json();
    
    const teachersResponse = await apiRequest('GET', '/api/teachers');
    const teachers = await teachersResponse.json();
    
    return {
      studentsCount: students.length || 0,
      teachersCount: teachers.length || 0,
      hasData: (students.length || 0) > 0 || (teachers.length || 0) > 0
    };
  } catch (error) {
    console.error('Error checking existing data:', error);
    return {
      studentsCount: 0,
      teachersCount: 0,
      hasData: false,
      error
    };
  }
}

// Function to clear all data (use with caution)
export async function clearAllData() {
  try {
    console.log('⚠️ Clearing all existing data...');
    
    // Get all students and delete them
    const studentsResponse = await apiRequest('GET', '/api/students');
    const students = await studentsResponse.json();
    
    for (const student of students) {
      await apiRequest('DELETE', `/api/students/${student.id}`);
    }
    
    // Get all teachers and delete them
    const teachersResponse = await apiRequest('GET', '/api/teachers');
    const teachers = await teachersResponse.json();
    
    for (const teacher of teachers) {
      await apiRequest('DELETE', `/api/teachers/${teacher.id}`);
    }
    
    console.log('✅ All data cleared successfully');
    return { success: true };
    
  } catch (error) {
    console.error('❌ Error clearing data:', error);
    return { success: false, error };
  }
}
