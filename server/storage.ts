import { 
  users, students, teachers, guardians, courses, attendance, 
  feePayments, assessments, assessmentResults, studentGuardians,
  type User, type InsertUser, type Student, type InsertStudent,
  type Teacher, type InsertTeacher, type Guardian, type InsertGuardian,
  type Course, type InsertCourse, type Attendance, type InsertAttendance,
  type FeePayment, type InsertFeePayment, type Assessment, type InsertAssessment,
  type AssessmentResult, type InsertAssessmentResult
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, count, sql } from "drizzle-orm";
import session from "express-session";
import connectPg from "connect-pg-simple";
import { pool } from "./db";

const PostgresSessionStore = connectPg(session);

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, user: Partial<InsertUser>): Promise<User>;
  
  // Student methods
  getStudents(): Promise<any[]>;
  getStudent(id: string): Promise<any | undefined>;
  createStudent(student: InsertStudent, userId: string): Promise<Student>;
  updateStudent(id: string, student: Partial<InsertStudent>): Promise<Student>;
  
  // Teacher methods
  getTeachers(): Promise<any[]>;
  getTeacher(id: string): Promise<any | undefined>;
  createTeacher(teacher: InsertTeacher, userId: string): Promise<Teacher>;
  updateTeacher(id: string, teacher: Partial<InsertTeacher>): Promise<Teacher>;
  
  // Guardian methods
  getGuardians(): Promise<any[]>;
  getGuardian(id: string): Promise<any | undefined>;
  createGuardian(guardian: InsertGuardian, userId: string): Promise<Guardian>;
  updateGuardian(id: string, guardian: Partial<InsertGuardian>): Promise<Guardian>;
  
  // Course methods
  getCourses(): Promise<Course[]>;
  getCourse(id: string): Promise<Course | undefined>;
  createCourse(course: InsertCourse): Promise<Course>;
  updateCourse(id: string, course: Partial<InsertCourse>): Promise<Course>;
  
  // Attendance methods
  getAttendance(studentId?: string, courseId?: string): Promise<Attendance[]>;
  markAttendance(attendance: InsertAttendance): Promise<Attendance>;
  
  // Fee methods
  getFeePayments(studentId?: string): Promise<FeePayment[]>;
  createFeePayment(payment: InsertFeePayment): Promise<FeePayment>;
  
  // Assessment methods
  getAssessments(): Promise<Assessment[]>;
  getAssessment(id: string): Promise<Assessment | undefined>;
  createAssessment(assessment: InsertAssessment): Promise<Assessment>;
  getAssessmentResults(assessmentId: string): Promise<AssessmentResult[]>;
  createAssessmentResult(result: InsertAssessmentResult): Promise<AssessmentResult>;
  
  // Dashboard metrics
  getDashboardMetrics(): Promise<{
    totalStudents: number;
    totalTeachers: number;
    attendanceRate: number;
    pendingFees: number;
  }>;

  sessionStore: any;
}

export class DatabaseStorage implements IStorage {
  sessionStore: any;

