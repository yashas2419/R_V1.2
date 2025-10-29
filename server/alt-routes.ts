import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { altStorage } from './alt-storage.js';
import { 
  insertStudentSchema, 
  insertTeacherSchema, 
  insertGuardianSchema,
  insertCourseSchema,
  insertAttendanceSchema,
  insertAssessmentSchema,
  insertAssessmentResultSchema,
  insertFeeStructureSchema,
  insertFeePaymentSchema,
  insertNonTeachingStaffSchema,
  insertTimetableSchema,
  insertSchoolSettingSchema
} from '../shared/schema.js';

function requireAuth(req: any, res: any, next: any) {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ message: "Authentication required" });
  }
  next();
}

const router = Router();

// Students routes
router.get('/alt-api/students', async (req, res) => {
  try {
    const students = await altStorage.getStudents();
    res.json(students);
  } catch (error) {
    console.error('Error fetching students:', error);
    res.status(500).json({ error: 'Failed to fetch students' });
  }
});

router.post('/alt-api/students', async (req, res) => {
  try {
    // Parse dateOfBirth from string to Date if it's a string
    if (req.body.dateOfBirth && typeof req.body.dateOfBirth === 'string') {
      req.body.dateOfBirth = new Date(req.body.dateOfBirth);
    }
    
    const validatedData = insertStudentSchema.parse(req.body);
    
    // Create user first with hashed password
    const hashedPassword = await bcrypt.hash('temporary123', 10);
    const user = await altStorage.createUser({
      username: validatedData.studentId,
      email: req.body.email || `${validatedData.studentId}@school.edu`,
      password: hashedPassword,
      firstName: req.body.firstName || "Student",
      lastName: req.body.lastName || validatedData.studentId,
      role: "student",
      isActive: true,
    });
    
    const student = await altStorage.createStudent(validatedData, user.id);
    res.status(201).json(student);
  } catch (error) {
    console.error('Error creating student:', error);
    if ((error as any).name === 'ZodError') {
      res.status(400).json({ error: 'Validation error', details: (error as any).errors });
    } else {
      res.status(500).json({ error: 'Failed to create student' });
    }
  }
});

router.get('/alt-api/students/:id', async (req, res) => {
  try {
    const student = await altStorage.getStudent(req.params.id);
    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }
    res.json(student);
  } catch (error) {
    console.error('Error fetching student:', error);
    res.status(500).json({ error: 'Failed to fetch student' });
  }
});

router.put('/alt-api/students/:id', async (req, res) => {
  try {
    // Parse dateOfBirth from string to Date if it's a string
    if (req.body.dateOfBirth && typeof req.body.dateOfBirth === 'string') {
      req.body.dateOfBirth = new Date(req.body.dateOfBirth);
    }
    
    const validatedData = insertStudentSchema.partial().parse(req.body);
    const student = await altStorage.updateStudent(req.params.id, validatedData);
    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }
    res.json(student);
  } catch (error) {
    console.error('Error updating student:', error);
    if ((error as any).name === 'ZodError') {
      res.status(400).json({ error: 'Validation error', details: (error as any).errors });
    } else {
      res.status(500).json({ error: 'Failed to update student' });
    }
  }
});

router.delete('/alt-api/students/:id', async (req, res) => {
  try {
    const success = await altStorage.deleteStudent(req.params.id);
    if (!success) {
      return res.status(404).json({ error: 'Student not found' });
    }
    res.json({ message: 'Student deleted successfully' });
  } catch (error) {
    console.error('Error deleting student:', error);
    res.status(500).json({ error: 'Failed to delete student' });
  }
});

// Teachers routes
router.get('/alt-api/teachers', async (req, res) => {
  try {
    const teachers = await altStorage.getTeachers();
    res.json(teachers);
  } catch (error) {
    console.error('Error fetching teachers:', error);
    res.status(500).json({ error: 'Failed to fetch teachers' });
  }
});

router.post('/alt-api/teachers', async (req, res) => {
  try {
    if (req.body.salary && typeof req.body.salary === 'number') {
      req.body.salary = req.body.salary.toString();
    }

    const validatedData = insertTeacherSchema.parse(req.body);

    // Create linked user first with hashed password
    const hashedPassword = await bcrypt.hash('temporary123', 10);
    const user = await altStorage.createUser({
      username: validatedData.teacherId,
      email: req.body.email,
      password: hashedPassword,
      firstName: req.body.firstName,
      lastName: req.body.lastName,
      role: 'teacher',
      phone: req.body.phone,
      isActive: true,
    });

    const teacher = await altStorage.createTeacher(validatedData, user.id);
    res.status(201).json(teacher);
  } catch (error) {
    console.error('Error creating teacher:', error);
    if ((error as any).name === 'ZodError') {
      res.status(400).json({ error: 'Validation error', details: (error as any).errors });
    } else {
      res.status(500).json({ error: 'Failed to create teacher' });
    }
  }
});

router.get('/alt-api/teachers/:id', async (req, res) => {
  try {
    const teacher = await altStorage.getTeacher(req.params.id);
    if (!teacher) {
      return res.status(404).json({ error: 'Teacher not found' });
    }
    res.json(teacher);
  } catch (error) {
    console.error('Error fetching teacher:', error);
    res.status(500).json({ error: 'Failed to fetch teacher' });
  }
});

