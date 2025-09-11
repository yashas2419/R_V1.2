import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth } from "./auth";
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
      const validatedData = insertStudentSchema.parse(req.body);
      
      // Create user first
      const user = await storage.createUser({
        username: validatedData.studentId,
        email: req.body.email || `${validatedData.studentId}@school.edu`,
        password: "temporary123", // Should be changed on first login
        firstName: req.body.firstName || "Student",
        lastName: req.body.lastName || validatedData.studentId,
        role: "student",
        isActive: true,
      });

      const student = await storage.createStudent(validatedData, user.id);
      res.status(201).json(student);
    } catch (error: any) {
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
      const validatedData = insertAttendanceSchema.parse({
        ...req.body,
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
