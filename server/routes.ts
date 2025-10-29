import express, { type Express } from "express";
import { createServer, type Server } from "http";
import { insertStudentSchema, insertTeacherSchema, insertGuardianSchema, insertCourseSchema, insertAttendanceSchema, insertAssessmentSchema } from "@shared/schema";

function requireAuth(req: any, res: any, next: any) {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ message: "Authentication required" });
  }
  next();
}

function requireRole(roles: string[]) {
  return (req: any, res: any, next: any) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: "Insufficient permissions" });
    }
    next();
  };
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Always register routes; the db layer has safe fallbacks when env vars are missing
  const { storage } = await import("./storage");
  const { setupAuth } = await import("./auth");
  
  setupAuth(app);

  // Dashboard metrics
  app.get("/api/dashboard/metrics", requireAuth, async (req, res) => {
    try {
      const metrics = await storage.getDashboardMetrics();
      res.json(metrics);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch dashboard metrics" });
    }
  });

  // Students routes
  app.get("/api/students", requireAuth, async (req, res) => {
    try {
      const students = await storage.getStudents();
      res.json(students);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch students" });
    }
  });

  app.get("/api/students/:id", requireAuth, async (req, res) => {
    try {
      const student = await storage.getStudent(req.params.id);
      if (!student) {
        return res.status(404).json({ message: "Student not found" });
      }
      res.json(student);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch student" });
    }
  });

  app.post("/api/students", requireAuth, requireRole(["admin"]), async (req, res) => {
    try {
      // Validate required fields
      if (!req.body.studentId || req.body.studentId.trim() === '') {
        return res.status(400).json({ message: "Student ID is required" });
      }

      if (!req.body.firstName || req.body.firstName.trim() === '') {
        return res.status(400).json({ message: "First name is required" });
      }

      if (!req.body.lastName || req.body.lastName.trim() === '') {
        return res.status(400).json({ message: "Last name is required" });
      }

      if (!req.body.category) {
        return res.status(400).json({ message: "Category is required" });
      }

      if (!req.body.grade) {
        return res.status(400).json({ message: "Grade is required" });
      }

      if (!req.body.section) {
        return res.status(400).json({ message: "Section is required" });
      }

      if (!req.body.fatherName || req.body.fatherName.trim() === '') {
        return res.status(400).json({ message: "Father name is required" });
      }

      if (!req.body.motherName || req.body.motherName.trim() === '') {
        return res.status(400).json({ message: "Mother name is required" });
      }

      // Validate the incoming data with the extended student schema
      const studentData = {
        studentId: req.body.studentId.trim(),
        nationality: req.body.nationality,
        placeOfBirth: req.body.placeOfBirth,
        motherTongue: req.body.motherTongue,
        religion: req.body.religion,
        caste: req.body.caste,
        aadharNumber: req.body.aadharNumber,
        category: req.body.category,
        grade: req.body.grade,
        section: req.body.section,
        previousSchoolName: req.body.previousSchoolName,
        previousSchoolAddress: req.body.previousSchoolAddress,
        reasonForTransfer: req.body.reasonForTransfer,
        fatherName: req.body.fatherName.trim(),
        fatherOccupation: req.body.fatherOccupation,
        fatherPhone: req.body.fatherPhone,
        fatherEmail: req.body.fatherEmail,
        motherName: req.body.motherName.trim(),
        motherOccupation: req.body.motherOccupation,
        motherPhone: req.body.motherPhone,
        motherEmail: req.body.motherEmail,
        guardianName: req.body.guardianName,
        guardianPhone: req.body.guardianPhone,
        guardianEmail: req.body.guardianEmail,
        guardianRelationship: req.body.guardianRelationship,
        // Legacy fields
        rollNumber: req.body.rollNumber,
        dateOfBirth: req.body.dateOfBirth,
        gender: req.body.gender,
        address: req.body.address,
        bloodGroup: req.body.bloodGroup,
        emergencyContact: req.body.emergencyContact,
      };

      // Create user first with student information
      const user = await storage.createUser({
        username: req.body.studentId.trim(),
        email: req.body.email || `${req.body.studentId.trim()}@school.edu`,
        password: "temporary123", // Should be changed on first login
        firstName: req.body.firstName.trim() || "Student",
        lastName: req.body.lastName.trim() || "",
        phone: req.body.phone,
        role: "student",
        isActive: true,
      });

      // Create student with all the data
      const student = await storage.createStudent(studentData, user.id);
      res.status(201).json(student);
    } catch (error: any) {
      console.error("Error creating student:", error);
      res.status(400).json({ message: error.message || "Failed to create student" });
    }
  });

  app.put("/api/students/:id", requireAuth, requireRole(["admin", "teacher"]), async (req, res) => {
    try {
      const validatedData = insertStudentSchema.partial().parse(req.body);
      const student = await storage.updateStudent(req.params.id, validatedData);
      res.json(student);
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Failed to update student" });
    }
  });

  // Bulk upload students - temporarily skip auth for testing
  app.post("/api/students/bulk", async (req, res) => {
    try {
      const { students } = req.body;

      if (!Array.isArray(students) || students.length === 0) {
        return res.status(400).json({ message: "Invalid students data" });
      }

      const results = {
        successful: [] as any[],
        failed: [] as any[]
      };

      for (const studentData of students) {
        try {
          // Create a clean copy of student data to avoid reference issues
          const processedStudentData = { ...studentData };
          
          // Convert dateOfBirth from string to Date if needed
          if (processedStudentData.dateOfBirth && typeof processedStudentData.dateOfBirth === 'string') {
            const dateObj = new Date(processedStudentData.dateOfBirth);
            if (!isNaN(dateObj.getTime())) {
              processedStudentData.dateOfBirth = dateObj;
            } else {
              delete processedStudentData.dateOfBirth;
            }
          } else if (!processedStudentData.dateOfBirth) {
            delete processedStudentData.dateOfBirth;
          }

          // Create user first
          const user = await storage.createUser({
            username: processedStudentData.studentId,
            email: processedStudentData.email || `${processedStudentData.studentId}@school.edu`,
            password: "temporary123", // Should be changed on first login
            firstName: processedStudentData.firstName || "Student",
            lastName: processedStudentData.lastName || "",
            phone: processedStudentData.phone,
            role: "student",
            isActive: true,
          });

          // Create student with all the data - filter out problematic fields
          const studentFields = { ...processedStudentData };
          
          // Ensure dateOfBirth is properly handled
          if (typeof studentFields.dateOfBirth === 'string') {
            // Convert string to Date
            const dateObj = new Date(studentFields.dateOfBirth);
            if (!isNaN(dateObj.getTime())) {
              studentFields.dateOfBirth = dateObj;
            } else {
              delete studentFields.dateOfBirth;
            }
          }
          
          // Remove user-specific fields that shouldn't be in students table
          delete studentFields.email;
          
          const student = await storage.createStudent(studentFields, user.id);
          results.successful.push({
            studentId: processedStudentData.studentId,
            id: student.id
          });
        } catch (error: any) {
          results.failed.push({
            studentId: studentData.studentId,
            error: error.message || "Failed to create student"
          });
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

  // Teachers routes
  app.get("/api/teachers", requireAuth, async (req, res) => {
    try {
      const teachers = await storage.getTeachers();
      res.json(teachers);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch teachers" });
    }
  });

  app.post("/api/teachers", requireAuth, requireRole(["admin"]), async (req, res) => {
    try {
      const validatedData = insertTeacherSchema.parse(req.body);
      
      // Create user first
      const user = await storage.createUser({
        username: validatedData.teacherId,
        email: req.body.email,
        password: "temporary123",
        firstName: req.body.firstName,
        lastName: req.body.lastName,
        role: "teacher",
        phone: req.body.phone,
        isActive: true,
      });

      const teacher = await storage.createTeacher(validatedData, user.id);
      res.status(201).json(teacher);
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Failed to create teacher" });
    }
  });

  // Guardians routes
  app.get("/api/guardians", requireAuth, async (req, res) => {
    try {
      const guardians = await storage.getGuardians();
      res.json(guardians);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch guardians" });
    }
  });

  app.post("/api/guardians", requireAuth, requireRole(["admin"]), async (req, res) => {
    try {
      const validatedData = insertGuardianSchema.parse(req.body);
      
      // Create user first
      const user = await storage.createUser({
        username: req.body.email,
        email: req.body.email,
        password: "temporary123",
        firstName: req.body.firstName,
        lastName: req.body.lastName,
        role: "guardian",
        phone: req.body.phone,
        isActive: true,
      });

      const guardian = await storage.createGuardian(validatedData, user.id);
      res.status(201).json(guardian);
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Failed to create guardian" });
    }
  });

  // Courses routes
  app.get("/api/courses", requireAuth, async (req, res) => {
    try {
      const courses = await storage.getCourses();
      res.json(courses);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch courses" });
    }
  });

  app.post("/api/courses", requireAuth, requireRole(["admin"]), async (req, res) => {
    try {
      const validatedData = insertCourseSchema.parse(req.body);
      const course = await storage.createCourse(validatedData);
      res.status(201).json(course);
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Failed to create course" });
    }
  });

  // Attendance routes
  app.get("/api/attendance", requireAuth, async (req, res) => {
    try {
      const { studentId, courseId } = req.query;
      const attendance = await storage.getAttendance(
        studentId as string, 
        courseId as string
      );
      res.json(attendance);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch attendance" });
    }
  });

  app.post("/api/attendance", requireAuth, requireRole(["admin", "teacher"]), async (req, res) => {
    try {
      let attendanceData = req.body;

      // Handle date conversion from string to Date object - CRITICAL STEP
      if (attendanceData.date) {
        if (typeof attendanceData.date === 'string') {
          console.log('Converting string date to Date object');
          const parsedDate = new Date(attendanceData.date);
          if (isNaN(parsedDate.getTime())) {
            console.error('Invalid date string received:', attendanceData.date);
            return res.status(400).json({ message: 'Invalid date format received' });
          }
          attendanceData.date = parsedDate;
          console.log('Date conversion successful:', attendanceData.date);
        } else if (attendanceData.date instanceof Date) {
          console.log('Date is already a Date object');
        } else {
          console.error('Date field has unexpected type:', typeof attendanceData.date, attendanceData.date);
          return res.status(400).json({ message: 'Invalid date type' });
        }
      } else {
        console.error('No date field received in attendance data');
        return res.status(400).json({ message: 'Date field is required' });
      }

      const validatedData = insertAttendanceSchema.parse({
        ...attendanceData,
        markedBy: req.user?.id,
      });
      const attendance = await storage.markAttendance(validatedData);
      res.status(201).json(attendance);
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Failed to mark attendance" });
    }
  });

  // Fee payments routes
  app.get("/api/fees", requireAuth, async (req, res) => {
    try {
      const { studentId } = req.query;
      const payments = await storage.getFeePayments(studentId as string);
      res.json(payments);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch fee payments" });
    }
  });

  // Assessments routes
  app.get("/api/assessments", requireAuth, async (req, res) => {
    try {
      const assessments = await storage.getAssessments();
      res.json(assessments);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch assessments" });
    }
  });

  app.post("/api/assessments", requireAuth, requireRole(["admin", "teacher"]), async (req, res) => {
    try {
      const validatedData = insertAssessmentSchema.parse({
        ...req.body,
        teacherId: req.user?.role === "teacher" ? req.user?.id : req.body.teacherId,
      });
      const assessment = await storage.createAssessment(validatedData);
      res.status(201).json(assessment);
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Failed to create assessment" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
