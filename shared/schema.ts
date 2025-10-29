import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, boolean, decimal, uuid, pgEnum } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Enums
export const roleEnum = pgEnum("role", ["admin", "teacher", "student", "guardian", "staff"]);
export const genderEnum = pgEnum("gender", ["male", "female", "other"]);
export const feeStatusEnum = pgEnum("fee_status", ["paid", "pending", "overdue", "partial"]);
export const gradeEnum = pgEnum("grade", ["pre-KG", "LKG", "UKG", "mont1", "mont2", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"]);
export const sectionEnum = pgEnum("section", ["A", "B", "C", "D"]);
export const attendanceStatusEnum = pgEnum("attendance_status", ["present", "absent", "late", "excused"]);
export const categoryEnum = pgEnum("category", ["Nursery", "Montessori", "Primary", "Higher Primary", "High School", "PUC"]);
export const staffCategoryEnum = pgEnum("staff_category", ["Admin Staff", "Other Faculty", "Physical Education Teachers", "Coaches", "Office Staff", "IT Library", "Helpers", "Janitors"]);
export const dayEnum = pgEnum("day", ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]);
export const timeSlotEnum = pgEnum("time_slot", [
  "9:00-9:55",
  "9:55-10:50",
  "10:50-11:10(Break)",
  "11:10-12:05",
  "12:05-1:00",
  "1:00-1:40(Lunch)",
  "1:40-2:30",
  "2:30-3:20",
  "3:20-4:10",
  // Also keep the original format for backward compatibility
  "08:00-09:00",
  "09:00-10:00",
  "10:00-11:00",
  "11:00-12:00",
  "12:00-13:00",
  "13:00-14:00",
  "14:00-15:00",
  "15:00-16:00"
]);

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

  // Personal Information
  nationality: varchar("nationality", { length: 100 }),
  placeOfBirth: varchar("place_of_birth", { length: 100 }),
  motherTongue: varchar("mother_tongue", { length: 50 }),
  religion: varchar("religion", { length: 50 }),
  caste: varchar("caste", { length: 50 }),
  aadharNumber: varchar("aadhar_number", { length: 20 }),

  // Academic Information
  category: categoryEnum("category"),
  grade: gradeEnum("grade"),
  section: sectionEnum("section"),
  previousSchoolName: varchar("previous_school_name", { length: 255 }),
  previousSchoolAddress: text("previous_school_address"),
  reasonForTransfer: text("reason_for_transfer"),

  // Parent/Guardian Information
  fatherName: varchar("father_name", { length: 100 }),
  fatherOccupation: varchar("father_occupation", { length: 100 }),
  fatherPhone: varchar("father_phone", { length: 20 }),
  fatherEmail: varchar("father_email", { length: 255 }),
  motherName: varchar("mother_name", { length: 100 }),
  motherOccupation: varchar("mother_occupation", { length: 100 }),
  motherPhone: varchar("mother_phone", { length: 20 }),
  motherEmail: varchar("mother_email", { length: 255 }),
  guardianName: varchar("guardian_name", { length: 100 }),
  guardianPhone: varchar("guardian_phone", { length: 20 }),
  guardianEmail: varchar("guardian_email", { length: 255 }),
  guardianRelationship: varchar("guardian_relationship", { length: 50 }),

  // Legacy fields (keeping for compatibility)
  rollNumber: integer("roll_number"),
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
  category: text("category"),
  classTeacherOf: varchar("class_teacher_of", { length: 20 }),
  subjectTeacherOf: text("subject_teacher_of"),
  salary: decimal("salary", { precision: 10, scale: 2 }),
  joinDate: timestamp("join_date").default(sql`now()`),
  isActive: boolean("is_active").default(true),
});