router.put('/alt-api/teachers/:id', async (req, res) => {
  try {
    // Convert salary from number to string if needed
    if (req.body.salary && typeof req.body.salary === 'number') {
      req.body.salary = req.body.salary.toString();
    }
    // Split incoming body into teacher-table fields and user-table fields
    const teacherPayload: any = {
      qualification: req.body.qualification,
      experience: req.body.experience,
      category: req.body.category,
      classTeacherOf: req.body.classTeacherOf,
      subjectTeacherOf: req.body.subjectTeacherOf,
      salary: req.body.salary,
      isActive: typeof req.body.isActive === 'boolean' ? req.body.isActive : undefined,
    };

    // Remove undefined so zod parse doesn't choke on them
    Object.keys(teacherPayload).forEach((k) => teacherPayload[k] === undefined && delete teacherPayload[k]);

    const validatedData = insertTeacherSchema.partial().parse(teacherPayload);
    const updatedTeacher = await altStorage.updateTeacher(req.params.id, validatedData);
    if (!updatedTeacher) {
      return res.status(404).json({ error: 'Teacher not found' });
    }

    // Update linked user if user fields provided
    const userFields: any = {};
    if (typeof req.body.firstName === 'string') userFields.firstName = req.body.firstName;
    if (typeof req.body.lastName === 'string') userFields.lastName = req.body.lastName;
    if (typeof req.body.email === 'string') userFields.email = req.body.email;
    if (typeof req.body.phone === 'string') userFields.phone = req.body.phone;

    let updatedUser = undefined;
    if (Object.keys(userFields).length > 0) {
      updatedUser = await altStorage.updateUser(updatedTeacher.userId as any, userFields);
    }

    res.json({ teachers: updatedTeacher, users: updatedUser });
  } catch (error) {
    console.error('Error updating teacher:', error);
    if ((error as any).name === 'ZodError') {
      res.status(400).json({ error: 'Validation error', details: (error as any).errors });
    } else {
      res.status(500).json({ error: 'Failed to update teacher' });
    }
  }
});

router.delete('/alt-api/teachers/:id', async (req, res) => {
  try {
    const success = await altStorage.deleteTeacher(req.params.id);
    if (!success) {
      return res.status(404).json({ error: 'Teacher not found' });
    }
    res.json({ message: 'Teacher deleted successfully' });
  } catch (error) {
    console.error('Error deleting teacher:', error);
    res.status(500).json({ error: 'Failed to delete teacher' });
  }
});

router.post('/alt-api/teachers/bulk', async (req, res) => {
  try {
    const teachers = req.body.teachers;
    if (!Array.isArray(teachers)) {
      return res.status(400).json({ error: 'Teachers must be an array' });
    }

    const results = {
      successful: [] as any[],
      failed: [] as any[]
    };

    for (const teacherData of teachers) {
      try {
        // Convert salary from number to string if needed
        if (teacherData.salary && typeof teacherData.salary === 'number') {
          teacherData.salary = teacherData.salary.toString();
        }

        const validatedData = insertTeacherSchema.parse(teacherData);

        // Create linked user first with hashed password
        const hashedPassword = await bcrypt.hash('temporary123', 10);
        const user = await altStorage.createUser({
          username: validatedData.teacherId,
          email: teacherData.email,
          password: hashedPassword,
          firstName: teacherData.firstName,
          lastName: teacherData.lastName,
          role: 'teacher',
          phone: teacherData.phone,
          isActive: true,
        });

        const teacher = await altStorage.createTeacher(validatedData, user.id);
        results.successful.push(teacher);
      } catch (error) {
        console.error('Error creating teacher:', error);
        results.failed.push({
          data: teacherData,
          error: (error as any).name === 'ZodError' ? (error as any).errors : (error as any).message || 'Unknown error'
        });
      }
    }

    res.status(201).json({
      message: `Bulk upload completed. ${results.successful.length} teachers created successfully, ${results.failed.length} failed.`,
      results
    });
  } catch (error) {
    console.error('Error in bulk teacher upload:', error);
    res.status(500).json({ error: 'Failed to process bulk teacher upload' });
  }
});

// Guardians routes
router.get('/alt-api/guardians', async (req, res) => {
  try {
    const guardians = await altStorage.getGuardians();
    res.json(guardians);
  } catch (error) {
    console.error('Error fetching guardians:', error);
    res.status(500).json({ error: 'Failed to fetch guardians' });
  }
});

router.post('/alt-api/guardians', async (req, res) => {
  try {
    // Validate only guardian table fields
    const guardianPayload = insertGuardianSchema.parse({
      relationship: req.body.relationship,
      occupation: req.body.occupation,
      workAddress: req.body.workAddress,
    });

    // Create linked user for guardian from request body with hashed password
    const hashedPassword = await bcrypt.hash('password123', 10);
    const user = await altStorage.createUser({
      email: req.body.email,
      username: (req.body.email || '').split('@')[0],
      password: hashedPassword,
      role: 'guardian',
      firstName: req.body.firstName,
      lastName: req.body.lastName,
      phone: req.body.phone,
      isActive: true,
    });

    const guardian = await altStorage.createGuardian(guardianPayload, user.id);

    // Optional: link guardian to a student if studentId provided
    if (req.body.studentId) {
      await altStorage.linkGuardianToStudent(guardian.id, req.body.studentId, !!req.body.isPrimary);
    }

    res.status(201).json(guardian);
  } catch (error) {
    console.error('Error creating guardian:', error);
    if ((error as any).name === 'ZodError') {
      res.status(400).json({ error: 'Validation error', details: (error as any).errors });
    } else {
      res.status(500).json({ error: 'Failed to create guardian' });
    }
  }
});

// Courses routes
router.get('/alt-api/courses', async (req, res) => {
  try {
    const courses = await altStorage.getCourses();
    res.json(courses);
  } catch (error) {
    console.error('Error fetching courses:', error);
    res.status(500).json({ error: 'Failed to fetch courses' });
  }
});

router.post('/alt-api/courses', async (req, res) => {
  try {
    const validatedData = insertCourseSchema.parse(req.body);
    const course = await altStorage.createCourse(validatedData);
    res.status(201).json(course);
  } catch (error) {
    console.error('Error creating course:', error);
    if ((error as any).name === 'ZodError') {
      res.status(400).json({ error: 'Validation error', details: (error as any).errors });
    } else {
      res.status(500).json({ error: 'Failed to create course' });
    }
  }
});

// Attendance routes
router.get('/alt-api/attendance', async (req, res) => {
  try {
    const attendance = await altStorage.getAttendance();
    res.json(attendance);
  } catch (error) {
    console.error('Error fetching attendance:', error);
    res.status(500).json({ error: 'Failed to fetch attendance' });
  }
});

