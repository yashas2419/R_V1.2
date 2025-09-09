import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, boolean, decimal, uuid, pgEnum } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Enums
export const roleEnum = pgEnum("role", ["admin", "teacher", "student", "guardian"]);
export const genderEnum = pgEnum("gender", ["male", "female", "other"]);
export const feeStatusEnum = pgEnum("fee_status", ["paid", "pending", "overdue", "partial"]);
export const gradeEnum = pgEnum("grade", ["9", "10", "11", "12"]);
export const sectionEnum = pgEnum("section", ["A", "B", "C", "D"]);
export const attendanceStatusEnum = pgEnum("attendance_status", ["present", "absent", "late", "excused"]);

// Users table
export const users = pgTable("users", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  username: varchar("username", { length: 255 }).notNull().unique(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  password: text("password").notNull(),
  role: roleEnum("role").notNull(),
  firstName: varchar("first_name", { length: 100 }).notNull(),
  lastName: varchar("last_name", { length: 100 }).notNull(),
  phone: varchar("phone", { length: 20 }),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").default(sql`now()`),
  updatedAt: timestamp("updated_at").default(sql`now()`),
});

// Students table
export const students = pgTable("students", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: uuid("user_id").references(() => users.id).notNull(),
  studentId: varchar("student_id", { length: 20 }).notNull().unique(),
  grade: gradeEnum("grade").notNull(),
  section: sectionEnum("section").notNull(),
  rollNumber: integer("roll_number").notNull(),
  dateOfBirth: timestamp("date_of_birth"),
  gender: genderEnum("gender"),
  address: text("address"),
  bloodGroup: varchar("blood_group", { length: 5 }),
  emergencyContact: varchar("emergency_contact", { length: 20 }),
  admissionDate: timestamp("admission_date").default(sql`now()`),
  isActive: boolean("is_active").default(true),
});

// Teachers table
export const teachers = pgTable("teachers", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: uuid("user_id").references(() => users.id).notNull(),
  teacherId: varchar("teacher_id", { length: 20 }).notNull().unique(),
  qualification: text("qualification"),
  experience: integer("experience"), // years
  specialization: text("specialization"),
  salary: decimal("salary", { precision: 10, scale: 2 }),
  joinDate: timestamp("join_date").default(sql`now()`),
  isActive: boolean("is_active").default(true),
});

// Guardians table
export const guardians = pgTable("guardians", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: uuid("user_id").references(() => users.id).notNull(),
  relationship: varchar("relationship", { length: 50 }).notNull(),
  occupation: varchar("occupation", { length: 100 }),
  workAddress: text("work_address"),
  isActive: boolean("is_active").default(true),
});

// Student-Guardian relationships
export const studentGuardians = pgTable("student_guardians", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  studentId: uuid("student_id").references(() => students.id).notNull(),
  guardianId: uuid("guardian_id").references(() => guardians.id).notNull(),
  isPrimary: boolean("is_primary").default(false),
});

// Courses table
export const courses = pgTable("courses", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name", { length: 255 }).notNull(),
  code: varchar("code", { length: 20 }).notNull().unique(),
  description: text("description"),
  credits: integer("credits").default(1),
  grade: gradeEnum("grade").notNull(),
  isActive: boolean("is_active").default(true),
});

// Course assignments to teachers
export const courseTeachers = pgTable("course_teachers", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  courseId: uuid("course_id").references(() => courses.id).notNull(),
  teacherId: uuid("teacher_id").references(() => teachers.id).notNull(),
  grade: gradeEnum("grade").notNull(),
  section: sectionEnum("section").notNull(),
  academicYear: varchar("academic_year", { length: 10 }).notNull(),
});

// Attendance table
export const attendance = pgTable("attendance", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  studentId: uuid("student_id").references(() => students.id).notNull(),
  courseId: uuid("course_id").references(() => courses.id).notNull(),
  date: timestamp("date").notNull(),
  status: attendanceStatusEnum("status").notNull(),
  remarks: text("remarks"),
  markedBy: uuid("marked_by").references(() => users.id).notNull(),
  createdAt: timestamp("created_at").default(sql`now()`),
});

// Fee structure table
export const feeStructures = pgTable("fee_structures", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name", { length: 255 }).notNull(),
  grade: gradeEnum("grade").notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  dueDate: timestamp("due_date").notNull(),
  academicYear: varchar("academic_year", { length: 10 }).notNull(),
  isActive: boolean("is_active").default(true),
});

