import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Layout from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Calendar, Users, TrendingUp, BarChart3, FileText, PieChart } from "lucide-react";
interface StudentData {
  students: {
    id: string;
    studentId: string;
    category: string;
    grade: string;
    section: string;
  };
  users: {
    id: string;
    firstName: string;
    lastName: string;
  };
}

interface DailyReport {
  date: string;
  session: string;
  summary: {
    totalRecords: number;
    present: number;
    absent: number;
    late: number;
    excused: number;
  };
  classWise: Array<{
    class: string;
    students: Array<{
      studentId: string;
      studentName: string;
      status: string;
      remarks?: string;
    }>;
    summary: {
      total: number;
      present: number;
      absent: number;
      late: number;
      excused: number;
    };
  }>;
}

interface MonthlyReport {
  month: number;
  year: number;
  session: string;
  dateRange: {
    start: string;
    end: string;
  };
  monthlySummary: {
    present: number;
    absent: number;
    late: number;
    excused: number;
    total: number;
    attendanceRate: number;
    workingDays: number;
  };
  dailyBreakdown: Array<{
    date: string;
    present: number;
    absent: number;
    late: number;
    excused: number;
    total: number;
    attendanceRate: number;
  }>;
}

interface StudentAnalytics {
  student: {
    id: string;
    name: string;
    class: string;
  };
  summary: {
    totalDays: number;
    presentDays: number;
    absentDays: number;
    lateDays: number;
    excusedDays: number;
    attendancePercentage: number;
  };
  monthlyTrends: Array<{
    month: string;
    total: number;
    present: number;
    absent: number;
    late: number;
    excused: number;
    percentage: number;
  }>;
  recentRecords: Array<{
    date: string;
    status: string;
    remarks?: string;
  }>;
}

interface ClassAnalytics {
  class: string;
  summary: {
    totalStudents: number;
    totalAttendanceDays: number;
    presentCount: number;
    absentCount: number;
    lateCount: number;
    excusedCount: number;
    overallAttendanceRate: number;
  };
  studentSummary: Array<{
    id: string;
    name: string;
    totalDays: number;
    presentDays: number;
    attendancePercentage: number;
  }>;
  dateRange: {
    start?: string;
    end?: string;
  };
}

interface OverviewAnalytics {
  summary: {
    totalStudents: number;
    totalAttendanceDays: number;
    totalPossibleAttendances: number;
    presentCount: number;
    absentCount: number;
    lateCount: number;
    excusedCount: number;
    overallAttendanceRate: number;
  };
  categoryBreakdown: Array<{
    category: string;
    present: number;
    absent: number;
    late: number;
    excused: number;
    total: number;
    attendanceRate: number;
  }>;
  dateRange: {
    start?: string;
    end?: string;
  };
}