router.post('/alt-api/attendance', requireAuth, async (req, res) => {
  try {
    // Get the current user from session
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    let attendanceData = req.body;

    // Handle general-attendance courseId
    if (attendanceData.courseId === "general-attendance") {
      // Try to find existing general attendance course
      let generalCourse = await altStorage.getCourse("general-attendance");

      if (!generalCourse) {
        // Create general attendance course if it doesn't exist
        generalCourse = await altStorage.createCourse({
          name: "General Attendance",
          description: "General class attendance marking",
          grade: "1", // Default grade
          category: "Primary", // Default category
          isActive: true
        });
      }

      attendanceData.courseId = generalCourse.id;
    }

    // Handle date conversion from string to Date object - CRITICAL STEP
    if (attendanceData.date) {
      if (typeof attendanceData.date === 'string') {
        console.log('Converting string date to Date object');
        const parsedDate = new Date(attendanceData.date);
        if (isNaN(parsedDate.getTime())) {
          console.error('Invalid date string received:', attendanceData.date);
          return res.status(400).json({ error: 'Invalid date format received' });
        }
        attendanceData.date = parsedDate;
        console.log('Date conversion successful:', attendanceData.date);
      } else if (attendanceData.date instanceof Date) {
        console.log('Date is already a Date object');
      } else {
        console.error('Date field has unexpected type:', typeof attendanceData.date, attendanceData.date);
        return res.status(400).json({ error: 'Invalid date type' });
      }
    } else {
      console.error('No date field received in attendance data');
      return res.status(400).json({ error: 'Date field is required' });
    }

    const validatedData = insertAttendanceSchema.parse({
      ...attendanceData,
      markedBy: userId
    });
    const attendance = await altStorage.markAttendance(validatedData);
    res.status(201).json(attendance);
  } catch (error) {
    console.error('Error creating attendance:', error);
    if ((error as any).name === 'ZodError') {
      res.status(400).json({ error: 'Validation error', details: (error as any).errors });
    } else {
      res.status(500).json({ error: 'Failed to create attendance' });
    }
  }
});

// Attendance Analytics routes
router.get('/alt-api/attendance/analytics/student/:studentId', async (req, res) => {
  try {
    const { studentId } = req.params;
    const { startDate, endDate, session } = req.query;

    const analytics = await altStorage.getStudentAttendanceAnalytics(
      studentId,
      startDate as string,
      endDate as string,
      session as 'morning' | 'afternoon'
    );
    res.json(analytics);
  } catch (error) {
    console.error('Error fetching student attendance analytics:', error);
    res.status(500).json({ error: 'Failed to fetch student attendance analytics' });
  }
});

router.get('/alt-api/attendance/analytics/class/:category/:grade/:section', async (req, res) => {
  try {
    const { category, grade, section } = req.params;
    const { startDate, endDate, session } = req.query;

    const analytics = await altStorage.getClassAttendanceAnalytics(
      category,
      grade,
      section,
      startDate as string,
      endDate as string,
      session as 'morning' | 'afternoon'
    );
    res.json(analytics);
  } catch (error) {
    console.error('Error fetching class attendance analytics:', error);
    res.status(500).json({ error: 'Failed to fetch class attendance analytics' });
  }
});

router.get('/alt-api/attendance/analytics/overview', async (req, res) => {
  try {
    const { startDate, endDate, session } = req.query;

    const analytics = await altStorage.getAttendanceOverviewAnalytics(
      startDate as string,
      endDate as string,
      session as 'morning' | 'afternoon'
    );
    res.json(analytics);
  } catch (error) {
    console.error('Error fetching attendance overview analytics:', error);
    res.status(500).json({ error: 'Failed to fetch attendance overview analytics' });
  }
});

router.get('/alt-api/attendance/reports/daily', async (req, res) => {
  try {
    const { date, session } = req.query;
    if (!date) {
      return res.status(400).json({ error: 'Date parameter is required' });
    }

    const report = await altStorage.getDailyAttendanceReport(
      date as string,
      session as 'morning' | 'afternoon'
    );
    res.json(report);
  } catch (error) {
    console.error('Error fetching daily attendance report:', error);
    res.status(500).json({ error: 'Failed to fetch daily attendance report' });
  }
});

router.get('/alt-api/attendance/reports/monthly', async (req, res) => {
  try {
    const { month, year, session } = req.query;
    if (!month || !year) {
      return res.status(400).json({ error: 'Month and year parameters are required' });
    }

    const report = await altStorage.getMonthlyAttendanceReport(
      parseInt(month as string),
      parseInt(year as string),
      session as 'morning' | 'afternoon'
    );
    res.json(report);
  } catch (error) {
    console.error('Error fetching monthly attendance report:', error);
    res.status(500).json({ error: 'Failed to fetch monthly attendance report' });
  }
});

// Assessments routes
router.get('/alt-api/assessments', async (req, res) => {
  try {
    const assessments = await altStorage.getAssessments();
    res.json(assessments);
  } catch (error) {
    console.error('Error fetching assessments:', error);
    res.status(500).json({ error: 'Failed to fetch assessments' });
  }
});

router.post('/alt-api/assessments', async (req, res) => {
  try {
    const validatedData = insertAssessmentSchema.parse(req.body);
    const assessment = await altStorage.createAssessment(validatedData);
    res.status(201).json(assessment);
  } catch (error) {
    console.error('Error creating assessment:', error);
    if ((error as any).name === 'ZodError') {
      res.status(400).json({ error: 'Validation error', details: (error as any).errors });
    } else {
      res.status(500).json({ error: 'Failed to create assessment' });
    }
  }
});

// Fee structures routes
router.get('/alt-api/fees', async (req, res) => {
  try {
    const fees = await altStorage.getFeeStructures();
    res.json(fees);
  } catch (error) {
    console.error('Error fetching fees:', error);
    res.status(500).json({ error: 'Failed to fetch fees' });
  }
});

router.post('/alt-api/fees', async (req, res) => {
  try {
    const validatedData = insertFeeStructureSchema.parse(req.body);
    const fee = await altStorage.createFeeStructure(validatedData);
    res.status(201).json(fee);
  } catch (error) {
    console.error('Error creating fee structure:', error);
    if ((error as any).name === 'ZodError') {
      res.status(400).json({ error: 'Validation error', details: (error as any).errors });
    } else {
      res.status(500).json({ error: 'Failed to create fee structure' });
    }
  }
});

