import { 
  users, students, teachers, guardians, courses, attendance, 
  feePayments, feeStructures, assessments, assessmentResults, studentGuardians,
  nonTeachingStaff, timetables, schoolSettings,
  type User, type InsertUser, type Student, type InsertStudent,
  type Teacher, type InsertTeacher, type Guardian, type InsertGuardian,
  type Course, type InsertCourse, type Attendance, type InsertAttendance,
  type FeePayment, type InsertFeePayment, type Assessment, type InsertAssessment,
  type AssessmentResult, type InsertAssessmentResult,
  type NonTeachingStaff, type InsertNonTeachingStaff,
  type Timetable, type InsertTimetable,
  type SchoolSetting, type InsertSchoolSetting
} from "@shared/schema";
import { altDb } from "./alt-db";
import { eq, desc, and, count, sql } from "drizzle-orm";
import session from "express-session";
import connectPg from "connect-pg-simple";
import { altPool } from "./alt-db";

const PostgresSessionStore = connectPg(session);

export class AltDatabaseStorage {
  sessionStore: any;

  constructor() {
    this.sessionStore = new PostgresSessionStore({
      pool: altPool,
      createTableIfMissing: true,
      tableName: 'alt_session',
      schemaName: 'public'
    });
  }

  async getUser(id: string): Promise<User | undefined> {
    const [user] = await altDb.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await altDb.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await altDb.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async getUserByPhone(phone: string): Promise<User | undefined> {
    const [user] = await altDb.select().from(users).where(eq(users.phone, phone));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await altDb
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async updateUser(id: string, insertUser: Partial<InsertUser>): Promise<User> {
    const [user] = await altDb
      .update(users)
      .set({ ...insertUser, updatedAt: sql`now()` })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async getStudents(): Promise<any[]> {
    const result = await altDb
      .select()
      .from(students)
      .innerJoin(users, eq(students.userId, users.id))
      .where(eq(students.isActive, true))
      .orderBy(desc(students.admissionDate));
    return result.map(row => ({ students: row.students, users: row.users }));
  }

  async getStudent(id: string): Promise<any | undefined> {
    const [result] = await altDb
      .select()
      .from(students)
      .innerJoin(users, eq(students.userId, users.id))
      .where(eq(students.id, id));
    return result || undefined;
  }

  async createStudent(student: InsertStudent, userId: string): Promise<Student> {
    const [newStudent] = await altDb
      .insert(students)
      .values({ ...student, userId })
      .returning();
    return newStudent;
  }

  async updateStudent(id: string, student: Partial<InsertStudent>): Promise<Student> {
    const [updatedStudent] = await altDb
      .update(students)
      .set(student)
      .where(eq(students.id, id))
      .returning();
    return updatedStudent;
  }

  async deleteStudent(id: string): Promise<boolean> {
    const result = await altDb
      .delete(students)
      .where(eq(students.id, id))
      .returning();
    return result.length > 0;
  }

  async getTeachers(): Promise<any[]> {
    const result = await altDb
      .select()
      .from(teachers)
      .innerJoin(users, eq(teachers.userId, users.id))
      .orderBy(desc(teachers.joinDate));
    return result.map(row => ({ teachers: row.teachers, users: row.users }));
  }

  async getTeacher(id: string): Promise<any | undefined> {
    const [result] = await altDb
      .select()
      .from(teachers)
      .innerJoin(users, eq(teachers.userId, users.id))
      .where(eq(teachers.id, id));
    return result || undefined;
  }

  async createTeacher(teacher: InsertTeacher, userId: string): Promise<Teacher> {
    const [newTeacher] = await altDb
      .insert(teachers)
      .values({ ...teacher, userId })
      .returning();
    return newTeacher;
  }

  async updateTeacher(id: string, teacher: Partial<InsertTeacher>): Promise<Teacher> {
    const [updatedTeacher] = await altDb
      .update(teachers)
      .set(teacher)
      .where(eq(teachers.id, id))
      .returning();
    return updatedTeacher;
  }

  async deleteTeacher(id: string): Promise<boolean> {
    const result = await altDb
      .delete(teachers)
      .where(eq(teachers.id, id))
      .returning();
    return result.length > 0;
  }

  async getTeacherByUserId(userId: string): Promise<any | undefined> {
    const [result] = await altDb
      .select()
      .from(teachers)
      .where(eq(teachers.userId, userId));
    return result || undefined;
  }

  async getGuardians(): Promise<any[]> {
    const result = await altDb
      .select()
      .from(guardians)
      .innerJoin(users, eq(guardians.userId, users.id))
      .where(eq(guardians.isActive, true));
    return result.map(row => ({ guardians: row.guardians, users: row.users }));
  }

  async getGuardian(id: string): Promise<any | undefined> {
    const [result] = await altDb
      .select()
      .from(guardians)
      .innerJoin(users, eq(guardians.userId, users.id))
      .where(eq(guardians.id, id));
    return result || undefined;
  }

  async createGuardian(guardian: InsertGuardian, userId: string): Promise<Guardian> {
    const [newGuardian] = await altDb
      .insert(guardians)
      .values({ ...guardian, userId })
      .returning();
    return newGuardian;
  }

  async linkGuardianToStudent(guardianId: string, studentId: string, isPrimary: boolean = false): Promise<void> {
    await altDb
      .insert(studentGuardians)
      .values({ guardianId, studentId, isPrimary });
  }

  async updateGuardian(id: string, guardian: Partial<InsertGuardian>): Promise<Guardian> {
    const [updatedGuardian] = await altDb
      .update(guardians)
      .set(guardian)
      .where(eq(guardians.id, id))
      .returning();
    return updatedGuardian;
  }

  async getCourses(): Promise<Course[]> {
    return await altDb
      .select()
      .from(courses)
      .where(eq(courses.isActive, true))
      .orderBy(courses.name);
  }

  async getCourse(id: string): Promise<Course | undefined> {
    const [course] = await altDb.select().from(courses).where(eq(courses.id, id));
    return course || undefined;
  }

  async createCourse(course: InsertCourse): Promise<Course> {
    const [newCourse] = await altDb
      .insert(courses)
      .values(course)
      .returning();
    return newCourse;
  }

  async updateCourse(id: string, course: Partial<InsertCourse>): Promise<Course> {
    const [updatedCourse] = await altDb
      .update(courses)
      .set(course)
      .where(eq(courses.id, id))
      .returning();
    return updatedCourse;
  }

  async getAttendance(studentId?: string, courseId?: string): Promise<Attendance[]> {
    let query: any = altDb.select().from(attendance);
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
    const [newAttendance] = await altDb
      .insert(attendance)
      .values(attendanceData)
      .returning();
    return newAttendance;
  }

  async getFeePayments(studentId?: string): Promise<FeePayment[]> {
    let query: any = altDb.select().from(feePayments);
    if (studentId) {
      query = query.where(eq(feePayments.studentId, studentId));
    }
    return await query.orderBy(desc(feePayments.paymentDate));
  }

  async createFeePayment(payment: InsertFeePayment): Promise<FeePayment> {
    const [newPayment] = await altDb
      .insert(feePayments)
      .values(payment)
      .returning();
    return newPayment;
  }

  async getFeeStructures(): Promise<any[]> {
    const result = await altDb
      .select()
      .from(feeStructures)
      .where(eq(feeStructures.isActive, true))
      .orderBy(desc(feeStructures.dueDate));
    return result;
  }

  async createFeeStructure(feeStructure: any): Promise<any> {
    const [newFeeStructure] = await altDb
      .insert(feeStructures)
      .values(feeStructure)
      .returning();
    return newFeeStructure;
  }

  async getDashboardMetrics(): Promise<any> {
    const [studentCount] = await altDb
      .select({ count: count() })
      .from(students)
      .where(eq(students.isActive, true));
    
    const [teacherCount] = await altDb
      .select({ count: count() })
      .from(teachers)
      .where(eq(teachers.isActive, true));
    
    const [courseCount] = await altDb
      .select({ count: count() })
      .from(courses)
      .where(eq(courses.isActive, true));
    
    return {
      totalStudents: studentCount.count,
      totalTeachers: teacherCount.count,
      totalCourses: courseCount.count,
      totalGuardians: 0, // Add if needed
      totalAssessments: 0, // Add if needed
      pendingFees: 0, // Add if needed
    };
  }

  async getAssessments(): Promise<Assessment[]> {
    return await altDb
      .select()
      .from(assessments)
      .where(eq(assessments.isActive, true))
      .orderBy(desc(assessments.dateScheduled));
  }

  async getAssessment(id: string): Promise<Assessment | undefined> {
    const [assessment] = await altDb.select().from(assessments).where(eq(assessments.id, id));
    return assessment || undefined;
  }

  async createAssessment(assessment: InsertAssessment): Promise<Assessment> {
    const [newAssessment] = await altDb
      .insert(assessments)
      .values(assessment)
      .returning();
    return newAssessment;
  }

  async getAssessmentResults(assessmentId: string): Promise<AssessmentResult[]> {
    return await altDb
      .select()
      .from(assessmentResults)
      .where(eq(assessmentResults.assessmentId, assessmentId));
  }

  async createAssessmentResult(result: InsertAssessmentResult): Promise<AssessmentResult> {
    const [newResult] = await altDb
      .insert(assessmentResults)
      .values(result)
      .returning();
    return newResult;
  }

  // Non-Teaching Staff methods
  async getNonTeachingStaff(): Promise<any[]> {
    const staff = await altDb
      .select()
      .from(nonTeachingStaff)
      .leftJoin(users, eq(nonTeachingStaff.userId, users.id))
      .orderBy(desc(nonTeachingStaff.createdAt));
    
    return staff.map(row => ({
      ...row.non_teaching_staff,
      users: row.users
    }));
  }

  async createNonTeachingStaff(staff: InsertNonTeachingStaff, userId: string): Promise<NonTeachingStaff> {
    const [newStaff] = await altDb
      .insert(nonTeachingStaff)
      .values({ ...staff, userId })
      .returning();
    return newStaff;
  }

  async updateNonTeachingStaff(id: string, staff: Partial<InsertNonTeachingStaff>): Promise<NonTeachingStaff | undefined> {
    const [updatedStaff] = await altDb
      .update(nonTeachingStaff)
      .set(staff)
      .where(eq(nonTeachingStaff.id, id))
      .returning();
    return updatedStaff;
  }

  async deleteNonTeachingStaff(id: string): Promise<boolean> {
    const result = await altDb
      .delete(nonTeachingStaff)
      .where(eq(nonTeachingStaff.id, id));
    return (result.rowCount || 0) > 0;
  }

  // Timetable methods
  async getTimetables(): Promise<any[]> {
    const result = await altDb
      .select()
      .from(timetables)
      .leftJoin(teachers, eq(timetables.teacherId, teachers.id))
      .leftJoin(users, eq(teachers.userId, users.id))
      .where(eq(timetables.isActive, true))
      .orderBy(timetables.day, timetables.timeSlot);
    
    return result.map(row => ({
      timetables: row.timetables,
      teachers: row.teachers,
      users: row.users
    }));
  }

  async getTimetable(id: string): Promise<any | undefined> {
    const [result] = await altDb
      .select()
      .from(timetables)
      .leftJoin(teachers, eq(timetables.teacherId, teachers.id))
      .leftJoin(users, eq(teachers.userId, users.id))
      .where(eq(timetables.id, id));
    return result || undefined;
  }

  async getTimetablesByClass(category: string, grade: string, section: string): Promise<any[]> {
    const result = await altDb
      .select()
      .from(timetables)
      .leftJoin(teachers, eq(timetables.teacherId, teachers.id))
      .leftJoin(users, eq(teachers.userId, users.id))
      .where(and(
        eq(timetables.category, category as any),
        eq(timetables.grade, grade as any),
        eq(timetables.section, section as any),
        eq(timetables.isActive, true)
      ))
      .orderBy(timetables.day, timetables.timeSlot);
    
    return result.map(row => ({
      timetables: row.timetables,
      teachers: row.teachers,
      users: row.users
    }));
  }

  async createTimetable(timetable: InsertTimetable): Promise<Timetable> {
    const [newTimetable] = await altDb
      .insert(timetables)
      .values(timetable)
      .returning();
    return newTimetable;
  }

  async updateTimetable(id: string, timetable: Partial<InsertTimetable>): Promise<Timetable | undefined> {
    const [updatedTimetable] = await altDb
      .update(timetables)
      .set({ ...timetable, updatedAt: sql`now()` })
      .where(eq(timetables.id, id))
      .returning();
    return updatedTimetable;
  }

  async deleteTimetable(id: string): Promise<boolean> {
    const result = await altDb
      .update(timetables)
      .set({ isActive: false })
      .where(eq(timetables.id, id));
    return (result.rowCount || 0) > 0;
  }

  // School settings methods
  async getSchoolSettings(): Promise<SchoolSetting[]> {
    return await altDb
      .select()
      .from(schoolSettings)
      .where(eq(schoolSettings.isActive, true))
      .orderBy(schoolSettings.settingKey);
  }

  async getSchoolSetting(key: string): Promise<SchoolSetting | undefined> {
    const [setting] = await altDb
      .select()
      .from(schoolSettings)
      .where(and(eq(schoolSettings.settingKey, key), eq(schoolSettings.isActive, true)));
    return setting || undefined;
  }

  async createSchoolSetting(setting: InsertSchoolSetting): Promise<SchoolSetting> {
    const [newSetting] = await altDb
      .insert(schoolSettings)
      .values(setting)
      .returning();
    return newSetting;
  }

  async updateSchoolSetting(key: string, setting: Partial<InsertSchoolSetting>): Promise<SchoolSetting | undefined> {
    const [updatedSetting] = await altDb
      .update(schoolSettings)
      .set({ ...setting, updatedAt: sql`now()` })
      .where(eq(schoolSettings.settingKey, key))
      .returning();
    return updatedSetting;
  }

  async deleteSchoolSetting(key: string): Promise<boolean> {
    const result = await altDb
      .update(schoolSettings)
      .set({ isActive: false })
      .where(eq(schoolSettings.settingKey, key));
    return (result.rowCount || 0) > 0;
  }

  async getStudentAttendanceAnalytics(
    studentId: string, 
    startDate?: string, 
    endDate?: string, 
    session?: 'morning' | 'afternoon'
  ): Promise<any> {
    const student = await this.getStudent(studentId);
    if (!student) {
      throw new Error('Student not found');
    }

    let conditions = [eq(attendance.studentId, studentId)];

    if (startDate) {
      conditions.push(sql`${attendance.date} >= ${startDate}`);
    }
    if (endDate) {
      conditions.push(sql`${attendance.date} <= ${endDate}`);
    }
    if (session) {
      // Note: The attendance table doesn't have a session field, but we can infer from time
      // For now, we'll just ignore session filtering or add it later if needed
    }

    const attendanceRecords = await altDb
      .select()
      .from(attendance)
      .where(and(...conditions))
      .orderBy(desc(attendance.date));

    // Calculate analytics
    const totalDays = attendanceRecords.length;
    const presentDays = attendanceRecords.filter(record => record.status === 'present').length;
    const absentDays = attendanceRecords.filter(record => record.status === 'absent').length;
    const lateDays = attendanceRecords.filter(record => record.status === 'late').length;
    const excusedDays = attendanceRecords.filter(record => record.status === 'excused').length;

    const attendancePercentage = totalDays > 0 ? Math.round((presentDays / totalDays) * 100) : 0;

    // Group by month for trends
    const monthlyStats: Record<string, any> = {};
    attendanceRecords.forEach(record => {
      const monthKey = record.date.toISOString().slice(0, 7); // YYYY-MM format
      if (!monthlyStats[monthKey]) {
        monthlyStats[monthKey] = { total: 0, present: 0, absent: 0, late: 0, excused: 0 };
      }
      monthlyStats[monthKey].total++;
      if (record.status === 'present') monthlyStats[monthKey].present++;
      else if (record.status === 'absent') monthlyStats[monthKey].absent++;
      else if (record.status === 'late') monthlyStats[monthKey].late++;
      else if (record.status === 'excused') monthlyStats[monthKey].excused++;
    });

    return {
      student: {
        id: student.students.studentId,
        name: `${student.users.firstName} ${student.users.lastName}`,
        class: `${student.students.category} ${student.students.grade}-${student.students.section}`
      },
      summary: {
        totalDays,
        presentDays,
        absentDays,
        lateDays,
        excusedDays,
        attendancePercentage
      },
      monthlyTrends: Object.entries(monthlyStats).map(([month, stats]) => ({
        month,
        ...stats,
        percentage: stats.total > 0 ? Math.round((stats.present / stats.total) * 100) : 0
      })),
      recentRecords: attendanceRecords.slice(0, 10).map(record => ({
        date: record.date.toISOString().split('T')[0],
        status: record.status,
        remarks: record.remarks
      }))
    };
  }

  async getClassAttendanceAnalytics(
    category: string,
    grade: string, 
    section: string,
    startDate?: string,
    endDate?: string,
    session?: 'morning' | 'afternoon'
  ): Promise<any> {
    // Get all students in this class
    const classStudents = await altDb
      .select()
      .from(students)
      .innerJoin(users, eq(students.userId, users.id))
      .where(and(
        eq(students.category, category as any),
        eq(students.grade, grade as any),
        eq(students.section, section as any),
        eq(students.isActive, true)
      ));

    const studentIds = classStudents.map(s => s.students.id);

    let conditions: any[] = [sql`${attendance.studentId} IN ${studentIds}`];

    if (startDate) {
      conditions.push(sql`${attendance.date} >= ${startDate}`);
    }
    if (endDate) {
      conditions.push(sql`${attendance.date} <= ${endDate}`);
    }

    const attendanceRecords = await altDb
      .select()
      .from(attendance)
      .where(and(...conditions))
      .orderBy(desc(attendance.date));

    // Calculate class-level analytics
    const totalStudents = classStudents.length;
    const uniqueAttendanceDates = [...new Set(attendanceRecords.map(r => r.date.toISOString().split('T')[0]))];
    const totalPossibleAttendances = totalStudents * uniqueAttendanceDates.length;

    const presentCount = attendanceRecords.filter(r => r.status === 'present').length;
    const absentCount = attendanceRecords.filter(r => r.status === 'absent').length;
    const lateCount = attendanceRecords.filter(r => r.status === 'late').length;
    const excusedCount = attendanceRecords.filter(r => r.status === 'excused').length;

    const overallAttendanceRate = totalPossibleAttendances > 0 ? Math.round((presentCount / totalPossibleAttendances) * 100) : 0;

    // Student-wise summary
    const studentSummary = classStudents.map(student => {
      const studentRecords = attendanceRecords.filter(r => r.studentId === student.students.id);
      const present = studentRecords.filter(r => r.status === 'present').length;
      const total = studentRecords.length;
      const percentage = total > 0 ? Math.round((present / total) * 100) : 0;

      return {
        id: student.students.studentId,
        name: `${student.users.firstName} ${student.users.lastName}`,
        totalDays: total,
        presentDays: present,
        attendancePercentage: percentage
      };
    });

    return {
      class: `${category} ${grade}-${section}`,
      summary: {
        totalStudents,
        totalAttendanceDays: uniqueAttendanceDates.length,
        presentCount,
        absentCount,
        lateCount,
        excusedCount,
        overallAttendanceRate
      },
      studentSummary: studentSummary.sort((a, b) => b.attendancePercentage - a.attendancePercentage),
      dateRange: {
        start: startDate,
        end: endDate
      }
    };
  }

  async getAttendanceOverviewAnalytics(
    startDate?: string,
    endDate?: string,
    session?: 'morning' | 'afternoon'
  ): Promise<any> {
    let conditions: any[] = [];

    if (startDate) {
      conditions.push(sql`${attendance.date} >= ${startDate}`);
    }
    if (endDate) {
      conditions.push(sql`${attendance.date} <= ${endDate}`);
    }

    const attendanceRecords = await altDb
      .select()
      .from(attendance)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(attendance.date));

    // Get total active students
    const [totalStudentsResult] = await altDb
      .select({ count: count() })
      .from(students)
      .where(eq(students.isActive, true));

    const totalStudents = totalStudentsResult.count;
    const uniqueDates = [...new Set(attendanceRecords.map(r => r.date.toISOString().split('T')[0]))];
    const totalPossibleAttendances = totalStudents * uniqueDates.length;

    const presentCount = attendanceRecords.filter(r => r.status === 'present').length;
    const absentCount = attendanceRecords.filter(r => r.status === 'absent').length;
    const lateCount = attendanceRecords.filter(r => r.status === 'late').length;
    const excusedCount = attendanceRecords.filter(r => r.status === 'excused').length;

    // Category-wise breakdown
    const categoryStats: Record<string, any> = {};
    const categoryRecords = await altDb
      .select({
        category: students.category,
        status: attendance.status,
        count: count()
      })
      .from(attendance)
      .innerJoin(students, eq(attendance.studentId, students.id))
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .groupBy(students.category, attendance.status);

    categoryRecords.forEach(record => {
      const categoryKey = record.category || 'Unassigned';
      if (!categoryStats[categoryKey]) {
        categoryStats[categoryKey] = { present: 0, absent: 0, late: 0, excused: 0, total: 0 };
      }
      categoryStats[categoryKey][record.status] = record.count;
      categoryStats[categoryKey].total += record.count;
    });

    return {
      summary: {
        totalStudents,
        totalAttendanceDays: uniqueDates.length,
        totalPossibleAttendances,
        presentCount,
        absentCount,
        lateCount,
        excusedCount,
        overallAttendanceRate: totalPossibleAttendances > 0 ? Math.round((presentCount / totalPossibleAttendances) * 100) : 0
      },
      categoryBreakdown: Object.entries(categoryStats).map(([category, stats]) => ({
        category,
        ...stats,
        attendanceRate: stats.total > 0 ? Math.round((stats.present / stats.total) * 100) : 0
      })),
      dateRange: {
        start: startDate,
        end: endDate
      }
    };
  }

  async getDailyAttendanceReport(date: string, session?: 'morning' | 'afternoon'): Promise<any> {
    const targetDate = new Date(date);
    
    let conditions: any[] = [sql`${attendance.date} = ${targetDate.toISOString().split('T')[0]}`];
    if (session) {
      // Add session filtering logic if needed
    }

    const attendanceRecords = await altDb
      .select({
        attendance: attendance,
        student: students,
        user: users
      })
      .from(attendance)
      .innerJoin(students, eq(attendance.studentId, students.id))
      .innerJoin(users, eq(students.userId, users.id))
      .where(and(...conditions))
      .orderBy(students.category, students.grade, students.section, users.lastName);

    // Group by class
    const classGroups: Record<string, any[]> = {};
    attendanceRecords.forEach(record => {
      const classKey = `${record.student.category} ${record.student.grade}-${record.student.section}`;
      if (!classGroups[classKey]) {
        classGroups[classKey] = [];
      }
      classGroups[classKey].push({
        studentId: record.student.studentId,
        studentName: `${record.user.firstName} ${record.user.lastName}`,
        status: record.attendance.status,
        remarks: record.attendance.remarks
      });
    });

    return {
      date: targetDate.toISOString().split('T')[0],
      session: session || 'all',
      summary: {
        totalRecords: attendanceRecords.length,
        present: attendanceRecords.filter(r => r.attendance.status === 'present').length,
        absent: attendanceRecords.filter(r => r.attendance.status === 'absent').length,
        late: attendanceRecords.filter(r => r.attendance.status === 'late').length,
        excused: attendanceRecords.filter(r => r.attendance.status === 'excused').length
      },
      classWise: Object.entries(classGroups).map(([className, students]) => ({
        class: className,
        students: students.sort((a, b) => a.studentName.localeCompare(b.studentName)),
        summary: {
          total: students.length,
          present: students.filter(s => s.status === 'present').length,
          absent: students.filter(s => s.status === 'absent').length,
          late: students.filter(s => s.status === 'late').length,
          excused: students.filter(s => s.status === 'excused').length
        }
      }))
    };
  }

  async getMonthlyAttendanceReport(month: number, year: number, session?: 'morning' | 'afternoon'): Promise<any> {
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0); // Last day of the month

    let conditions: any[] = [
      sql`${attendance.date} >= ${startDate.toISOString().split('T')[0]}`,
      sql`${attendance.date} <= ${endDate.toISOString().split('T')[0]}`
    ];

    if (session) {
      // Add session filtering if needed
    }

    const attendanceRecords = await altDb
      .select()
      .from(attendance)
      .where(and(...conditions))
      .orderBy(attendance.date);

    // Group by date
    const dailyStats: Record<string, any> = {};
    attendanceRecords.forEach(record => {
      const dateKey = record.date.toISOString().split('T')[0];
      if (!dailyStats[dateKey]) {
        dailyStats[dateKey] = { present: 0, absent: 0, late: 0, excused: 0, total: 0 };
      }
      dailyStats[dateKey][record.status]++;
      dailyStats[dateKey].total++;
    });

    // Calculate monthly totals
    const monthlyTotal = Object.values(dailyStats).reduce((acc: any, day: any) => ({
      present: acc.present + day.present,
      absent: acc.absent + day.absent,
      late: acc.late + day.late,
      excused: acc.excused + day.excused,
      total: acc.total + day.total
    }), { present: 0, absent: 0, late: 0, excused: 0, total: 0 });

    return {
      month,
      year,
      session: session || 'all',
      dateRange: {
        start: startDate.toISOString().split('T')[0],
        end: endDate.toISOString().split('T')[0]
      },
      monthlySummary: {
        ...monthlyTotal,
        attendanceRate: monthlyTotal.total > 0 ? Math.round((monthlyTotal.present / monthlyTotal.total) * 100) : 0,
        workingDays: Object.keys(dailyStats).length
      },
      dailyBreakdown: Object.entries(dailyStats).map(([date, stats]) => ({
        date,
        ...stats,
        attendanceRate: stats.total > 0 ? Math.round((stats.present / stats.total) * 100) : 0
      })).sort((a, b) => a.date.localeCompare(b.date))
    };
  }

  // Get default time slots
  async getDefaultTimeSlots(): Promise<string[]> {
    const setting = await this.getSchoolSetting('school_time_slots');
    if (!setting) {
      // Return default time slots if not set
      return [
        "9:00-9:55",
        "9:55-10:50",
        "10:50-11:10(Break)",
        "11:10-12:05",
        "12:05-1:00",
        "1:00-1:40(Lunch)",
        "1:40-2:30",
        "2:30-3:20",
        "3:20-4:10"
      ];
    }
    try {
      return JSON.parse(setting.settingValue);
    } catch {
      return [
        "9:00-9:55",
        "9:55-10:50",
        "10:50-11:10(Break)",
        "11:10-12:05",
        "12:05-1:00",
        "1:00-1:40(Lunch)",
        "1:40-2:30",
        "2:30-3:20",
        "3:20-4:10"
      ];
    }
  }
}

export const altStorage = new AltDatabaseStorage();