  constructor() {
    // Use PostgreSQL session store with proper configuration
    this.sessionStore = new PostgresSessionStore({
      pool,
      createTableIfMissing: true,
      tableName: 'session',
      schemaName: 'public'
    });
  }

  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async updateUser(id: string, insertUser: Partial<InsertUser>): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ ...insertUser, updatedAt: sql`now()` })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async getStudents(): Promise<any[]> {
    const result = await db
      .select()
      .from(students)
      .innerJoin(users, eq(students.userId, users.id))
      .where(eq(students.isActive, true))
      .orderBy(desc(students.admissionDate));
    
    // Return with proper nested structure for frontend
    return result.map(row => ({
      students: row.students,
      users: row.users
    }));
  }

  async getStudent(id: string): Promise<any | undefined> {
    const [result] = await db
      .select()
      .from(students)
      .innerJoin(users, eq(students.userId, users.id))
      .where(eq(students.id, id));
    return result || undefined;
  }

  async createStudent(student: InsertStudent, userId: string): Promise<Student> {
    const [newStudent] = await db
      .insert(students)
      .values({ ...student, userId })
      .returning();
    return newStudent;
  }

  async updateStudent(id: string, student: Partial<InsertStudent>): Promise<Student> {
    const [updatedStudent] = await db
      .update(students)
      .set(student)
      .where(eq(students.id, id))
      .returning();
    return updatedStudent;
  }

  async getTeachers(): Promise<any[]> {
    const result = await db
      .select()
      .from(teachers)
      .innerJoin(users, eq(teachers.userId, users.id))
      .where(eq(teachers.isActive, true))
      .orderBy(desc(teachers.joinDate));
    
    // Return with proper nested structure for frontend
    return result.map(row => ({
      teachers: row.teachers,
      users: row.users
    }));
  }

  async getTeacher(id: string): Promise<any | undefined> {
    const [result] = await db
      .select()
      .from(teachers)
      .innerJoin(users, eq(teachers.userId, users.id))
      .where(eq(teachers.id, id));
    return result || undefined;
  }

  async createTeacher(teacher: InsertTeacher, userId: string): Promise<Teacher> {
    const [newTeacher] = await db
      .insert(teachers)
      .values({ ...teacher, userId })
      .returning();
    return newTeacher;
  }

  async updateTeacher(id: string, teacher: Partial<InsertTeacher>): Promise<Teacher> {
    const [updatedTeacher] = await db
      .update(teachers)
      .set(teacher)
      .where(eq(teachers.id, id))
      .returning();
    return updatedTeacher;
  }

  async getGuardians(): Promise<any[]> {
    const result = await db
      .select()
      .from(guardians)
      .innerJoin(users, eq(guardians.userId, users.id))
      .where(eq(guardians.isActive, true));
    
    // Return with proper nested structure for frontend  
    return result.map(row => ({
      guardians: row.guardians,
      users: row.users
    }));
  }

  async getGuardian(id: string): Promise<any | undefined> {
    const [result] = await db
      .select()
      .from(guardians)
      .innerJoin(users, eq(guardians.userId, users.id))
      .where(eq(guardians.id, id));
    return result || undefined;
  }

  async createGuardian(guardian: InsertGuardian, userId: string): Promise<Guardian> {
    const [newGuardian] = await db
      .insert(guardians)
      .values({ ...guardian, userId })
      .returning();
    return newGuardian;
  }

  async updateGuardian(id: string, guardian: Partial<InsertGuardian>): Promise<Guardian> {
    const [updatedGuardian] = await db
      .update(guardians)
      .set(guardian)
      .where(eq(guardians.id, id))
      .returning();
    return updatedGuardian;
  }

  async getCourses(): Promise<Course[]> {
    return await db
      .select()
      .from(courses)
      .where(eq(courses.isActive, true))
      .orderBy(courses.name);
  }

  async getCourse(id: string): Promise<Course | undefined> {
    const [course] = await db.select().from(courses).where(eq(courses.id, id));
    return course || undefined;
  }

  async createCourse(course: InsertCourse): Promise<Course> {
    const [newCourse] = await db
      .insert(courses)
      .values(course)
      .returning();
    return newCourse;
  }

  async updateCourse(id: string, course: Partial<InsertCourse>): Promise<Course> {
    const [updatedCourse] = await db
      .update(courses)
      .set(course)
      .where(eq(courses.id, id))
      .returning();
    return updatedCourse;
  }

  async getAttendance(studentId?: string, courseId?: string): Promise<Attendance[]> {
    let query: any = db.select().from(attendance);
    
    if (studentId && courseId) {
      query = query.where(and(eq(attendance.studentId, studentId), eq(attendance.courseId, courseId)));
    } else if (studentId) {
      query = query.where(eq(attendance.studentId, studentId));
    } else if (courseId) {
      query = query.where(eq(attendance.courseId, courseId));
    }
    
    return await query.orderBy(desc(attendance.date));
  }

  async markAttendance(attendanceData: InsertAttendance): Promise<Attendance> {
    const [newAttendance] = await db
      .insert(attendance)
      .values(attendanceData)
      .returning();
    return newAttendance;
  }

  async getFeePayments(studentId?: string): Promise<FeePayment[]> {
    let query: any = db.select().from(feePayments);
    
    if (studentId) {
      query = query.where(eq(feePayments.studentId, studentId));
    }
    
    return await query.orderBy(desc(feePayments.paymentDate));
  }

  async createFeePayment(payment: InsertFeePayment): Promise<FeePayment> {
    const [newPayment] = await db
      .insert(feePayments)
      .values(payment)
      .returning();
    return newPayment;
  }

  async getAssessments(): Promise<Assessment[]> {
    return await db
      .select()
      .from(assessments)
      .where(eq(assessments.isActive, true))
      .orderBy(desc(assessments.dateScheduled));
  }

  async getAssessment(id: string): Promise<Assessment | undefined> {
    const [assessment] = await db.select().from(assessments).where(eq(assessments.id, id));
    return assessment || undefined;
  }

  async createAssessment(assessment: InsertAssessment): Promise<Assessment> {
    const [newAssessment] = await db
      .insert(assessments)
      .values(assessment)
      .returning();
    return newAssessment;
  }

  async getAssessmentResults(assessmentId: string): Promise<AssessmentResult[]> {
    return await db
      .select()
      .from(assessmentResults)
      .where(eq(assessmentResults.assessmentId, assessmentId));
  }

  async createAssessmentResult(result: InsertAssessmentResult): Promise<AssessmentResult> {
    const [newResult] = await db
      .insert(assessmentResults)
      .values(result)
      .returning();
    return newResult;
  }

  async getDashboardMetrics(): Promise<{
    totalStudents: number;
    totalTeachers: number;
    attendanceRate: number;
    pendingFees: number;
  }> {
    // Get total students
    const [studentCount] = await db
      .select({ count: count() })
      .from(students)
      .where(eq(students.isActive, true));

    // Get total teachers
    const [teacherCount] = await db
      .select({ count: count() })
      .from(teachers)
      .where(eq(teachers.isActive, true));

    // Calculate attendance rate (simplified - last 30 days)
    const [attendanceStats] = await db
      .select({
        total: count(),
        present: count(sql`CASE WHEN ${attendance.status} = 'present' THEN 1 END`),
      })
      .from(attendance)
      .where(sql`${attendance.date} >= CURRENT_DATE - INTERVAL '30 days'`);

    const attendanceRate = attendanceStats.total > 0 
      ? (attendanceStats.present / attendanceStats.total) * 100 
      : 0;

    // Calculate pending fees amount
    const [pendingFeesResult] = await db
      .select({
        total: sql<number>`COALESCE(SUM(${feePayments.amountPaid}), 0)`,
      })
      .from(feePayments)
      .where(eq(feePayments.status, 'pending'));

    return {
      totalStudents: studentCount.count,
      totalTeachers: teacherCount.count,
      attendanceRate: Number(attendanceRate.toFixed(1)),
      pendingFees: Number(pendingFeesResult.total || 0),
    };
  }
}

export const storage = new DatabaseStorage();