// Dashboard metrics route
router.get('/alt-api/dashboard/metrics', async (req, res) => {
  try {
    const metrics = await altStorage.getDashboardMetrics();
    res.json(metrics);
  } catch (error) {
    console.error('Error fetching dashboard metrics:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard metrics' });
  }
});

router.get('/alt-api/non-teaching-staff', async (req, res) => {
  try {
    const staff = await altStorage.getNonTeachingStaff();
    res.json(staff);
  } catch (error) {
    console.error('Error fetching non-teaching staff:', error);
    res.status(500).json({ error: 'Failed to fetch non-teaching staff' });
  }
});

router.post('/alt-api/non-teaching-staff', async (req, res) => {
  try {
    // Parse dateOfBirth from string to Date if it's a string
    if (req.body.dateOfBirth && typeof req.body.dateOfBirth === 'string') {
      req.body.dateOfBirth = new Date(req.body.dateOfBirth);
    }
    
    const validatedData = insertNonTeachingStaffSchema.parse(req.body);
    
    // Create user first with hashed password
    const hashedPassword = await bcrypt.hash('temporary123', 10);
    const user = await altStorage.createUser({
      username: validatedData.staffId,
      email: req.body.email || `${validatedData.staffId}@school.edu`,
      password: hashedPassword,
      role: 'admin' as const, // Non-teaching staff get admin role for system access
      firstName: req.body.firstName,
      lastName: req.body.lastName || '',
      phone: req.body.phone,
      isActive: true
    });

    // Create non-teaching staff record
    const staff = await altStorage.createNonTeachingStaff({
      ...validatedData,
    }, user.id);

    res.json(staff);
  } catch (error) {
    console.error('Error creating non-teaching staff:', error);
    res.status(500).json({ error: 'Failed to create non-teaching staff' });
  }
});

router.post('/alt-api/non-teaching-staff/bulk', async (req, res) => {
  try {
    const staffList = req.body.staff;
    
    if (!Array.isArray(staffList)) {
      return res.status(400).json({ error: 'Staff data must be an array' });
    }

    const results = [];
    const errors = [];

    for (let i = 0; i < staffList.length; i++) {
      try {
        const staffData = staffList[i];
        
        // Parse dateOfBirth from string to Date if it's a string
        if (staffData.dateOfBirth && typeof staffData.dateOfBirth === 'string') {
          staffData.dateOfBirth = new Date(staffData.dateOfBirth);
        }
        
        const validatedData = insertNonTeachingStaffSchema.parse(staffData);
        
        // Generate unique staff ID
        const staffId = `ST${Date.now()}${i.toString().padStart(3, '0')}`;
        
        // Create user first
        const hashedPassword = await bcrypt.hash('temporary123', 10);
        const user = await altStorage.createUser({
          username: staffId,
          email: staffData.email,
          password: hashedPassword,
          role: 'admin' as const,
          firstName: staffData.firstName,
          lastName: staffData.lastName || '',
          phone: staffData.phone,
          isActive: true
        });

        // Create non-teaching staff record
        const staff = await altStorage.createNonTeachingStaff({
          ...validatedData,
          staffId,
        }, user.id);

        results.push(staff);
      } catch (error) {
        errors.push({
          index: i,
          data: staffList[i],
          error: error instanceof Error ? error.message : 'Unknown error'
        });
      }
    }

    res.json({
      success: results.length,
      errorCount: errors.length,
      results,
      errors
    });
  } catch (error) {
    console.error('Error bulk creating non-teaching staff:', error);
    res.status(500).json({ error: 'Failed to bulk create non-teaching staff' });
  }
});