export default function AttendanceReports() {
  const [activeTab, setActiveTab] = useState("overview");
  const [selectedStudent, setSelectedStudent] = useState("");
  const [selectedClass, setSelectedClass] = useState({ category: "", grade: "", section: "" });
  const [dateRange, setDateRange] = useState({ start: "", end: "" });
  const [reportDate, setReportDate] = useState("");
  const [reportMonth, setReportMonth] = useState({ month: "", year: "" });

  // Fetch students for dropdown
  const { data: students = [] } = useQuery<StudentData[]>({
    queryKey: ["/alt-api/students"],
  });

  // Student analytics
  const { data: studentAnalytics, isLoading: studentLoading } = useQuery<StudentAnalytics>({
    queryKey: ["/alt-api/attendance/analytics/student", selectedStudent, dateRange.start, dateRange.end],
    enabled: !!selectedStudent,
  });

  // Class analytics
  const { data: classAnalytics, isLoading: classLoading } = useQuery<ClassAnalytics>({
    queryKey: ["/alt-api/attendance/analytics/class", selectedClass.category, selectedClass.grade, selectedClass.section, dateRange.start, dateRange.end],
    enabled: !!selectedClass.category && !!selectedClass.grade && !!selectedClass.section,
  });

  // Overview analytics
  const { data: overviewAnalytics, isLoading: overviewLoading } = useQuery<OverviewAnalytics>({
    queryKey: ["/alt-api/attendance/analytics/overview", dateRange.start, dateRange.end],
    enabled: activeTab === "overview",
  });

  // Daily report
  const { data: dailyReport, isLoading: dailyLoading } = useQuery<DailyReport>({
    queryKey: ["/alt-api/attendance/reports/daily", reportDate],
    enabled: !!reportDate && activeTab === "daily",
  });

  // Monthly report
  const { data: monthlyReport, isLoading: monthlyLoading } = useQuery<MonthlyReport>({
    queryKey: ["/alt-api/attendance/reports/monthly", reportMonth.month, reportMonth.year],
    enabled: !!reportMonth.month && !!reportMonth.year && activeTab === "monthly",
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'present': return 'bg-green-100 text-green-800';
      case 'absent': return 'bg-red-100 text-red-800';
      case 'late': return 'bg-yellow-100 text-yellow-800';
      case 'excused': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Layout title="Attendance Reports" subtitle="Complete attendance analysis and insights">
      <div className="space-y-6">
        {/* Date Range Filter */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              Date Range Filter
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="start-date">Start Date</Label>
                <Input
                  id="start-date"
                  type="date"
                  value={dateRange.start}
                  onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
                />
              </div>
              <div>
                <Label htmlFor="end-date">End Date</Label>
                <Input
                  id="end-date"
                  type="date"
                  value={dateRange.end}
                  onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Report Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview" className="flex items-center gap-2">
              <PieChart className="w-4 h-4" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="student" className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              Student
            </TabsTrigger>
            <TabsTrigger value="class" className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4" />
              Class
            </TabsTrigger>
            <TabsTrigger value="daily" className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              Daily
            </TabsTrigger>
            <TabsTrigger value="monthly" className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              Monthly
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            {overviewLoading ? (
              <Card>
                <CardContent className="p-6 text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                  <p className="mt-2">Loading overview analytics...</p>
                </CardContent>
              </Card>
            ) : overviewAnalytics ? (
              <>
                {/* Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-muted-foreground">Total Students</p>
                          <p className="text-2xl font-bold">{overviewAnalytics?.summary?.totalStudents || 0}</p>
                        </div>
                        <Users className="w-8 h-8 text-blue-600" />
                      </div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-muted-foreground">Present</p>
                          <p className="text-2xl font-bold text-green-600">{overviewAnalytics?.summary?.presentCount || 0}</p>
                        </div>
                        <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
                          <div className="w-3 h-3 rounded-full bg-green-600"></div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-muted-foreground">Absent</p>
                          <p className="text-2xl font-bold text-red-600">{overviewAnalytics?.summary?.absentCount || 0}</p>
                        </div>
                        <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center">
                          <div className="w-3 h-3 rounded-full bg-red-600"></div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-muted-foreground">Attendance Rate</p>
                          <p className="text-2xl font-bold text-blue-600">{overviewAnalytics?.summary?.overallAttendanceRate || 0}%</p>
                        </div>
                        <TrendingUp className="w-8 h-8 text-blue-600" />
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Category Breakdown */}
                <Card>
                  <CardHeader>
                    <CardTitle>Category-wise Breakdown</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {overviewAnalytics?.categoryBreakdown?.map((category) => (
                        <div key={category.category} className="flex items-center justify-between p-4 border rounded-lg">
                          <div>
                            <h3 className="font-semibold">{category.category}</h3>
                            <div className="flex gap-4 text-sm text-muted-foreground mt-1">
                              <span>Present: {category.present}</span>
                              <span>Absent: {category.absent}</span>
                              <span>Late: {category.late}</span>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-2xl font-bold text-blue-600">{category.attendanceRate}%</div>
                            <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                              <div
                                className="bg-blue-600 h-2 rounded-full"
                                style={{ width: `${category.attendanceRate}%` }}
                              ></div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </>
            ) : (
              <Card>
                <CardContent className="p-6 text-center">
                  <p className="text-muted-foreground">Select a date range to view overview analytics</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Student Tab */}
          <TabsContent value="student" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Student Attendance Analysis</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="student-select">Select Student</Label>
                    <Select value={selectedStudent} onValueChange={setSelectedStudent}>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose a student" />
                      </SelectTrigger>
                      <SelectContent>
                        {students.map((student: any) => (
                          <SelectItem key={student.students.id} value={student.students.id}>
                            {student.users.firstName} {student.users.lastName} - {student.students.studentId}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {studentLoading ? (
              <Card>
                <CardContent className="p-6 text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                  <p className="mt-2">Loading student analytics...</p>
                </CardContent>
              </Card>
            ) : studentAnalytics ? (
              <>
                {/* Student Summary */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Card>
                    <CardContent className="p-4">
                      <h3 className="font-semibold mb-2">{studentAnalytics.student.name}</h3>
                      <p className="text-sm text-muted-foreground">{studentAnalytics.student.class}</p>
                      <p className="text-sm text-muted-foreground">ID: {studentAnalytics.student.id}</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4">
                      <div className="text-center">
                        <div className="text-3xl font-bold text-blue-600 mb-1">
                          {studentAnalytics.summary.attendancePercentage}%
                        </div>
                        <p className="text-sm text-muted-foreground">Overall Attendance</p>
                      </div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4">
                      <div className="grid grid-cols-2 gap-2 text-center">
                        <div>
                          <div className="text-lg font-semibold text-green-600">{studentAnalytics.summary.presentDays}</div>
                          <p className="text-xs text-muted-foreground">Present</p>
                        </div>
                        <div>
                          <div className="text-lg font-semibold text-red-600">{studentAnalytics.summary.absentDays}</div>
                          <p className="text-xs text-muted-foreground">Absent</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Recent Records */}
                <Card>
                  <CardHeader>
                    <CardTitle>Recent Attendance Records</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {studentAnalytics.recentRecords.map((record, index) => (
                        <div key={index} className="flex items-center justify-between p-2 border rounded">
                          <span className="font-medium">{record.date}</span>
                          <Badge className={getStatusColor(record.status)}>
                            {record.status}
                          </Badge>
                          {record.remarks && (
                            <span className="text-sm text-muted-foreground">{record.remarks}</span>
                          )}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </>
            ) : selectedStudent ? (
              <Card>
                <CardContent className="p-6 text-center">
                  <p className="text-muted-foreground">Select a student and date range to view analytics</p>
                </CardContent>
              </Card>
            ) : null}
          </TabsContent>

          {/* Class Tab */}
          <TabsContent value="class" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Class Attendance Analysis</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label>Category</Label>
                    <Select value={selectedClass.category} onValueChange={(value) => setSelectedClass(prev => ({ ...prev, category: value, grade: "", section: "" }))}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {Array.from(new Set(students.map((s: any) => s.students.category))).map(category => (
                          <SelectItem key={category} value={category}>{category}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Grade</Label>
                    <Select
                      value={selectedClass.grade}
                      onValueChange={(value) => setSelectedClass(prev => ({ ...prev, grade: value, section: "" }))}
                      disabled={!selectedClass.category}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select grade" />
                      </SelectTrigger>
                      <SelectContent>
                        {Array.from(new Set(students.filter((s: any) => s.students.category === selectedClass.category).map((s: any) => s.students.grade))).map(grade => (
                          <SelectItem key={grade} value={grade}>Grade {grade}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Section</Label>
                    <Select
                      value={selectedClass.section}
                      onValueChange={(value) => setSelectedClass(prev => ({ ...prev, section: value }))}
                      disabled={!selectedClass.grade}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select section" />
                      </SelectTrigger>
                      <SelectContent>
                        {Array.from(new Set(students.filter((s: any) => s.students.category === selectedClass.category && s.students.grade === selectedClass.grade).map((s: any) => s.students.section))).map(section => (
                          <SelectItem key={section} value={section}>Section {section}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {classLoading ? (
              <Card>
                <CardContent className="p-6 text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                  <p className="mt-2">Loading class analytics...</p>
                </CardContent>
              </Card>
            ) : classAnalytics ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Card>
                    <CardContent className="p-4">
                      <h3 className="font-semibold mb-2">{classAnalytics.class}</h3>
                      <p className="text-sm text-muted-foreground">{classAnalytics.summary.totalStudents} Students</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4">
                      <div className="text-center">
                        <div className="text-3xl font-bold text-blue-600 mb-1">
                          {classAnalytics.summary.overallAttendanceRate}%
                        </div>
                        <p className="text-sm text-muted-foreground">Class Attendance Rate</p>
                      </div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4">
                      <div className="text-center">
                        <div className="text-lg font-semibold">{classAnalytics.summary.totalAttendanceDays}</div>
                        <p className="text-xs text-muted-foreground">Attendance Days</p>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                <Card>
                  <CardHeader>
                    <CardTitle>Student Performance Ranking</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {classAnalytics.studentSummary.slice(0, 10).map((student, index) => (
                        <div key={student.id} className="flex items-center justify-between p-3 border rounded">
                          <div className="flex items-center gap-3">
                            <span className="text-sm font-medium text-muted-foreground">#{index + 1}</span>
                            <div>
                              <p className="font-medium">{student.name}</p>
                              <p className="text-sm text-muted-foreground">ID: {student.id}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-lg font-semibold">{student.attendancePercentage}%</div>
                            <p className="text-xs text-muted-foreground">{student.presentDays}/{student.totalDays} days</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </>
            ) : null}
          </TabsContent>

          {/* Daily Tab */}
          <TabsContent value="daily" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Daily Attendance Report</CardTitle>
              </CardHeader>
              <CardContent>
                <div>
                  <Label htmlFor="report-date">Select Date</Label>
                  <Input
                    id="report-date"
                    type="date"
                    value={reportDate}
                    onChange={(e) => setReportDate(e.target.value)}
                  />
                </div>
              </CardContent>
            </Card>

            {dailyLoading ? (
              <Card>
                <CardContent className="p-6 text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                  <p className="mt-2">Loading daily report...</p>
                </CardContent>
              </Card>
            ) : dailyReport ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <Card>
                    <CardContent className="p-4 text-center">
                      <div className="text-2xl font-bold text-green-600">{dailyReport?.summary?.present || 0}</div>
                      <p className="text-sm text-muted-foreground">Present</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4 text-center">
                      <div className="text-2xl font-bold text-red-600">{dailyReport?.summary?.absent || 0}</div>
                      <p className="text-sm text-muted-foreground">Absent</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4 text-center">
                      <div className="text-2xl font-bold text-yellow-600">{dailyReport?.summary?.late || 0}</div>
                      <p className="text-sm text-muted-foreground">Late</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4 text-center">
                      <div className="text-2xl font-bold text-blue-600">{dailyReport?.summary?.totalRecords || 0}</div>
                      <p className="text-sm text-muted-foreground">Total Records</p>
                    </CardContent>
                  </Card>
                </div>

                <Card>
                  <CardHeader>
                    <CardTitle>Class-wise Summary</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {dailyReport?.classWise?.map((classData: any) => (
                        <div key={classData.class} className="p-4 border rounded-lg">
                          <h3 className="font-semibold mb-2">{classData.class}</h3>
                          <div className="grid grid-cols-4 gap-4 text-center mb-4">
                            <div>
                              <div className="text-lg font-semibold text-green-600">{classData.summary.present}</div>
                              <p className="text-xs text-muted-foreground">Present</p>
                            </div>
                            <div>
                              <div className="text-lg font-semibold text-red-600">{classData.summary.absent}</div>
                              <p className="text-xs text-muted-foreground">Absent</p>
                            </div>
                            <div>
                              <div className="text-lg font-semibold text-yellow-600">{classData.summary.late}</div>
                              <p className="text-xs text-muted-foreground">Late</p>
                            </div>
                            <div>
                              <div className="text-lg font-semibold">{classData.summary.total}</div>
                              <p className="text-xs text-muted-foreground">Total</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </>
            ) : null}
          </TabsContent>

          {/* Monthly Tab */}
          <TabsContent value="monthly" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Monthly Attendance Report</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="report-month">Month</Label>
                    <Select value={reportMonth.month} onValueChange={(value) => setReportMonth(prev => ({ ...prev, month: value }))}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select month" />
                      </SelectTrigger>
                      <SelectContent>
                        {Array.from({ length: 12 }, (_, i) => (
                          <SelectItem key={i + 1} value={(i + 1).toString()}>
                            {new Date(0, i).toLocaleString('default', { month: 'long' })}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="report-year">Year</Label>
                    <Select value={reportMonth.year} onValueChange={(value) => setReportMonth(prev => ({ ...prev, year: value }))}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select year" />
                      </SelectTrigger>
                      <SelectContent>
                        {Array.from({ length: 5 }, (_, i) => {
                          const year = new Date().getFullYear() - i;
                          return (
                            <SelectItem key={year} value={year.toString()}>
                              {year}
                            </SelectItem>
                          );
                        })}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {monthlyLoading ? (
              <Card>
                <CardContent className="p-6 text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                  <p className="mt-2">Loading monthly report...</p>
                </CardContent>
              </Card>
            ) : monthlyReport ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <Card>
                    <CardContent className="p-4 text-center">
                      <div className="text-3xl font-bold text-blue-600 mb-1">
                        {monthlyReport?.monthlySummary?.attendanceRate || 0}%
                      </div>
                      <p className="text-sm text-muted-foreground">Monthly Attendance Rate</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4 text-center">
                      <div className="text-2xl font-bold">{monthlyReport?.monthlySummary?.workingDays || 0}</div>
                      <p className="text-sm text-muted-foreground">Working Days</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4 text-center">
                      <div className="text-2xl font-bold text-green-600">{monthlyReport?.monthlySummary?.present || 0}</div>
                      <p className="text-sm text-muted-foreground">Total Present</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4 text-center">
                      <div className="text-2xl font-bold text-red-600">{monthlyReport?.monthlySummary?.absent || 0}</div>
                      <p className="text-sm text-muted-foreground">Total Absent</p>
                    </CardContent>
                  </Card>
                </div>

                <Card>
                  <CardHeader>
                    <CardTitle>Daily Breakdown</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {monthlyReport?.dailyBreakdown?.map((day: any) => (
                        <div key={day.date} className="flex items-center justify-between p-3 border rounded">
                          <div>
                            <span className="font-medium">{new Date(day.date).toLocaleDateString()}</span>
                            <span className="text-sm text-muted-foreground ml-2">
                              ({day.present}/{day.total} present)
                            </span>
                          </div>
                          <div className="flex items-center gap-4">
                            <div className="text-right">
                              <div className="text-sm font-semibold text-blue-600">{day.attendanceRate}%</div>
                            </div>
                            <div className="w-20 bg-gray-200 rounded-full h-2">
                              <div
                                className="bg-blue-600 h-2 rounded-full"
                                style={{ width: `${day.attendanceRate}%` }}
                              ></div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </>
            ) : null}
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