// Non-Teaching Staff table
export const nonTeachingStaff = pgTable("non_teaching_staff", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: uuid("user_id").references(() => users.id).notNull(),
  staffId: varchar("staff_id", { length: 20 }).notNull().unique(),
  
  // Personal Information
  // firstName, lastName, email, phone are in users table
  aadharNumber: varchar("aadhar_number", { length: 20 }),
  dateOfBirth: timestamp("date_of_birth"),
  gender: genderEnum("gender"),
  bloodGroup: varchar("blood_group", { length: 5 }),
  category: staffCategoryEnum("category").notNull(),
  address: text("address"),
  
  // Professional Information
  qualification: text("qualification"),
  experience: integer("experience"), // years
  previouslyWorkingInformation: text("previously_working_information"),
  
  // Emergency Contact
  emergencyContactName: varchar("emergency_contact_name", { length: 100 }),
  emergencyContactRelationship: varchar("emergency_contact_relationship", { length: 50 }),
  emergencyContactNumber: varchar("emergency_contact_number", { length: 20 }),
  
  // System fields
  joinDate: timestamp("join_date").default(sql`now()`),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").default(sql`now()`),
  updatedAt: timestamp("updated_at").default(sql`now()`),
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
  description: text("description"),
  grade: gradeEnum("grade").notNull(),
  isActive: boolean("is_active").default(true),
  category: text("category"),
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

// Timetable table
export const timetables = pgTable("timetables", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  category: categoryEnum("category").notNull(),
  grade: gradeEnum("grade").notNull(),
  section: sectionEnum("section").notNull(),
  day: dayEnum("day").notNull(),
  timeSlot: varchar("time_slot", { length: 50 }).notNull(),
  subject: varchar("subject", { length: 255 }).notNull(),
  teacherId: uuid("teacher_id").references(() => teachers.id),
  room: varchar("room", { length: 50 }),
  academicYear: varchar("academic_year", { length: 10 }).notNull(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").default(sql`now()`),
  updatedAt: timestamp("updated_at").default(sql`now()`),
});

// School settings table for storing default configurations
export const schoolSettings = pgTable("school_settings", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  settingKey: varchar("setting_key", { length: 100 }).notNull().unique(),
  settingValue: text("setting_value").notNull(),
  description: text("description"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").default(sql`now()`),
  updatedAt: timestamp("updated_at").default(sql`now()`),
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
  timetables: many(timetables),
}));

export const nonTeachingStaffRelations = relations(nonTeachingStaff, ({ one }) => ({
  user: one(users, {
    fields: [nonTeachingStaff.userId],
    references: [users.id],
  }),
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

// Timetable relations
export const timetablesRelations = relations(timetables, ({ one }) => ({
  teacher: one(teachers, {
    fields: [timetables.teacherId],
    references: [teachers.id],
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

export const insertNonTeachingStaffSchema = createInsertSchema(nonTeachingStaff).omit({
  id: true,
  userId: true,
  createdAt: true,
  updatedAt: true,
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

export const insertFeeStructureSchema = createInsertSchema(feeStructures).omit({
  id: true,
});

// Timetable insert schema
export const insertTimetableSchema = createInsertSchema(timetables).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  teacherId: true, // Make teacherId optional
});

// School settings insert schema
export const insertSchoolSettingSchema = createInsertSchema(schoolSettings).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Types
export type User = typeof users.$inferSelect;
export type UserWithoutPassword = Omit<User, 'password'>;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Student = typeof students.$inferSelect;
export type InsertStudent = z.infer<typeof insertStudentSchema>;
export type Teacher = typeof teachers.$inferSelect;
export type InsertTeacher = z.infer<typeof insertTeacherSchema>;
export type NonTeachingStaff = typeof nonTeachingStaff.$inferSelect;
export type InsertNonTeachingStaff = z.infer<typeof insertNonTeachingStaffSchema>;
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
export type FeeStructure = typeof feeStructures.$inferSelect;
// Password reset tokens table
export const passwordResetTokens = pgTable("password_reset_tokens", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: uuid("user_id").notNull().references(() => users.id),
  token: text("token").notNull().unique(),
  expiresAt: timestamp("expires_at").notNull(),
  used: boolean("used").default(false),
  createdAt: timestamp("created_at").default(sql`now()`),
});

// Insert schema for password reset tokens
export const insertPasswordResetTokenSchema = createInsertSchema(passwordResetTokens).omit({
  id: true,
  createdAt: true,
});

export type PasswordResetToken = typeof passwordResetTokens.$inferSelect;
export type InsertPasswordResetToken = z.infer<typeof insertPasswordResetTokenSchema>;

// OTP verification table
export const otpVerification = pgTable("otp_verification", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: uuid("user_id").notNull().references(() => users.id),
  phone: varchar("phone", { length: 20 }).notNull(),
  otp: varchar("otp", { length: 6 }).notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  used: boolean("used").default(false),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export type OtpVerification = typeof otpVerification.$inferSelect;
export type InsertOtpVerification = z.infer<typeof insertOtpVerificationSchema>;

// Insert schema for OTP verification
export const insertOtpVerificationSchema = createInsertSchema(otpVerification).omit({
  id: true,
  createdAt: true,
});

export type Timetable = typeof timetables.$inferSelect;
export type InsertTimetable = z.infer<typeof insertTimetableSchema>;
export type SchoolSetting = typeof schoolSettings.$inferSelect;
export type InsertSchoolSetting = z.infer<typeof insertSchoolSettingSchema>;

// Refresh tokens table for JWT authentication
export const refreshTokens = pgTable("refresh_tokens", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: uuid("user_id").notNull().references(() => users.id),
  tokenId: text("token_id").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").default(sql`now()`),
});

// Insert schema for refresh tokens
export const insertRefreshTokenSchema = createInsertSchema(refreshTokens).omit({
  id: true,
  createdAt: true,
});

export type RefreshToken = typeof refreshTokens.$inferSelect;
export type InsertRefreshToken = z.infer<typeof insertRefreshTokenSchema>;