// Compatibility routes - mirror alt-api routes to /api when DATABASE_URL is not set
if (!process.env.DATABASE_URL) {
  // Students compatibility routes
  router.get('/api/students', async (req, res) => {
    try {
      const students = await altStorage.getStudents();
      res.json(students);
    } catch (error) {
      console.error('Error fetching students:', error);
      res.status(500).json({ error: 'Failed to fetch students' });
    }
  });

  router.post('/api/students', async (req, res) => {
    console.log('🔄 SINGLE STUDENT REQUEST RECEIVED');
    console.log('📨 Request body:', JSON.stringify(req.body, null, 2));
    try {
      // Parse dateOfBirth from string to Date if it's a valid date string
      if (req.body.dateOfBirth && typeof req.body.dateOfBirth === 'string') {
        const dateObj = new Date(req.body.dateOfBirth);
        if (!isNaN(dateObj.getTime())) {
          req.body.dateOfBirth = dateObj;
        } else {
          // Remove invalid date so it doesn't cause database errors
          delete req.body.dateOfBirth;
        }
      } else if (!req.body.dateOfBirth) {
        // Remove empty/falsy date values
        delete req.body.dateOfBirth;
      }
      
      // Filter out user fields that don't belong in students table
      const allowedStudentFields = [
        'studentId', 'nationality', 'placeOfBirth', 'motherTongue', 'religion', 'caste',
        'aadharNumber', 'category', 'grade', 'section', 'previousSchoolName',
        'previousSchoolAddress', 'reasonForTransfer', 'fatherName', 'fatherOccupation',
        'fatherPhone', 'fatherEmail', 'motherName', 'motherOccupation', 'motherPhone',
        'motherEmail', 'guardianName', 'guardianPhone', 'guardianEmail',
        'guardianRelationship', 'rollNumber', /* 'dateOfBirth', */ 'gender', 'address',
        'bloodGroup', 'emergencyContact' /* 'admissionDate', 'isActive' */
      ];

      const studentData: any = {};
      for (const field of allowedStudentFields) {
        if (req.body[field] !== undefined && req.body[field] !== '') {
          let value = req.body[field];
          
          // Handle rollNumber conversion to integer
          if (field === 'rollNumber' && value) {
            const rollNum = parseInt(value);
            if (isNaN(rollNum)) {
              continue;
            }
            value = rollNum;
          }
          
          studentData[field] = value;
        }
      }

      const validatedData = insertStudentSchema.parse(studentData);
      
      // Create user first with hashed password
      const hashedPassword = await bcrypt.hash('temporary123', 10);
      const user = await altStorage.createUser({
        username: validatedData.studentId,
        email: req.body.email || `${validatedData.studentId}@school.edu`,
        password: hashedPassword,
        firstName: req.body.firstName || "Student",
        lastName: req.body.lastName || validatedData.studentId,
        role: "student",
        isActive: true,
      });
      
      const student = await altStorage.createStudent(validatedData, user.id);
      res.status(201).json(student);
    } catch (error) {
      console.error('Error creating student:', error);
      if ((error as any).name === 'ZodError') {
        res.status(400).json({ error: 'Validation error', details: (error as any).errors });
      } else {
        res.status(500).json({ error: 'Failed to create student' });
      }
    }
  });

  // Teachers compatibility routes
  router.get('/api/teachers', async (req, res) => {
    try {
      const teachers = await altStorage.getTeachers();
      res.json(teachers);
    } catch (error) {
      console.error('Error fetching teachers:', error);
      res.status(500).json({ error: 'Failed to fetch teachers' });
    }
  });

  router.post('/api/teachers', async (req, res) => {
    try {
      console.log('Incoming teacher data:', req.body);

      if (req.body.salary && typeof req.body.salary === 'number') {
        req.body.salary = req.body.salary.toString();
      }

      const validatedData = insertTeacherSchema.parse(req.body);
      console.log('Validated teacher data:', validatedData);

      // Create linked user first with hashed password
      const hashedPassword = await bcrypt.hash('temporary123', 10);
      const user = await altStorage.createUser({
        username: validatedData.teacherId,
        email: req.body.email,
        password: hashedPassword,
        firstName: req.body.firstName,
        lastName: req.body.lastName,
        role: 'teacher',
        phone: req.body.phone,
        isActive: true,
      });

      const teacher = await altStorage.createTeacher(validatedData, user.id);
      res.status(201).json(teacher);
    } catch (error: any) {
      console.error('Error creating teacher:', error);
      if ((error as any).name === 'ZodError') {
        res.status(400).json({ error: 'Validation error', details: (error as any).errors });
      } else {
        res.status(500).json({ error: error.message || 'Failed to create teacher' });
      }
    }
  });

  // Guardians compatibility routes
  router.get('/api/guardians', async (req, res) => {
    try {
      const guardians = await altStorage.getGuardians();
      res.json(guardians);
    } catch (error) {
      console.error('Error fetching guardians:', error);
      res.status(500).json({ error: 'Failed to fetch guardians' });
    }
  });

  router.post('/api/guardians', async (req, res) => {
    try {
      // Validate only guardian table fields
      const guardianPayload = insertGuardianSchema.parse({
        relationship: req.body.relationship,
        occupation: req.body.occupation,
        workAddress: req.body.workAddress,
      });

      // First create a user for the guardian with hashed password
      const hashedPassword = await bcrypt.hash('password123', 10);
      const user = await altStorage.createUser({
        email: req.body.email,
        username: (req.body.email || '').split('@')[0],
        password: hashedPassword,
        role: 'guardian' as const,
        firstName: req.body.firstName,
        lastName: req.body.lastName,
        phone: req.body.phone,
        isActive: true,
      });

      // Then create the guardian with the user ID
      const guardian = await altStorage.createGuardian(guardianPayload, user.id);

      // Optional link to student
      if (req.body.studentId) {
        await altStorage.linkGuardianToStudent(guardian.id, req.body.studentId, !!req.body.isPrimary);
      }

      res.status(201).json(guardian);
    } catch (error) {
      console.error('Error creating guardian:', error);
      if ((error as any).name === 'ZodError') {
        res.status(400).json({ error: 'Validation error', details: (error as any).errors });
      } else {
        res.status(500).json({ error: 'Failed to create guardian' });
      }
    }
  });

  // Courses compatibility routes
  router.get('/api/courses', async (req, res) => {
    try {
      const courses = await altStorage.getCourses();
      res.json(courses);
    } catch (error) {
      console.error('Error fetching courses:', error);
      res.status(500).json({ error: 'Failed to fetch courses' });
    }
  });

  router.post('/api/courses', async (req, res) => {
    try {
      const validatedData = insertCourseSchema.parse(req.body);
      const course = await altStorage.createCourse(validatedData);
      res.status(201).json(course);
    } catch (error) {
      console.error('Error creating course:', error);
      if ((error as any).name === 'ZodError') {
        res.status(400).json({ error: 'Validation error', details: (error as any).errors });
      } else {
        res.status(500).json({ error: 'Failed to create course' });
      }
    }
  });

  // Teacher courses endpoint - filters by teacher's category
  router.get('/alt-api/teacher/courses/:category', requireAuth, async (req, res) => {
    try {
      const { category } = req.params;
      const userId = req.user?.id;

      if (!userId) {
        return res.status(401).json({ error: 'Authentication required' });
      }

      // Verify that the teacher is assigned to this category
      const teacher = await altStorage.getTeacherByUserId(userId);
      if (!teacher || teacher.category !== category) {
        return res.status(403).json({ error: 'Access denied. You can only view courses for your assigned category.' });
      }

      // Get all courses and filter by category
      const allCourses = await altStorage.getCourses();
      const teacherCourses = allCourses.filter(course => course.category === category);

      res.json(teacherCourses);
    } catch (error) {
      console.error('Error fetching teacher courses:', error);
      res.status(500).json({ error: 'Failed to fetch courses for your category' });
    }
  });

  // Attendance compatibility routes
  router.get('/api/attendance', async (req, res) => {
    try {
      const attendance = await altStorage.getAttendance();
      res.json(attendance);
    } catch (error) {
      console.error('Error fetching attendance:', error);
      res.status(500).json({ error: 'Failed to fetch attendance' });
    }
  });

  router.post('/api/attendance', requireAuth, async (req, res) => {
    try {
      // Get the current user from session
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: 'Authentication required' });
      }

      let attendanceData = req.body;

      console.log('=== ATTENDANCE DEBUG ===');
      console.log('Raw request body:', JSON.stringify(req.body, null, 2));
      console.log('Date field:', attendanceData.date, typeof attendanceData.date);

      // Handle general-attendance courseId
      if (attendanceData.courseId === "general-attendance") {
        // Try to find existing general attendance course
        let generalCourse = await altStorage.getCourse("general-attendance");
        
        if (!generalCourse) {
          // Create general attendance course if it doesn't exist
          generalCourse = await altStorage.createCourse({
            name: "General Attendance",
            description: "General class attendance marking",
            grade: "1", // Default grade
            category: "Primary", // Default category
            isActive: true
          });
        }
        
        attendanceData.courseId = generalCourse.id;
      }

      console.log('After courseId processing:', attendanceData);

      // Handle date conversion from string to Date object - CRITICAL STEP
      if (attendanceData.date) {
        if (typeof attendanceData.date === 'string') {
          console.log('Converting string date to Date object');
          const parsedDate = new Date(attendanceData.date);
          if (isNaN(parsedDate.getTime())) {
            console.error('Invalid date string received:', attendanceData.date);
            return res.status(400).json({ error: 'Invalid date format received' });
          }
          attendanceData.date = parsedDate;
          console.log('Date conversion successful:', attendanceData.date);
        } else if (attendanceData.date instanceof Date) {
          console.log('Date is already a Date object');
        } else {
          console.error('Date field has unexpected type:', typeof attendanceData.date, attendanceData.date);
          return res.status(400).json({ error: 'Invalid date type' });
        }
      } else {
        console.error('No date field received in attendance data');
        return res.status(400).json({ error: 'Date field is required' });
      }

      console.log('Final data before validation:', {
        ...attendanceData,
        date: attendanceData.date,
        dateType: typeof attendanceData.date
      });

      // Validate the data
      try {
        const validatedData = insertAttendanceSchema.parse({
          ...attendanceData,
          markedBy: userId
        });
        console.log('Schema validation passed successfully');
        const attendance = await altStorage.markAttendance(validatedData);
        res.status(201).json(attendance);
      } catch (validationError) {
        console.error('Schema validation failed:', validationError);
        if ((validationError as any).name === 'ZodError') {
          console.error('Zod errors:', JSON.stringify((validationError as any).errors, null, 2));
        }
        throw validationError; // Re-throw to be caught by outer catch
      }
    } catch (error) {
      console.error('Error creating attendance:', error);
      if (error instanceof Error && error.message.includes('validation')) {
        res.status(400).json({ error: error.message });
      } else {
        res.status(500).json({ error: 'Failed to create attendance' });
      }
    }
  });

  // Assessments compatibility routes
  router.get('/api/assessments', async (req, res) => {
    try {
      const assessments = await altStorage.getAssessments();
      res.json(assessments);
    } catch (error) {
      console.error('Error fetching assessments:', error);
      res.status(500).json({ error: 'Failed to fetch assessments' });
    }
  });

  // Bulk students upload compatibility route
  router.post('/api/students/bulk', async (req, res) => {
    // TEMPORARY: Skip authentication for testing
    console.log('🔄 BULK UPLOAD REQUEST RECEIVED (AUTH BYPASSED)');
    console.log('📨 Request body:', JSON.stringify(req.body, null, 2));
    try {
      let students = req.body;

      // Handle both direct array format [student1, student2] and wrapped format {students: [student1, student2]}
      if (!Array.isArray(students) && req.body.students && Array.isArray(req.body.students)) {
        students = req.body.students;
      }

      if (!Array.isArray(students) || students.length === 0) {
        return res.status(400).json({ message: "Invalid students data - must be an array" });
      }

      const results = {
        successful: [] as any[],
        failed: [] as any[]
      };

      for (const studentData of students) {
        try {
          // Create user first
          const hashedPassword = await bcrypt.hash('temporary123', 10);
          const user = await altStorage.createUser({
            username: studentData.studentId,
            email: studentData.email || `${studentData.studentId}@school.edu`,
            password: hashedPassword,
            firstName: studentData.firstName || "Student",
            lastName: studentData.lastName || "",
            phone: studentData.phone,
            role: "student",
            isActive: true,
          });

          console.log('✅ User created:', user.id);

          // Filter student data to only include valid fields for InsertStudent schema
          const allowedStudentFields = [
            'studentId', 'nationality', 'placeOfBirth', 'motherTongue', 'religion', 'caste',
            'aadharNumber', 'category', 'grade', 'section', 'previousSchoolName',
            'previousSchoolAddress', 'reasonForTransfer', 'fatherName', 'fatherOccupation',
            'fatherPhone', 'fatherEmail', 'motherName', 'motherOccupation', 'motherPhone',
            'motherEmail', 'guardianName', 'guardianPhone', 'guardianEmail',
            'guardianRelationship', 'rollNumber', /* 'dateOfBirth', */ 'gender', 'address',
            'bloodGroup', 'emergencyContact' /* 'admissionDate', 'isActive' */
          ];

          const filteredStudentData: any = {};
          for (const field of allowedStudentFields) {
            if (studentData[field] !== undefined && studentData[field] !== '') {
              let value = studentData[field];
              
              // Handle rollNumber conversion to integer
              if (field === 'rollNumber' && value) {
                const rollNum = parseInt(value);
                if (isNaN(rollNum)) {
                  continue;
                }
                value = rollNum;
              }
              
              filteredStudentData[field] = value;
            }
          }

          console.log('📝 Filtered student data:', filteredStudentData);

          // Validate the data against the schema before creating
          try {
            const validatedData = insertStudentSchema.parse(filteredStudentData);
            console.log('✅ Schema validation passed');
          } catch (validationError: any) {
            console.error('❌ Schema validation failed:', validationError.errors);
            throw new Error(`Schema validation failed: ${validationError.errors.map((e: any) => e.message).join(', ')}`);
          }

          // Create student with filtered data
          console.log('🚀 About to create student with userId:', user.id);
          console.log('📊 Final student data to insert:', JSON.stringify(filteredStudentData, null, 2));
          try {
            const student = await altStorage.createStudent(filteredStudentData, user.id);
            console.log('✅ Student created successfully:', student.id);
            results.successful.push({
              studentId: studentData.studentId,
              id: student.id
            });
          } catch (dbError: any) {
            console.error('❌ Database insert failed:', dbError.message);
            console.error('❌ Data types in filteredStudentData:');
            for (const [key, value] of Object.entries(filteredStudentData)) {
              console.error(`❌   ${key}: ${typeof value} = ${value}`);
            }
            throw dbError; // Re-throw to be caught by outer catch
          }
        } catch (error: any) {
          console.error('❌ Error creating student:', error);
          console.error('❌ Error details:', error.message);
          console.error('❌ Student data:', studentData);
          
          // Make error more visible in response
          const errorDetails = {
            studentId: studentData.studentId,
            error: error.message || "Failed to create student",
            details: error.errors || error.details || null,
            stack: error.stack ? error.stack.split('\n')[0] : null
          };
          
          results.failed.push(errorDetails);
        }
      }

      res.status(201).json({
        message: `Processed ${students.length} students`,
        results
      });
    } catch (error: any) {
      console.error("Bulk upload error:", error);
      res.status(500).json({ message: error.message || "Bulk upload failed" });
    }
  });

  // Fees compatibility routes
  router.get('/api/fees', async (req, res) => {
    try {
      const fees = await altStorage.getFeeStructures();
      res.json(fees);
    } catch (error) {
      console.error('Error fetching fees:', error);
      res.status(500).json({ error: 'Failed to fetch fees' });
    }
  });

  // Dashboard metrics compatibility route
  router.get('/api/dashboard/metrics', async (req, res) => {
    try {
      const metrics = await altStorage.getDashboardMetrics();
      res.json(metrics);
    } catch (error) {
      console.error('Error fetching dashboard metrics:', error);
      res.status(500).json({ error: 'Failed to fetch dashboard metrics' });
    }
  });

}  // Close the if (!process.env.DATABASE_URL) block