// Fee payments table
export const feePayments = pgTable("fee_payments", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  studentId: uuid("student_id").references(() => students.id).notNull(),
  feeStructureId: uuid("fee_structure_id").references(() => feeStructures.id).notNull(),
  amountPaid: decimal("amount_paid", { precision: 10, scale: 2 }).notNull(),
  paymentDate: timestamp("payment_date").default(sql`now()`),
  paymentMethod: varchar("payment_method", { length: 50 }),
  transactionId: varchar("transaction_id", { length: 100 }),
  status: feeStatusEnum("status").notNull(),
  remarks: text("remarks"),
});

// Assessments table
export const assessments = pgTable("assessments", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  title: varchar("title", { length: 255 }).notNull(),
  courseId: uuid("course_id").references(() => courses.id).notNull(),
  teacherId: uuid("teacher_id").references(() => teachers.id).notNull(),
  grade: gradeEnum("grade").notNull(),
  section: sectionEnum("section").notNull(),
  maxMarks: integer("max_marks").notNull(),
  dateScheduled: timestamp("date_scheduled").notNull(),
  duration: integer("duration"), // minutes
  description: text("description"),
  isActive: boolean("is_active").default(true),
});

// Assessment results table
export const assessmentResults = pgTable("assessment_results", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  assessmentId: uuid("assessment_id").references(() => assessments.id).notNull(),
  studentId: uuid("student_id").references(() => students.id).notNull(),
  marksObtained: integer("marks_obtained"),
  grade: varchar("grade", { length: 5 }),
  remarks: text("remarks"),
  submittedAt: timestamp("submitted_at"),
});

// Relations
export const usersRelations = relations(users, ({ one, many }) => ({
  student: one(students, {
    fields: [users.id],
    references: [students.userId],
  }),
  teacher: one(teachers, {
    fields: [users.id],
    references: [teachers.userId],
  }),
  guardian: one(guardians, {
    fields: [users.id],
    references: [guardians.userId],
  }),
}));

export const studentsRelations = relations(students, ({ one, many }) => ({
  user: one(users, {
    fields: [students.userId],
    references: [users.id],
  }),
  guardians: many(studentGuardians),
  attendance: many(attendance),
  feePayments: many(feePayments),
  assessmentResults: many(assessmentResults),
}));

export const teachersRelations = relations(teachers, ({ one, many }) => ({
  user: one(users, {
    fields: [teachers.userId],
    references: [users.id],
  }),
  courseTeachers: many(courseTeachers),
  assessments: many(assessments),
}));

export const guardiansRelations = relations(guardians, ({ one, many }) => ({
  user: one(users, {
    fields: [guardians.userId],
    references: [users.id],
  }),
  students: many(studentGuardians),
}));

export const coursesRelations = relations(courses, ({ many }) => ({
  courseTeachers: many(courseTeachers),
  attendance: many(attendance),
  assessments: many(assessments),
}));

export const studentGuardiansRelations = relations(studentGuardians, ({ one }) => ({
  student: one(students, {
    fields: [studentGuardians.studentId],
    references: [students.id],
  }),
  guardian: one(guardians, {
    fields: [studentGuardians.guardianId],
    references: [guardians.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertStudentSchema = createInsertSchema(students).omit({
  id: true,
  userId: true,
});

export const insertTeacherSchema = createInsertSchema(teachers).omit({
  id: true,
  userId: true,
});

export const insertGuardianSchema = createInsertSchema(guardians).omit({
  id: true,
  userId: true,
});

export const insertCourseSchema = createInsertSchema(courses).omit({
  id: true,
});

export const insertAttendanceSchema = createInsertSchema(attendance).omit({
  id: true,
  createdAt: true,
});

export const insertFeePaymentSchema = createInsertSchema(feePayments).omit({
  id: true,
});

export const insertAssessmentSchema = createInsertSchema(assessments).omit({
  id: true,
});

export const insertAssessmentResultSchema = createInsertSchema(assessmentResults).omit({
  id: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Student = typeof students.$inferSelect;
export type InsertStudent = z.infer<typeof insertStudentSchema>;
export type Teacher = typeof teachers.$inferSelect;
export type InsertTeacher = z.infer<typeof insertTeacherSchema>;
export type Guardian = typeof guardians.$inferSelect;
export type InsertGuardian = z.infer<typeof insertGuardianSchema>;
export type Course = typeof courses.$inferSelect;
export type InsertCourse = z.infer<typeof insertCourseSchema>;
export type Attendance = typeof attendance.$inferSelect;
export type InsertAttendance = z.infer<typeof insertAttendanceSchema>;
export type FeePayment = typeof feePayments.$inferSelect;
export type InsertFeePayment = z.infer<typeof insertFeePaymentSchema>;
export type Assessment = typeof assessments.$inferSelect;
export type InsertAssessment = z.infer<typeof insertAssessmentSchema>;
export type AssessmentResult = typeof assessmentResults.$inferSelect;
export type InsertAssessmentResult = z.infer<typeof insertAssessmentResultSchema>;