// Teacher courses compatibility route (always available)
router.get('/api/teacher/courses', async (req, res) => {
  try {
    // Get the current user from session (main auth)
    if (!req.isAuthenticated()) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    // Get teacher data to verify category
    const teacher = await altStorage.getTeacherByUserId(userId);
    if (!teacher) {
      return res.status(403).json({ error: 'Teacher profile not found' });
    }

    // Get all courses and filter by teacher's category
    const allCourses = await altStorage.getCourses();
    const teacherCourses = allCourses.filter(course => course.category === teacher.category);

    res.json(teacherCourses);
  } catch (error) {
    console.error('Error fetching teacher courses:', error);
    res.status(500).json({ error: 'Failed to fetch courses for your category' });
  }
});

// Alt API Routes (Alternative Database)
router.get('/alt-api/timetables', async (req, res) => {
  try {
    const timetables = await altStorage.getTimetables();
    res.json(timetables);
  } catch (error) {
    console.error('Error fetching timetables:', error);
    res.status(500).json({ error: 'Failed to fetch timetables' });
  }
});

router.get('/alt-api/sections/:category/:grade', async (req, res) => {
  try {
    const { category, grade } = req.params;

    // Get all students in this category and grade
    const students = await altStorage.getStudents();
    const enrolledSections = new Set<string>();

    // Filter students by category and grade, then extract unique sections
    students.forEach(student => {
      if (student.students.category === category && student.students.grade === grade) {
        enrolledSections.add(student.students.section);
      }
    });

    // Convert Set to sorted array
    const availableSections = Array.from(enrolledSections).sort();

    res.json({
      sections: availableSections,
      count: availableSections.length,
      category,
      grade
    });
  } catch (error) {
    console.error('Error fetching sections for category and grade:', error);
    res.status(500).json({ error: 'Failed to fetch sections' });
  }
});

router.get('/alt-api/timetables/class/:category/:grade/:section', async (req, res) => {
  try {
    const { category, grade, section } = req.params;
    const timetables = await altStorage.getTimetablesByClass(category, grade, section);
    res.json(timetables);
  } catch (error) {
    console.error('Error fetching timetables by class:', error);
    res.status(500).json({ error: 'Failed to fetch timetables by class' });
  }
});

router.get('/alt-api/timetables/stats', async (req, res) => {
  try {
    const timetables = await altStorage.getTimetables();
    const teachers = await altStorage.getTeachers();
    const students = await altStorage.getStudents();

    // Calculate stats
    const activeSchedules = timetables.length;
    const totalClasses = timetables.reduce((total, t) => total + 1, 0);
    const teachersAssigned = new Set(timetables.map(t => t.timetables.teacherId).filter(Boolean)).size;
    const coverageRate = timetables.length > 0 ? Math.round((timetables.filter(t => t.timetables.isActive).length / timetables.length) * 100) : 0;

    res.json({
      activeSchedules,
      totalClasses,
      teachersAssigned,
      coverageRate: Math.min(coverageRate, 100)
    });
  } catch (error) {
    console.error('Error fetching timetable stats:', error);
    res.status(500).json({ error: 'Failed to fetch timetable stats' });
  }
});

router.get('/alt-api/timetables/:id', async (req, res) => {
  try {
    const timetable = await altStorage.getTimetable(req.params.id);
    if (!timetable) {
      return res.status(404).json({ error: 'Timetable not found' });
    }
    res.json(timetable);
  } catch (error) {
    console.error('Error fetching timetable:', error);
    res.status(500).json({ error: 'Failed to fetch timetable' });
  }
});

router.post('/alt-api/timetables', async (req, res) => {
  try {
    const validatedData = insertTimetableSchema.parse(req.body);
    const timetable = await altStorage.createTimetable(validatedData);
    res.status(201).json(timetable);
  } catch (error) {
    console.error('Error creating timetable:', error);
    if ((error as any).name === 'ZodError') {
      res.status(400).json({ error: 'Validation error', details: (error as any).errors });
    } else {
      res.status(500).json({ error: 'Failed to create timetable' });
    }
  }
});

router.put('/alt-api/timetables/:id', async (req, res) => {
  try {
    const validatedData = insertTimetableSchema.partial().parse(req.body);
    const timetable = await altStorage.updateTimetable(req.params.id, validatedData);
    if (!timetable) {
      return res.status(404).json({ error: 'Timetable not found' });
    }
    res.json(timetable);
  } catch (error) {
    console.error('Error updating timetable:', error);
    if ((error as any).name === 'ZodError') {
      res.status(400).json({ error: 'Validation error', details: (error as any).errors });
    } else {
      res.status(500).json({ error: 'Failed to update timetable' });
    }
  }
});

router.delete('/alt-api/timetables/:id', async (req, res) => {
  try {
    const success = await altStorage.deleteTimetable(req.params.id);
    if (!success) {
      return res.status(404).json({ error: 'Timetable not found' });
    }
    res.status(204).send();
  } catch (error) {
    console.error('Error deleting timetable:', error);
    res.status(500).json({ error: 'Failed to delete timetable' });
  }
});

// School settings routes
router.get('/alt-api/school-settings', async (req, res) => {
  try {
    const settings = await altStorage.getSchoolSettings();
    res.json(settings);
  } catch (error) {
    console.error('Error fetching school settings:', error);
    res.status(500).json({ error: 'Failed to fetch school settings' });
  }
});

router.get('/alt-api/school-settings/:key', async (req, res) => {
  try {
    const setting = await altStorage.getSchoolSetting(req.params.key);
    if (!setting) {
      return res.status(404).json({ error: 'School setting not found' });
    }
    res.json(setting);
  } catch (error) {
    console.error('Error fetching school setting:', error);
    res.status(500).json({ error: 'Failed to fetch school setting' });
  }
});

router.post('/alt-api/school-settings', async (req, res) => {
  try {
    const validatedData = insertSchoolSettingSchema.parse(req.body);
    const setting = await altStorage.createSchoolSetting(validatedData);
    res.status(201).json(setting);
  } catch (error) {
    console.error('Error creating school setting:', error);
    if ((error as any).name === 'ZodError') {
      res.status(400).json({ error: 'Validation error', details: (error as any).errors });
    } else {
      res.status(500).json({ error: 'Failed to create school setting' });
    }
  }
});

router.put('/alt-api/school-settings/:key', async (req, res) => {
  try {
    const validatedData = insertSchoolSettingSchema.partial().parse(req.body);
    const setting = await altStorage.updateSchoolSetting(req.params.key, validatedData);
    if (!setting) {
      return res.status(404).json({ error: 'School setting not found' });
    }
    res.json(setting);
  } catch (error) {
    console.error('Error updating school setting:', error);
    if ((error as any).name === 'ZodError') {
      res.status(400).json({ error: 'Validation error', details: (error as any).errors });
    } else {
      res.status(500).json({ error: 'Failed to update school setting' });
    }
  }
});

router.delete('/alt-api/school-settings/:key', async (req, res) => {
  try {
    const success = await altStorage.deleteSchoolSetting(req.params.key);
    if (!success) {
      return res.status(404).json({ error: 'School setting not found' });
    }
    res.status(204).send();
  } catch (error) {
    console.error('Error deleting school setting:', error);
    res.status(500).json({ error: 'Failed to delete school setting' });
  }
});

// Special endpoint to get default time slots
router.get('/alt-api/school-settings/time-slots/default', async (req, res) => {
  try {
    const timeSlots = await altStorage.getDefaultTimeSlots();
    res.json({ timeSlots });
  } catch (error) {
    console.error('Error fetching default time slots:', error);
    res.status(500).json({ error: 'Failed to fetch default time slots' });
  }
});

// Timetables routes
router.get('/alt-api/timetables', async (req, res) => {
  try {
    const timetables = await altStorage.getTimetables();
    res.json(timetables);
  } catch (error) {
    console.error('Error fetching timetables:', error);
    res.status(500).json({ error: 'Failed to fetch timetables' });
  }
});

router.get('/alt-api/timetables/class/:category/:grade/:section', async (req, res) => {
  try {
    const { category, grade, section } = req.params;
    const timetables = await altStorage.getTimetablesByClass(category, grade, section);
    res.json(timetables);
  } catch (error) {
    console.error('Error fetching timetables by class:', error);
    res.status(500).json({ error: 'Failed to fetch timetables by class' });
  }
});

router.get('/alt-api/timetables/:id', async (req, res) => {
  try {
    const timetable = await altStorage.getTimetable(req.params.id);
    if (!timetable) {
      return res.status(404).json({ error: 'Timetable not found' });
    }
    res.json(timetable);
  } catch (error) {
    console.error('Error fetching timetable:', error);
    res.status(500).json({ error: 'Failed to fetch timetable' });
  }
});

router.post('/alt-api/timetables', async (req, res) => {
  try {
    const validatedData = insertTimetableSchema.parse(req.body);
    const timetable = await altStorage.createTimetable(validatedData);
    res.status(201).json(timetable);
  } catch (error) {
    console.error('Error creating timetable:', error);
    if ((error as any).name === 'ZodError') {
      res.status(400).json({ error: 'Validation error', details: (error as any).errors });
    } else {
      res.status(500).json({ error: 'Failed to create timetable' });
    }
  }
});

router.put('/alt-api/timetables/:id', async (req, res) => {
  try {
    const validatedData = insertTimetableSchema.partial().parse(req.body);
    const timetable = await altStorage.updateTimetable(req.params.id, validatedData);
    if (!timetable) {
      return res.status(404).json({ error: 'Timetable not found' });
    }
    res.json(timetable);
  } catch (error) {
    console.error('Error updating timetable:', error);
    if ((error as any).name === 'ZodError') {
      res.status(400).json({ error: 'Validation error', details: (error as any).errors });
    } else {
      res.status(500).json({ error: 'Failed to update timetable' });
    }
  }
});

router.delete('/alt-api/timetables/:id', async (req, res) => {
  try {
    const success = await altStorage.deleteTimetable(req.params.id);
    if (!success) {
      return res.status(404).json({ error: 'Timetable not found' });
    }
    res.json({ message: 'Timetable deleted successfully' });
  } catch (error) {
    console.error('Error deleting timetable:', error);
    res.status(500).json({ error: 'Failed to delete timetable' });
  }
});

export const registerAltRoutes = async (app: any) => {
app.use(router);
};
