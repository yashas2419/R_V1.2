"use client"
import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { useAuth } from "@/hooks/use-auth"
import { Sidebar } from "@/components/layout/sidebar"
import { Header } from "@/components/layout/header"
import { useEffect } from "react"
import { useLocation } from "wouter"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Skeleton } from "@/components/ui/skeleton"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { cn } from "@/lib/utils"
import {
  Users,
  Presentation,
  ClipboardCheck,
  UserPlus,
  FileText,
  BarChart3,
  Calendar,
  TrendingUp,
  ArrowUp,
  Eye,
  Edit,
  Mail,
  Phone,
  User,
  GraduationCap,
  BookOpen,
  X,
  Clock,
  CheckSquare,
  DollarSign,
  AlertTriangle,
  Target,
  Activity,
  PieChart,
  Zap,
  Bell,
  Settings,
  Download,
  Upload,
  Filter,
  Search,
  RefreshCw,
  TrendingDown,
  Award,
  Building,
  MapPin,
  Wifi,
  WifiOff,
  CheckCircle,
  XCircle,
  AlertCircle,
  Info,
  Star,
  ThumbsUp,
  MessageSquare,
} from "lucide-react"
import { SchoolHierarchy } from "@/components/school-hierarchy"
import { useSchoolHierarchy } from "@/hooks/use-school-hierarchy"

interface DashboardMetrics {
  totalStudents: number
  totalTeachers: number
  attendanceRate: number
  totalRevenue?: number
  pendingFees?: number
  activeClasses?: number
  averageGrade?: number
}

interface FinancialData {
  totalCollected: number
  pendingAmount: number
  overdueAmount: number
  thisMonthCollection: number
  collectionRate: number
}

interface PerformanceData {
  averageAttendance: number
  topPerformingClass: string
  improvementNeeded: number
  upcomingExams: number
}

interface AlertData {
  type: 'warning' | 'error' | 'info' | 'success'
  title: string
  message: string
  timestamp: string
  priority: 'high' | 'medium' | 'low'
}

export default function Dashboard() {
  const { user } = useAuth()
  const [location, setLocation] = useLocation()
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false)
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false)

  // Student profile dialog state
  const [isStudentProfileOpen, setIsStudentProfileOpen] = useState(false)
  // Teacher Details Dialog state
  const [selectedTeacher, setSelectedTeacher] = useState<any>(null)
  const [isTeacherDialogOpen, setIsTeacherDialogOpen] = useState(false)
  // Class Details Dialog state
  const [isClassDialogOpen, setIsClassDialogOpen] = useState(false)
  const [selectedClass, setSelectedClass] = useState<any>(null)
  const [selectedSection, setSelectedSection] = useState<string>('A')
  // Staff Details Dialog state
  const [isStaffDialogOpen, setIsStaffDialogOpen] = useState(false)
  const [selectedStaff, setSelectedStaff] = useState<any>(null)

  // Redirect teachers and students to their dedicated dashboards
  useEffect(() => {
    if (user?.role === 'teacher' && location === '/') {
      setLocation('/teacher')
    }
    if (user?.role === 'student' && location === '/') {
      setLocation('/student')
    }
  }, [user, location, setLocation])

  const getWelcomeMessage = () => {
    const hour = new Date().getHours()
    let greeting = "Good morning"
    if (hour >= 12) greeting = "Good afternoon"
    if (hour >= 18) greeting = "Good evening"
    
    return `${greeting}, ${user?.firstName || 'User'}!`
  }

  const handleProfileClick = () => {
    if (user?.role === 'student') {
      setIsStudentProfileOpen(true)
    }
  }

  const handleTeacherClick = (teacher: any) => {
    setSelectedTeacher(teacher)
    setIsTeacherDialogOpen(true)
  }

  const handleClassClick = (classData: any) => {
    setSelectedClass(classData)
    setSelectedSection('A') // Default to section A
    setIsClassDialogOpen(true)
  }

  const handleStaffClick = (staff: any) => {
    setSelectedStaff(staff)
    setIsStaffDialogOpen(true)
  }

  // Student-specific dashboard data
  const { data: studentProfile } = useQuery({
    queryKey: ["/alt-api/students"],
    enabled: !!user && user?.role === 'student',
    select: (students: any[]) => {
      return students.find((student: any) => student.users.id === user?.id);
    }
  });

  // Admin/Teacher dashboard data
  const { data: metrics, isLoading: metricsLoading } = useQuery<DashboardMetrics>({
    queryKey: ["/api/dashboard/metrics"],
    enabled: !!user && (user.role === "admin" || user.role === "teacher"),
  })

  const { data: students, isLoading: studentsLoading } = useQuery({
    queryKey: ["/api/students"],
    enabled: !!user && (user.role === "admin" || user.role === "teacher"),
  })

  // Additional data queries for enhanced dashboard
  const { data: teachers } = useQuery({
    queryKey: ["/alt-api/teachers"],
    enabled: !!user && user.role === "admin",
  })

  const { data: courses } = useQuery({
    queryKey: ["/api/courses"],
    enabled: !!user && user.role === "admin",
  })

  const { data: feePayments } = useQuery({
    queryKey: ["/api/fees"],
    enabled: !!user && user.role === "admin",
  })

  const { data: assessments } = useQuery({
    queryKey: ["/api/assessments"],
    enabled: !!user && user.role === "admin",
  })

  // Mock data for demonstration (replace with real API calls)
  const financialData: FinancialData = {
    totalCollected: 2450000,
    pendingAmount: 180000,
    overdueAmount: 45000,
    thisMonthCollection: 320000,
    collectionRate: 92.3
  }

  const performanceData: PerformanceData = {
    averageAttendance: 94.2,
    topPerformingClass: "10-A",
    improvementNeeded: 3,
    upcomingExams: 8
  }

  const alerts: AlertData[] = [
    {
      type: 'warning',
      title: 'Low Attendance Alert',
      message: 'Class 8-B has attendance below 85% this week',
      timestamp: '2 hours ago',
      priority: 'high'
    },
    {
      type: 'info',
      title: 'Fee Collection Update',
      message: '15 new fee payments received today',
      timestamp: '4 hours ago',
      priority: 'medium'
    },
    {
      type: 'success',
      title: 'New Teacher Onboarded',
      message: 'Ms. Sarah Johnson joined as Mathematics teacher',
      timestamp: '1 day ago',
      priority: 'low'
    }
  ]

  // Calculate derived metrics
  const totalStudentsCount = Array.isArray(students) ? students.length : 0
  const totalTeachersCount = Array.isArray(teachers) ? teachers.length : 0
  const activeClassesCount = Array.isArray(students) 
    ? new Set(students.map((s: any) => `${s.students?.grade}-${s.students?.section}`)).size 
    : 0

  // If user is student, render student dashboard
  if (user?.role === 'student') {
    // Get today's day of the week
    const today = new Date().toLocaleString('en-US', { weekday: 'long' }).toLowerCase();

    // Mock data for now - in a real app, these would come from APIs
    const enrolledCourses = 8;
    const currentGPA = 3.8;
    const upcomingTests = 3;
    const assignmentsDue = 5;

    const weeklySchedule = [
      {
        day: "Monday",
        classes: [
          { subject: "Mathematics", time: "9:00 AM - 10:00 AM", room: "Room 201", teacher: "Mr. Johnson" },
          { subject: "Physics", time: "10:15 AM - 11:15 AM", room: "Room 105", teacher: "Dr. Smith" },
          { subject: "English Literature", time: "1:00 PM - 2:00 PM", room: "Room 301", teacher: "Ms. Davis" },
        ]
      },
      {
        day: "Tuesday",
        classes: [
          { subject: "Chemistry", time: "9:00 AM - 10:00 AM", room: "Lab 201", teacher: "Dr. Wilson" },
          { subject: "Mathematics", time: "10:15 AM - 11:15 AM", room: "Room 201", teacher: "Mr. Johnson" },
          { subject: "History", time: "1:00 PM - 2:00 PM", room: "Room 401", teacher: "Mrs. Brown" },
        ]
      },
      {
        day: "Wednesday",
        classes: [
          { subject: "Physics", time: "9:00 AM - 10:00 AM", room: "Room 105", teacher: "Dr. Smith" },
          { subject: "English Literature", time: "10:15 AM - 11:15 AM", room: "Room 301", teacher: "Ms. Davis" },
          { subject: "Physical Education", time: "1:00 PM - 2:00 PM", room: "Gym", teacher: "Coach Lee" },
        ]
      },
      {
        day: "Thursday",
        classes: [
          { subject: "Mathematics", time: "9:00 AM - 10:00 AM", room: "Room 201", teacher: "Mr. Johnson" },
          { subject: "Chemistry", time: "10:15 AM - 11:15 AM", room: "Lab 201", teacher: "Dr. Wilson" },
          { subject: "Geography", time: "1:00 PM - 2:00 PM", room: "Room 501", teacher: "Mr. Green" },
        ]
      },
      {
        day: "Friday",
        classes: [
          { subject: "Physics", time: "9:00 AM - 10:00 AM", room: "Room 105", teacher: "Dr. Smith" },
          { subject: "English Literature", time: "10:15 AM - 11:15 AM", room: "Room 301", teacher: "Ms. Davis" },
          { subject: "Computer Science", time: "1:00 PM - 2:00 PM", room: "Lab 101", teacher: "Ms. Tech" },
        ]
      },
      {
        day: "Saturday",
        classes: [
          { subject: "Advanced Mathematics", time: "9:00 AM - 10:30 AM", room: "Room 201", teacher: "Mr. Johnson" },
          { subject: "Chemistry Practical", time: "11:00 AM - 12:30 PM", room: "Lab 201", teacher: "Dr. Wilson" },
        ]
      }
    ];

    const recentGrades = [
      { subject: "Mathematics", assignment: "Chapter 5 Quiz", grade: "A-", date: "2 days ago" },
      { subject: "Physics", assignment: "Lab Report 3", grade: "B+", date: "1 week ago" },
      { subject: "English", assignment: "Essay: Modern Literature", grade: "A", date: "1 week ago" },
    ];

    const upcomingAssignments = [
      {
        subject: "Physics",
        title: "Lab Report 4",
        description: "Electromagnetic Induction Experiment",
        dueDate: "Due Tomorrow",
        time: "11:59 PM",
        priority: "high"
      },
      {
        subject: "Mathematics",
        title: "Problem Set 7",
        description: "Integration and Differentiation",
        dueDate: "Due Friday",
        time: "5:00 PM",
        priority: "medium"
      },
      {
        subject: "English",
        title: "Research Paper",
        description: "Modern American Literature Analysis",
        dueDate: "Due Next Week",
        time: "Monday 11:59 PM",
        priority: "low"
      },
    ];

    return (
      <div className="flex min-h-screen">
        {/* Mobile sidebar overlay */}
        {isMobileSidebarOpen && (
          <div
            className="fixed inset-0 bg-black/50 z-40 lg:hidden"
            onClick={() => setIsMobileSidebarOpen(false)}
          />
        )}

        {/* Sidebar */}
        <div
          className={cn(
            "fixed inset-y-0 left-0 z-50 lg:relative lg:translate-x-0 transition-transform duration-300",
            isMobileSidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
          )}
        >
          <Sidebar isCollapsed={isSidebarCollapsed} onToggle={() => setIsSidebarCollapsed(!isSidebarCollapsed)} onMobileNavigate={() => setIsMobileSidebarOpen(false)} />
        </div>

        {/* Main content */}
        <div className="flex-1 flex flex-col">
          <Header
            title="Student Dashboard"
            subtitle={getWelcomeMessage()}
            onMobileMenuToggle={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
            onProfileClick={handleProfileClick}
          />

          <main className="flex-1 overflow-y-auto p-6 space-y-6">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold">Student Dashboard</h1>
              <p className="text-muted-foreground">
                Track your academic progress and stay up to date with assignments.
              </p>
            </div>

            {/* Quick Stats Cards */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              <Card className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Enrolled Courses</p>
                      <p className="text-2xl font-bold text-card-foreground">{enrolledCourses}</p>
                      <p className="text-xs text-chart-2 mt-1">This semester</p>
                    </div>
                    <div className="w-12 h-12 bg-chart-1/10 rounded-lg flex items-center justify-center">
                      <BookOpen className="w-6 h-6 text-chart-1" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Overall GPA</p>
                      <p className="text-2xl font-bold text-card-foreground">{currentGPA}</p>
                      <p className="text-xs text-chart-2 mt-1 flex items-center">
                        <ArrowUp className="w-3 h-3 mr-1" />
                        +0.2 from last term
                      </p>
                    </div>
                    <div className="w-12 h-12 bg-chart-2/10 rounded-lg flex items-center justify-center">
                      <GraduationCap className="w-6 h-6 text-chart-2" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Upcoming Tests</p>
                      <p className="text-2xl font-bold text-card-foreground">{upcomingTests}</p>
                      <p className="text-xs text-chart-4 mt-1">Next 2 weeks</p>
                    </div>
                    <div className="w-12 h-12 bg-chart-4/10 rounded-lg flex items-center justify-center">
                      <Clock className="w-6 h-6 text-chart-4" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Assignments Due</p>
                      <p className="text-2xl font-bold text-card-foreground">{assignmentsDue}</p>
                      <p className="text-xs text-chart-2 mt-1">This week</p>
                    </div>
                    <div className="w-12 h-12 bg-chart-3/10 rounded-lg flex items-center justify-center">
                      <CheckSquare className="w-6 h-6 text-chart-3" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Main Content Grid */}
            <div className="grid gap-6 lg:grid-cols-3">
              {/* Attendance Overview - Full width */}
              <div className="lg:col-span-3">
                <Card className="hover:shadow-md transition-shadow">
                  <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle className="flex items-center space-x-2">
                      <ClipboardCheck className="h-5 w-5" />
                      <span>Attendance Overview</span>
                    </CardTitle>
                  </CardHeader>
                  <CardDescription className="ml-7">
                    Your attendance record for this month
                  </CardDescription>
                  <CardContent>
                    <div className="grid gap-6 md:grid-cols-3">
                      <div className="flex items-center justify-between p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
                        <div>
                          <div className="text-sm font-medium text-green-800 dark:text-green-400">Present</div>
                          <div className="text-2xl font-bold text-green-900 dark:text-green-300">24</div>
                          <div className="text-xs text-green-600 dark:text-green-500">days this month</div>
                        </div>
                        <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center">
                          <CheckSquare className="w-6 h-6 text-green-600 dark:text-green-400" />
                        </div>
                      </div>

                      <div className="flex items-center justify-between p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
                        <div>
                          <div className="text-sm font-medium text-yellow-800 dark:text-yellow-400">Absent</div>
                          <div className="text-2xl font-bold text-yellow-900 dark:text-yellow-300">2</div>
                          <div className="text-xs text-yellow-600 dark:text-yellow-500">days this month</div>
                        </div>
                        <div className="w-12 h-12 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg flex items-center justify-center">
                          <X className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
                        </div>
                      </div>

                      <div className="flex items-center justify-between p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                        <div>
                          <div className="text-sm font-medium text-blue-800 dark:text-blue-400">Attendance Rate</div>
                          <div className="text-2xl font-bold text-blue-900 dark:text-blue-300">92.3%</div>
                          <div className="text-xs text-blue-600 dark:text-blue-500">this month</div>
                        </div>
                        <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                          <TrendingUp className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Weekly Timetable - Takes up 2 columns on large screens */}
              <div className="lg:col-span-2">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle className="flex items-center space-x-2">
                      <Calendar className="h-5 w-5" />
                      <span>Weekly Timetable</span>
                    </CardTitle>
                  </CardHeader>
                  <CardDescription className="ml-7">
                    Your complete weekly schedule
                  </CardDescription>
                  <CardContent>
                    <Tabs defaultValue={today} className="w-full">
                      <TabsList className="grid w-full grid-cols-6 mb-4">
                        {weeklySchedule.map((daySchedule) => {
                          const dayLower = daySchedule.day.toLowerCase();
                          return (
                            <TabsTrigger
                              key={daySchedule.day}
                              value={daySchedule.day.toLowerCase()}
                              className="text-xs relative data-[state=active]:bg-chart-1 data-[state=active]:text-white data-[state=active]:shadow-md data-[state=active]:font-semibold"
                            >
                              {daySchedule.day.slice(0, 3)}
                              {dayLower === today && (
                                <div className="absolute -top-1 -right-1 w-2 h-2 bg-chart-2 rounded-full border border-white"></div>
                              )}
                            </TabsTrigger>
                          );
                        })}
                      </TabsList>

                      {weeklySchedule.map((daySchedule) => (
                        <TabsContent key={daySchedule.day} value={daySchedule.day.toLowerCase()} className="mt-0">
                          <div className="space-y-3">
                            {daySchedule.classes.map((class_, classIndex) => (
                              <div key={classIndex} className="flex items-center justify-between p-4 bg-muted/50 rounded-lg border border-border/50">
                                <div className="space-y-1">
                                  <div className="font-semibold text-lg">{class_.subject}</div>
                                  <div className="text-sm text-muted-foreground">{class_.teacher} • {class_.room}</div>
                                </div>
                                <div className="text-right">
                                  <div className="text-sm font-medium text-muted-foreground">{class_.time}</div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </TabsContent>
                      ))}
                    </Tabs>
                  </CardContent>
                </Card>
              </div>

              {/* Recent Grades - Takes up 1 column */}
              <div>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle className="flex items-center space-x-2">
                      <TrendingUp className="h-5 w-5" />
                      <span>Recent Grades</span>
                    </CardTitle>
                  </CardHeader>
                  <CardDescription className="ml-7">
                    Your latest assignment and test results
                  </CardDescription>
                  <CardContent className="space-y-3">
                    {recentGrades.map((grade, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                        <div className="space-y-1">
                          <div className="font-medium">{grade.subject}</div>
                          <div className="text-sm text-muted-foreground">{grade.assignment}</div>
                        </div>
                        <div className="text-right">
                          <div className="text-lg font-semibold">{grade.grade}</div>
                          <div className="text-xs text-muted-foreground">{grade.date}</div>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* Upcoming Assignments - Full width */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center space-x-2">
                  <CheckSquare className="h-5 w-5" />
                  <span>Upcoming Assignments</span>
                </CardTitle>
              </CardHeader>
              <CardDescription className="ml-7">
                Don't forget these deadlines
              </CardDescription>
              <CardContent className="space-y-3">
                {upcomingAssignments.map((assignment, index) => {
                  return (
                    <div key={index} className={`flex items-center justify-between p-3 bg-muted/50 rounded-lg border-l-4 ${assignment.priority === 'high' ? 'border-red-400' : assignment.priority === 'medium' ? 'border-yellow-400' : 'border-blue-400'}`}>
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-1">
                          <span className="font-medium">{assignment.subject}</span>
                          <span className="text-sm text-muted-foreground">•</span>
                          <span className="font-medium">{assignment.title}</span>
                        </div>
                        <div className="text-sm text-muted-foreground mb-1">{assignment.description}</div>
                        <div className={`text-sm font-medium ${assignment.priority === 'high' ? 'text-red-600 dark:text-red-400' : assignment.priority === 'medium' ? 'text-yellow-600 dark:text-yellow-400' : 'text-blue-600 dark:text-blue-400'}`}>
                          {assignment.dueDate}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-xs text-muted-foreground">{assignment.time}</div>
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </main>
        </div>

        {/* Student Profile Dialog */}
        <Dialog open={isStudentProfileOpen} onOpenChange={setIsStudentProfileOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                Student Profile: {studentProfile?.users.firstName} {studentProfile?.users.lastName}
              </DialogTitle>
            </DialogHeader>
            {studentProfile && (
              <div className="space-y-6 pr-1">
                {/* Header Section with Avatar */}
                <div className="flex items-center justify-between">
                  <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
                    {/* Avatar Section */}
                    <div className="relative">
                      <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white text-2xl font-bold shadow-lg">
                        {studentProfile.users.firstName.charAt(0)}{studentProfile.users.lastName.charAt(0)}
                      </div>
                      <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-500 rounded-full border-2 border-white"></div>
                    </div>

                    {/* Student Info */}
                    <div className="flex-1 space-y-2">
                      <div>
                        <h4 className="text-2xl font-bold text-gray-900 dark:text-white">
                          {studentProfile.users.firstName} {studentProfile.users.lastName}
                        </h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400 font-mono">
                          Student ID: {studentProfile.students.studentId}
                        </p>
                      </div>

                      {/* Student Details */}
                      <div className="flex flex-wrap gap-2">
                        <Badge variant="outline" className="bg-white/50 dark:bg-gray-800/50">
                          Grade {studentProfile.students.grade}-{studentProfile.students.section}
                        </Badge>
                        <Badge variant="outline" className="bg-white/50 dark:bg-gray-800/50">
                          {studentProfile.students.category}
                        </Badge>
                        <Badge variant="default" className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300">
                          Active Student
                        </Badge>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Main Content Cards */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Academic Information Card */}
                  <Card className="hover:shadow-md transition-shadow">
                    <CardHeader className="pb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                          <GraduationCap className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                        </div>
                        <div>
                          <CardTitle className="text-lg">Academic Information</CardTitle>
                          <CardDescription>Current enrollment details</CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                          <div className="text-xs text-blue-600 dark:text-blue-400 uppercase tracking-wide font-medium">Grade</div>
                          <div className="font-semibold text-gray-900 dark:text-white">
                            Grade {studentProfile.students.grade}-{studentProfile.students.section}
                          </div>
                        </div>

                        <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                          <div className="text-xs text-green-600 dark:text-green-400 uppercase tracking-wide font-medium">Category</div>
                          <div className="font-semibold text-gray-900 dark:text-white">
                            {studentProfile.students.category}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Personal Information Card */}
                  <Card className="hover:shadow-md transition-shadow">
                    <CardHeader className="pb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center">
                          <User className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                        </div>
                        <div>
                          <CardTitle className="text-lg">Personal Information</CardTitle>
                          <CardDescription>Basic personal details</CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                        <div className="w-8 h-8 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
                          <User className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                        </div>
                        <div className="flex-1">
                          <div className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">Full Name</div>
                          <div className="font-medium text-gray-900 dark:text-white">
                            {studentProfile.users.firstName} {studentProfile.users.lastName}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                        <div className="w-8 h-8 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
                          <Mail className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                        </div>
                        <div className="flex-1">
                          <div className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">Email</div>
                          <div className="font-medium text-gray-900 dark:text-white">{studentProfile.users.email}</div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                  <Button
                    variant="outline"
                    className="flex items-center gap-2 sm:ml-auto"
                    onClick={() => setIsStudentProfileOpen(false)}
                  >
                    <X className="w-4 h-4" />
                    Close
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    )
  }

  // Admin/Teacher dashboard (renders for admin and teacher roles)
  const quickActions = [
    {
      title: "Add Student",
      icon: UserPlus,
      color: "bg-chart-1/10 text-chart-1 hover:bg-chart-1/20",
      action: "add-student",
      roles: ["admin"],
    },
    {
      title: "Manage Staff",
      icon: Users,
      color: "bg-chart-5/10 text-chart-5 hover:bg-chart-5/20",
      action: "manage-staff",
      roles: ["admin"],
    },
    {
      title: "Attendance",
      icon: ClipboardCheck,
      color: "bg-chart-2/10 text-chart-2 hover:bg-chart-2/20",
      action: "mark-attendance",
      roles: ["admin", "teacher"],
    },
    {
      title: "New Exam",
      icon: FileText,
      color: "bg-chart-3/10 text-chart-3 hover:bg-chart-3/20",
      action: "create-exam",
      roles: ["admin", "teacher"],
    },
    {
      title: "Reports",
      icon: BarChart3,
      color: "bg-chart-4/10 text-chart-4 hover:bg-chart-4/20",
      action: "generate-report",
      roles: ["admin", "teacher"],
    },
  ]

  const upcomingEvents = [
    {
      title: "Parent Meeting",
      date: "Tomorrow, 10:00 AM",
      color: "bg-primary",
    },
    {
      title: "Science Fair",
      date: "March 15, 2024",
      color: "bg-chart-3",
    },
    {
      title: "Term Exams",
      date: "March 20-25, 2024",
      color: "bg-chart-2",
    },
  ]

  const recentActivities = [
    {
      title: "New student enrollment",
      description: "Sarah Johnson enrolled in Grade 10-A",
      time: "2 hours ago",
      icon: UserPlus,
      color: "bg-chart-1/10 text-chart-1",
    },
    {
      title: "Assessment submitted",
      description: "Mathematics Quiz - Grade 9",
      time: "4 hours ago",
      icon: FileText,
      color: "bg-chart-3/10 text-chart-3",
    },
    {
      title: "Class scheduled",
      description: "Physics Lab - Room 201",
      time: "8 hours ago",
      icon: Calendar,
      color: "bg-chart-4/10 text-chart-4",
    },
  ]

  const hasAccess = (roles: string[]) => {
    return user && roles.includes(user.role)
  }

  return (
    <div className="flex min-h-screen">
      {/* Mobile sidebar overlay */}
      {isMobileSidebarOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setIsMobileSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <div
        className={cn(
          "fixed inset-y-0 left-0 z-50 lg:relative lg:translate-x-0 transition-transform duration-300",
          isMobileSidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
        )}
      >
        <Sidebar isCollapsed={isSidebarCollapsed} onToggle={() => setIsSidebarCollapsed(!isSidebarCollapsed)} />
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col">
        <Header
          title="Dashboard"
          subtitle={getWelcomeMessage()}
          onMobileMenuToggle={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
          onProfileClick={handleProfileClick}
        />

        <main className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Enhanced Key Metrics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="hover:shadow-md transition-shadow border-l-4 border-l-blue-500" data-testid="card-total-students">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Total Students</p>
                    <p className="text-2xl font-bold text-card-foreground" data-testid="metric-total-students">
                      {totalStudentsCount.toLocaleString()}
                    </p>
                    <p className="text-xs text-green-600 mt-1 flex items-center">
                      <ArrowUp className="w-3 h-3 mr-1" />
                      +{Math.floor(totalStudentsCount * 0.12)} this month
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                    <Users className="w-6 h-6 text-blue-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="hover:shadow-md transition-shadow border-l-4 border-l-green-500" data-testid="card-active-teachers">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Active Teachers</p>
                    <p className="text-2xl font-bold text-card-foreground" data-testid="metric-active-teachers">
                      {totalTeachersCount}
                    </p>
                    <p className="text-xs text-green-600 mt-1 flex items-center">
                      <ArrowUp className="w-3 h-3 mr-1" />
                      +3 new this month
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center">
                    <Presentation className="w-6 h-6 text-green-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="hover:shadow-md transition-shadow border-l-4 border-l-purple-500" data-testid="card-active-classes">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Active Classes</p>
                    <p className="text-2xl font-bold text-card-foreground">
                      {activeClassesCount}
                    </p>
                    <p className="text-xs text-purple-600 mt-1 flex items-center">
                      <Building className="w-3 h-3 mr-1" />
                      Across all grades
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center">
                    <Building className="w-6 h-6 text-purple-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="hover:shadow-md transition-shadow border-l-4 border-l-orange-500" data-testid="card-attendance-rate">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Attendance Rate</p>
                    <p className="text-2xl font-bold text-card-foreground" data-testid="metric-attendance-rate">
                      {performanceData.averageAttendance}%
                    </p>
                    <p className="text-xs text-green-600 mt-1 flex items-center">
                      <TrendingUp className="w-3 h-3 mr-1" />
                      +2.1% today
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/30 rounded-lg flex items-center justify-center">
                    <ClipboardCheck className="w-6 h-6 text-orange-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* School Hierarchy */}
          <div className="mb-6">
            <SchoolHierarchy
              onNodeClick={(node) => {
                console.log("Clicked on:", node.label, node.data)
                // You can add navigation or data loading logic here
              }}
              onTeacherClick={handleTeacherClick}
              onClassClick={handleClassClick}
              onStaffClick={handleStaffClick}
              className="w-full"
            />
          </div>

          {/* Quick Actions & Performance Analytics */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Quick Actions */}
            <Card className="hover:shadow-md transition-shadow">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Activity className="h-5 w-5 text-green-600" />
                  <span>Quick Actions</span>
                </CardTitle>
                <CardDescription>Frequently used administrative tasks</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-3">
                  {quickActions
                    .filter((action) => hasAccess(action.roles))
                    .map((action, index) => (
                      <Button
                        key={index}
                        variant="outline"
                        className={cn(
                          "flex flex-col items-center justify-center p-4 h-auto transition-colors group",
                          action.color,
                        )}
                        data-testid={`quick-action-${action.action}`}
                        onClick={() => {
                          if (action.action === "manage-staff") {
                            window.location.href = "/non-teaching-staff"
                          }
                        }}
                      >
                        <action.icon className="w-6 h-6 mb-2 group-hover:scale-110 transition-transform" />
                        <span className="text-sm font-medium">{action.title}</span>
                      </Button>
                    ))}
                </div>
              </CardContent>
            </Card>

            {/* Academic Performance */}
            <Card className="hover:shadow-md transition-shadow">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Target className="h-5 w-5 text-indigo-600" />
                  <span>Academic Performance</span>
                </CardTitle>
                <CardDescription>Key performance indicators and trends</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg">
                    <div>
                      <p className="text-sm font-medium text-indigo-800 dark:text-indigo-400">Top Performing Class</p>
                      <p className="text-lg font-bold text-indigo-900 dark:text-indigo-300">{performanceData.topPerformingClass}</p>
                    </div>
                    <Award className="w-6 h-6 text-indigo-600" />
                  </div>
                  
                  <div className="flex items-center justify-between p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
                    <div>
                      <p className="text-sm font-medium text-orange-800 dark:text-orange-400">Classes Need Improvement</p>
                      <p className="text-lg font-bold text-orange-900 dark:text-orange-300">{performanceData.improvementNeeded}</p>
                    </div>
                    <TrendingDown className="w-6 h-6 text-orange-600" />
                  </div>

                  <div className="flex items-center justify-between p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                    <div>
                      <p className="text-sm font-medium text-blue-800 dark:text-blue-400">Upcoming Exams</p>
                      <p className="text-lg font-bold text-blue-900 dark:text-blue-300">{performanceData.upcomingExams}</p>
                    </div>
                    <Calendar className="w-6 h-6 text-blue-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Attendance Blocks */}
          {user && user.role === 'teacher' && (
            <div className="grid gap-6 lg:grid-cols-2">
              {/* Student Attendance for Teacher's Subject */}
              <Card className="hover:shadow-md transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="flex items-center space-x-2">
                    <Users className="h-5 w-5" />
                    <span>Student Attendance - Your Subject</span>
                  </CardTitle>
                </CardHeader>
                <CardDescription className="ml-7">
                  Attendance overview for students in your subject classes
                </CardDescription>
                <CardContent>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="flex items-center justify-between p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
                      <div>
                        <div className="text-sm font-medium text-green-800 dark:text-green-400">Present Today</div>
                        <div className="text-2xl font-bold text-green-900 dark:text-green-300">87</div>
                        <div className="text-xs text-green-600 dark:text-green-500">out of 95 students</div>
                      </div>
                      <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center">
                        <CheckSquare className="w-6 h-6 text-green-600 dark:text-green-400" />
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                      <div>
                        <div className="text-sm font-medium text-blue-800 dark:text-blue-400">Monthly Average</div>
                        <div className="text-2xl font-bold text-blue-900 dark:text-blue-300">91.5%</div>
                        <div className="text-xs text-blue-600 dark:text-blue-500">this month</div>
                      </div>
                      <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                        <TrendingUp className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Teacher's Own Attendance */}
              <Card className="hover:shadow-md transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="flex items-center space-x-2">
                    <User className="h-5 w-5" />
                    <span>Your Attendance</span>
                  </CardTitle>
                </CardHeader>
                <CardDescription className="ml-7">
                  Your personal attendance record
                </CardDescription>
                <CardContent>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="flex items-center justify-between p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
                      <div>
                        <div className="text-sm font-medium text-green-800 dark:text-green-400">Present Days</div>
                        <div className="text-2xl font-bold text-green-900 dark:text-green-300">22</div>
                        <div className="text-xs text-green-600 dark:text-green-500">this month</div>
                      </div>
                      <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center">
                        <CheckSquare className="w-6 h-6 text-green-600 dark:text-green-400" />
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                      <div>
                        <div className="text-sm font-medium text-blue-800 dark:text-blue-400">Attendance Rate</div>
                        <div className="text-2xl font-bold text-blue-900 dark:text-blue-300">95.7%</div>
                        <div className="text-xs text-blue-600 dark:text-blue-500">this month</div>
                      </div>
                      <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                        <TrendingUp className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Recent Activities */}
            <div className="lg:col-span-2">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>Recent Activities</CardTitle>
                  <Button variant="outline" size="sm" data-testid="button-view-all-activities">
                    View All
                  </Button>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {recentActivities.map((activity, index) => (
                      <div
                        key={index}
                        className="flex items-center space-x-4 p-3 hover:bg-accent/50 rounded-lg transition-colors"
                        data-testid={`activity-${index}`}
                      >
                        <div className={cn("w-10 h-10 rounded-full flex items-center justify-center", activity.color)}>
                          <activity.icon className="w-5 h-5" />
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-medium text-card-foreground">{activity.title}</p>
                          <p className="text-xs text-muted-foreground">{activity.description}</p>
                        </div>
                        <span className="text-xs text-muted-foreground">{activity.time}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Upcoming Events */}
            <Card>
              <CardHeader>
                <CardTitle>Upcoming Events</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {upcomingEvents.map((event, index) => (
                    <div
                      key={index}
                      className="flex items-center space-x-3 p-3 bg-accent/50 rounded-lg"
                      data-testid={`event-${index}`}
                    >
                      <div className={cn("w-3 h-3 rounded-full", event.color)}></div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-card-foreground">{event.title}</p>
                        <p className="text-xs text-muted-foreground">{event.date}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Recent Students Table - Only for admin/teacher */}
          {user && (user.role === "admin" || user.role === "teacher") && (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Recent Students</CardTitle>
                <div className="flex items-center space-x-3">
                  <Button variant="outline" size="sm" data-testid="button-filter-students">
                    Filter
                  </Button>
                  <Button size="sm" data-testid="button-add-student">
                    Add Student
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {studentsLoading ? (
                  <div className="space-y-3">
                    {[...Array(3)].map((_, i) => (
                      <Skeleton key={i} className="h-16 w-full" />
                    ))}
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Student</TableHead>
                        <TableHead>Grade</TableHead>
                        <TableHead>Attendance</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {students && Array.isArray(students)
                        ? students.slice(0, 3).map((student: any, index: number) => (
                            <TableRow key={student.students?.id} data-testid={`student-row-${index}`}>
                              <TableCell>
                                <div className="flex items-center space-x-3">
                                  <div className="w-8 h-8 bg-chart-1/10 rounded-full flex items-center justify-center">
                                    <span className="text-sm font-medium text-chart-1">
                                      {student.users?.firstName?.charAt(0)}
                                      {student.users?.lastName?.charAt(0)}
                                    </span>
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium text-card-foreground">
                                      {student.users?.firstName} {student.users?.lastName}
                                    </p>
                                    <p className="text-xs text-muted-foreground">ID: {student.students?.studentId}</p>
                                  </div>
                                </div>
                              </TableCell>
                              <TableCell className="text-sm">
                                Grade {student.students?.grade}-{student.students?.section}
                              </TableCell>
                              <TableCell>
                                <Badge variant="secondary" className="bg-chart-2/10 text-chart-2">
                                  95%
                                </Badge>
                              </TableCell>
                              <TableCell>
                                <div className="flex items-center space-x-2">
                                  <Button variant="ghost" size="sm" data-testid={`button-view-student-${index}`}>
                                    <Eye className="w-4 h-4" />
                                  </Button>
                                  <Button variant="ghost" size="sm" data-testid={`button-edit-student-${index}`}>
                                    <Edit className="w-4 h-4" />
                                  </Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          ))
                        : null}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          )}
        </main>
      </div>

      {/* Teacher Details Dialog */}
      <Dialog open={isTeacherDialogOpen} onOpenChange={setIsTeacherDialogOpen}>
        <DialogContent className="max-w-6xl max-h-[95vh] overflow-y-auto bg-gradient-to-br from-slate-50 to-blue-50 dark:from-slate-900 dark:to-slate-800 border-0 shadow-2xl">
          <DialogHeader className="pb-6">
            <div className="relative">
              {/* Background decorative elements */}
              <div className="absolute -top-4 -right-4 w-24 h-24 bg-gradient-to-br from-purple-400/20 to-pink-400/20 rounded-full blur-xl"></div>
              <div className="absolute -bottom-4 -left-4 w-32 h-32 bg-gradient-to-br from-blue-400/20 to-indigo-400/20 rounded-full blur-xl"></div>

              <DialogTitle className="text-3xl font-bold bg-gradient-to-r from-purple-600 via-pink-600 to-indigo-600 bg-clip-text text-transparent">
                Teacher Profile
              </DialogTitle>
            </div>
          </DialogHeader>
          {selectedTeacher && (
            <div className="space-y-8">
              {/* Hero Section with Enhanced Avatar */}
              <div className="relative overflow-hidden bg-gradient-to-r from-purple-600 via-pink-600 to-indigo-600 rounded-2xl p-8 text-white shadow-2xl">
                {/* Animated background pattern */}
                <div className="absolute inset-0 opacity-10">
                  <div className="absolute inset-0" style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Ccircle cx='7' cy='7' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
                  }}></div>
                </div>

                <div className="relative flex flex-col md:flex-row items-center gap-8">
                  {/* Enhanced Avatar */}
                  <div className="relative group">
                    <div className="w-32 h-32 bg-gradient-to-br from-white/20 to-white/5 backdrop-blur-sm rounded-2xl flex items-center justify-center text-4xl font-bold shadow-2xl border border-white/20 group-hover:scale-105 transition-transform duration-300">
                      {selectedTeacher.users.firstName.charAt(0)}{selectedTeacher.users.lastName.charAt(0)}
                    </div>
                    <div className={`absolute -bottom-2 -right-2 w-8 h-8 rounded-full border-4 border-white shadow-lg animate-pulse ${
                      selectedTeacher.teachers.isActive ? 'bg-gradient-to-br from-green-400 to-emerald-500' : 'bg-gradient-to-br from-gray-400 to-gray-500'
                    }`}>
                      <div className="w-full h-full rounded-full bg-white/20 animate-ping"></div>
                    </div>
                    {/* Decorative ring */}
                    <div className="absolute inset-0 rounded-2xl border-2 border-white/30 animate-spin" style={{animationDuration: '20s'}}></div>
                  </div>

                  {/* Teacher Info */}
                  <div className="flex-1 text-center md:text-left space-y-4">
                    <div>
                      <h2 className="text-4xl font-bold mb-2 drop-shadow-lg">
                        {selectedTeacher.users.firstName} {selectedTeacher.users.lastName}
                      </h2>
                      <div className="flex flex-wrap justify-center md:justify-start gap-4 text-purple-100">
                        <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-2">
                          <span className="font-mono text-sm">ID: {selectedTeacher.teachers.teacherId}</span>
                        </div>
                        <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-2">
                          <span className="text-sm">{selectedTeacher.teachers.specialization}</span>
                        </div>
                      </div>
                    </div>

                    {/* Enhanced Quick Stats */}
                    <div className="flex flex-wrap justify-center md:justify-start gap-3">
                      <div className={`px-4 py-2 rounded-full text-sm font-semibold shadow-lg backdrop-blur-sm border border-white/20 ${
                        selectedTeacher.teachers.isActive
                          ? 'bg-gradient-to-r from-green-400/20 to-emerald-400/20 text-green-100'
                          : 'bg-gradient-to-r from-gray-400/20 to-gray-500/20 text-gray-200'
                      }`}>
                        <div className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full ${selectedTeacher.teachers.isActive ? 'bg-green-400' : 'bg-gray-400'}`}></div>
                          {selectedTeacher.teachers.isActive ? 'Active Teacher' : 'Inactive Teacher'}
                        </div>
                      </div>
                      {selectedTeacher.teachers.experience && (
                        <div className="px-4 py-2 rounded-full text-sm font-semibold bg-white/10 backdrop-blur-sm text-purple-100 border border-white/20 shadow-lg">
                          {selectedTeacher.teachers.experience} years experience
                        </div>
                      )}
                      {selectedTeacher.teachers.qualification && (
                        <div className="px-4 py-2 rounded-full text-sm font-semibold bg-white/10 backdrop-blur-sm text-pink-100 border border-white/20 shadow-lg">
                          {selectedTeacher.teachers.qualification}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Quick Actions */}
                  <div className="flex gap-3">
                    <Button size="lg" variant="secondary" className="bg-white/10 hover:bg-white/20 backdrop-blur-sm border-white/20 text-white shadow-lg hover:shadow-xl transition-all duration-300">
                      <Mail className="w-5 h-5 mr-2" />
                      Email
                    </Button>
                    <Button size="lg" variant="secondary" className="bg-white/10 hover:bg-white/20 backdrop-blur-sm border-white/20 text-white shadow-lg hover:shadow-xl transition-all duration-300">
                      <Phone className="w-5 h-5 mr-2" />
                      Call
                    </Button>
                  </div>
                </div>
              </div>

              {/* Enhanced Information Cards Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Contact Information Card */}
                <Card className="group hover:shadow-2xl transition-all duration-500 border-0 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950/50 dark:to-pink-950/50 backdrop-blur-sm overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-purple-400/5 to-pink-400/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                  <CardHeader className="pb-6 relative">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-pink-600 rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                        <Mail className="w-7 h-7 text-white" />
                      </div>
                      <div>
                        <CardTitle className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">Contact Information</CardTitle>
                        <CardDescription className="text-base">Personal contact details</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-6 relative">
                    <div className="group/item p-4 bg-gradient-to-r from-white to-purple-50/50 dark:from-gray-800/50 dark:to-purple-900/20 rounded-xl border border-purple-100/50 dark:border-purple-800/50 hover:shadow-lg transition-all duration-300">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-purple-100 to-purple-200 dark:from-purple-800 dark:to-purple-700 rounded-xl flex items-center justify-center group-hover/item:scale-110 transition-transform duration-300">
                          <Mail className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                        </div>
                        <div className="flex-1">
                          <div className="text-xs font-semibold text-purple-600 dark:text-purple-400 uppercase tracking-wider mb-1">Email Address</div>
                          <div className="text-lg font-semibold text-gray-900 dark:text-white">{selectedTeacher.users.email}</div>
                        </div>
                      </div>
                    </div>

                    <div className="group/item p-4 bg-gradient-to-r from-white to-pink-50/50 dark:from-gray-800/50 dark:to-pink-900/20 rounded-xl border border-pink-100/50 dark:border-pink-800/50 hover:shadow-lg transition-all duration-300">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-pink-100 to-pink-200 dark:from-pink-800 dark:to-pink-700 rounded-xl flex items-center justify-center group-hover/item:scale-110 transition-transform duration-300">
                          <Phone className="w-6 h-6 text-pink-600 dark:text-pink-400" />
                        </div>
                        <div className="flex-1">
                          <div className="text-xs font-semibold text-pink-600 dark:text-pink-400 uppercase tracking-wider mb-1">Phone Number</div>
                          <div className="text-lg font-semibold text-gray-900 dark:text-white">
                            {selectedTeacher.users.phone || <span className="text-gray-400 italic font-normal">Not provided</span>}
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Professional Information Card */}
                <Card className="group hover:shadow-2xl transition-all duration-500 border-0 bg-gradient-to-br from-pink-50 to-indigo-50 dark:from-pink-950/50 dark:to-indigo-950/50 backdrop-blur-sm overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-pink-400/5 to-indigo-400/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                  <CardHeader className="pb-6 relative">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 bg-gradient-to-br from-pink-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                        <GraduationCap className="w-7 h-7 text-white" />
                      </div>
                      <div>
                        <CardTitle className="text-2xl font-bold bg-gradient-to-r from-pink-600 to-indigo-600 bg-clip-text text-transparent">Professional Details</CardTitle>
                        <CardDescription className="text-base">Role and qualifications</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-6 relative">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="group/item p-5 bg-gradient-to-br from-pink-100/50 to-pink-200/50 dark:from-pink-900/30 dark:to-pink-800/30 rounded-xl border border-pink-200/50 dark:border-pink-700/50 hover:shadow-xl transition-all duration-300 hover:scale-105">
                        <div className="text-xs font-bold text-pink-600 dark:text-pink-400 uppercase tracking-wider mb-2">Category</div>
                        <div className="text-2xl font-bold text-gray-900 dark:text-white">{selectedTeacher.teachers.category || selectedTeacher.teachers.specialization}</div>
                      </div>

                      <div className="group/item p-5 bg-gradient-to-br from-indigo-100/50 to-indigo-200/50 dark:from-indigo-900/30 dark:to-indigo-800/30 rounded-xl border border-indigo-200/50 dark:border-indigo-700/50 hover:shadow-xl transition-all duration-300 hover:scale-105">
                        <div className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider mb-2">Experience</div>
                        <div className="text-2xl font-bold text-gray-900 dark:text-white">
                          {selectedTeacher.teachers.experience ? `${selectedTeacher.teachers.experience} years` : <span className="text-gray-400 italic font-normal">N/A</span>}
                        </div>
                      </div>
                    </div>

                    <div className="group/item p-5 bg-gradient-to-br from-purple-100/50 to-purple-200/50 dark:from-purple-900/30 dark:to-purple-800/30 rounded-xl border border-purple-200/50 dark:border-purple-700/50 hover:shadow-xl transition-all duration-300">
                      <div className="text-xs font-bold text-purple-600 dark:text-purple-400 uppercase tracking-wider mb-2">Qualification</div>
                      <div className="text-xl font-bold text-gray-900 dark:text-white">
                        {selectedTeacher.teachers.qualification || <span className="text-gray-400 italic font-normal">Not specified</span>}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Teaching Assignments Section */}
              <Card className="group hover:shadow-2xl transition-all duration-500 border-0 bg-gradient-to-br from-indigo-50 to-cyan-50 dark:from-indigo-950/50 dark:to-cyan-950/50 backdrop-blur-sm overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-400/5 to-cyan-400/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                <CardHeader className="pb-6 relative">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-gradient-to-br from-indigo-500 to-cyan-600 rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                      <BookOpen className="w-7 h-7 text-white" />
                    </div>
                    <div>
                      <CardTitle className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-cyan-600 bg-clip-text text-transparent">Teaching Assignments</CardTitle>
                      <CardDescription className="text-base">Current class and subject responsibilities</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="relative">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Class Teacher Assignment */}
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-orange-600 dark:text-orange-400" />
                        <h4 className="font-semibold text-gray-900 dark:text-white">Class Teacher</h4>
                      </div>
                      <div className="bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-lg p-4">
                        {selectedTeacher.teachers.classTeacherOf ? (
                          <div className="text-center">
                            <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">
                              {selectedTeacher.teachers.classTeacherOf}
                            </div>
                            <div className="text-sm text-gray-600 dark:text-gray-400">Assigned Class</div>
                          </div>
                        ) : (
                          <div className="text-center text-gray-400 italic">
                            Not assigned as class teacher
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Subject Teacher Assignment */}
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <BookOpen className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                        <h4 className="font-semibold text-gray-900 dark:text-white">Subject Teacher</h4>
                      </div>
                      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                        {selectedTeacher.teachers.subjectTeacherOf ? (
                          <div className="text-center">
                            <div className="text-lg font-semibold text-blue-600 dark:text-blue-400">
                              {selectedTeacher.teachers.subjectTeacherOf}
                            </div>
                            <div className="text-sm text-gray-600 dark:text-gray-400">Teaching Subject</div>
                          </div>
                        ) : (
                          <div className="text-center text-gray-400 italic">
                            No specific subject assigned
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Enhanced Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 pt-6 border-t border-gray-200/50 dark:border-gray-700/50">
                <Button
                  variant="outline"
                  size="lg"
                  className="bg-gradient-to-r from-purple-50 to-pink-50 hover:from-purple-100 hover:to-pink-100 dark:from-purple-950/50 dark:to-pink-950/50 border-purple-200/50 dark:border-purple-800/50 hover:shadow-lg transition-all duration-300"
                  onClick={() => {
                    // Navigate to teachers page for editing
                    window.location.href = '/teachers'
                  }}
                >
                  <Edit className="w-5 h-5 mr-3 text-purple-600 dark:text-purple-400" />
                  <span className="font-semibold">Edit Details</span>
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  className="bg-gradient-to-r from-gray-50 to-slate-50 hover:from-gray-100 hover:to-slate-100 dark:from-gray-800/50 dark:to-slate-800/50 border-gray-200/50 dark:border-gray-700/50 hover:shadow-lg transition-all duration-300 sm:ml-auto"
                  onClick={() => setIsTeacherDialogOpen(false)}
                >
                  <X className="w-5 h-5 mr-3 text-gray-600 dark:text-gray-400" />
                  <span className="font-semibold">Close</span>
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Staff Details Dialog */}
      <Dialog open={isStaffDialogOpen} onOpenChange={setIsStaffDialogOpen}>
        <DialogContent className="max-w-6xl max-h-[95vh] overflow-y-auto bg-gradient-to-br from-slate-50 to-blue-50 dark:from-slate-900 dark:to-slate-800 border-0 shadow-2xl">
          <DialogHeader className="pb-6">
            <div className="relative">
              {/* Background decorative elements */}
              <div className="absolute -top-4 -right-4 w-24 h-24 bg-gradient-to-br from-emerald-400/20 to-teal-400/20 rounded-full blur-xl"></div>
              <div className="absolute -bottom-4 -left-4 w-32 h-32 bg-gradient-to-br from-blue-400/20 to-cyan-400/20 rounded-full blur-xl"></div>

              <DialogTitle className="text-3xl font-bold bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 bg-clip-text text-transparent">
                Staff Profile
              </DialogTitle>
            </div>
          </DialogHeader>
          {selectedStaff && (
            <div className="space-y-8">
              {/* Hero Section with Enhanced Avatar */}
              <div className="relative overflow-hidden bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 rounded-2xl p-8 text-white shadow-2xl">
                {/* Animated background pattern */}
                <div className="absolute inset-0 opacity-10">
                  <div className="absolute inset-0" style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Ccircle cx='7' cy='7' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
                  }}></div>
                </div>

                <div className="relative flex flex-col md:flex-row items-center gap-8">
                  {/* Enhanced Avatar */}
                  <div className="relative group">
                    <div className="w-32 h-32 bg-gradient-to-br from-white/20 to-white/5 backdrop-blur-sm rounded-2xl flex items-center justify-center text-4xl font-bold shadow-2xl border border-white/20 group-hover:scale-105 transition-transform duration-300">
                      {selectedStaff.users.firstName.charAt(0)}{selectedStaff.users.lastName.charAt(0)}
                    </div>
                    <div className={`absolute -bottom-2 -right-2 w-8 h-8 rounded-full border-4 border-white shadow-lg animate-pulse ${
                      selectedStaff.isActive ? 'bg-gradient-to-br from-green-400 to-emerald-500' : 'bg-gradient-to-br from-gray-400 to-gray-500'
                    }`}>
                      <div className="w-full h-full rounded-full bg-white/20 animate-ping"></div>
                    </div>
                    {/* Decorative ring */}
                    <div className="absolute inset-0 rounded-2xl border-2 border-white/30 animate-spin" style={{animationDuration: '20s'}}></div>
                  </div>

                  {/* Staff Info */}
                  <div className="flex-1 text-center md:text-left space-y-4">
                    <div>
                      <h2 className="text-4xl font-bold mb-2 drop-shadow-lg">
                        {selectedStaff.users.firstName} {selectedStaff.users.lastName}
                      </h2>
                      <div className="flex flex-wrap justify-center md:justify-start gap-4 text-emerald-100">
                        <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-2">
                          <span className="font-mono text-sm">ID: {selectedStaff.staffId}</span>
                        </div>
                        <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-2">
                          <span className="text-sm">{selectedStaff.category}</span>
                        </div>
                      </div>
                    </div>

                    {/* Enhanced Quick Stats */}
                    <div className="flex flex-wrap justify-center md:justify-start gap-3">
                      <div className={`px-4 py-2 rounded-full text-sm font-semibold shadow-lg backdrop-blur-sm border border-white/20 ${
                        selectedStaff.isActive
                          ? 'bg-gradient-to-r from-green-400/20 to-emerald-400/20 text-green-100'
                          : 'bg-gradient-to-r from-gray-400/20 to-gray-500/20 text-gray-200'
                      }`}>
                        <div className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full ${selectedStaff.isActive ? 'bg-green-400' : 'bg-gray-400'}`}></div>
                          {selectedStaff.isActive ? 'Active Staff' : 'Inactive Staff'}
                        </div>
                      </div>
                      {selectedStaff.experience && (
                        <div className="px-4 py-2 rounded-full text-sm font-semibold bg-white/10 backdrop-blur-sm text-emerald-100 border border-white/20 shadow-lg">
                          {selectedStaff.experience} years experience
                        </div>
                      )}
                      {selectedStaff.designation && (
                        <div className="px-4 py-2 rounded-full text-sm font-semibold bg-white/10 backdrop-blur-sm text-teal-100 border border-white/20 shadow-lg">
                          {selectedStaff.designation}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Quick Actions */}
                  <div className="flex gap-3">
                    <Button size="lg" variant="secondary" className="bg-white/10 hover:bg-white/20 backdrop-blur-sm border-white/20 text-white shadow-lg hover:shadow-xl transition-all duration-300">
                      <Mail className="w-5 h-5 mr-2" />
                      Email
                    </Button>
                    <Button size="lg" variant="secondary" className="bg-white/10 hover:bg-white/20 backdrop-blur-sm border-white/20 text-white shadow-lg hover:shadow-xl transition-all duration-300">
                      <Phone className="w-5 h-5 mr-2" />
                      Call
                    </Button>
                  </div>
                </div>
              </div>

              {/* Enhanced Information Cards Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Contact Information Card */}
                <Card className="group hover:shadow-2xl transition-all duration-500 border-0 bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/50 dark:to-teal-950/50 backdrop-blur-sm overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-emerald-400/5 to-teal-400/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                  <CardHeader className="pb-6 relative">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                        <Mail className="w-7 h-7 text-white" />
                      </div>
                      <div>
                        <CardTitle className="text-2xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">Contact Information</CardTitle>
                        <CardDescription className="text-base">Personal contact details</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-6 relative">
                    <div className="group/item p-4 bg-gradient-to-r from-white to-emerald-50/50 dark:from-gray-800/50 dark:to-emerald-900/20 rounded-xl border border-emerald-100/50 dark:border-emerald-800/50 hover:shadow-lg transition-all duration-300">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-emerald-100 to-emerald-200 dark:from-emerald-800 dark:to-emerald-700 rounded-xl flex items-center justify-center group-hover/item:scale-110 transition-transform duration-300">
                          <Mail className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                        </div>
                        <div className="flex-1">
                          <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider mb-1">Email Address</div>
                          <div className="text-lg font-semibold text-gray-900 dark:text-white">{selectedStaff.users.email}</div>
                        </div>
                      </div>
                    </div>

                    <div className="group/item p-4 bg-gradient-to-r from-white to-teal-50/50 dark:from-gray-800/50 dark:to-teal-900/20 rounded-xl border border-teal-100/50 dark:border-teal-800/50 hover:shadow-lg transition-all duration-300">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-teal-100 to-teal-200 dark:from-teal-800 dark:to-teal-700 rounded-xl flex items-center justify-center group-hover/item:scale-110 transition-transform duration-300">
                          <Phone className="w-6 h-6 text-teal-600 dark:text-teal-400" />
                        </div>
                        <div className="flex-1">
                          <div className="text-xs font-semibold text-teal-600 dark:text-teal-400 uppercase tracking-wider mb-1">Phone Number</div>
                          <div className="text-lg font-semibold text-gray-900 dark:text-white">
                            {selectedStaff.users.phone || <span className="text-gray-400 italic font-normal">Not provided</span>}
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Professional Information Card */}
                <Card className="group hover:shadow-2xl transition-all duration-500 border-0 bg-gradient-to-br from-teal-50 to-cyan-50 dark:from-teal-950/50 dark:to-cyan-950/50 backdrop-blur-sm overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-teal-400/5 to-cyan-400/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                  <CardHeader className="pb-6 relative">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 bg-gradient-to-br from-teal-500 to-cyan-600 rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                        <GraduationCap className="w-7 h-7 text-white" />
                      </div>
                      <div>
                        <CardTitle className="text-2xl font-bold bg-gradient-to-r from-teal-600 to-cyan-600 bg-clip-text text-transparent">Professional Details</CardTitle>
                        <CardDescription className="text-base">Role and qualifications</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-6 relative">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="group/item p-5 bg-gradient-to-br from-teal-100/50 to-teal-200/50 dark:from-teal-900/30 dark:to-teal-800/30 rounded-xl border border-teal-200/50 dark:border-teal-700/50 hover:shadow-xl transition-all duration-300 hover:scale-105">
                        <div className="text-xs font-bold text-teal-600 dark:text-teal-400 uppercase tracking-wider mb-2">Category</div>
                        <div className="text-2xl font-bold text-gray-900 dark:text-white">{selectedStaff.category}</div>
                      </div>

                      <div className="group/item p-5 bg-gradient-to-br from-cyan-100/50 to-cyan-200/50 dark:from-cyan-900/30 dark:to-cyan-800/30 rounded-xl border border-cyan-200/50 dark:border-cyan-700/50 hover:shadow-xl transition-all duration-300 hover:scale-105">
                        <div className="text-xs font-bold text-cyan-600 dark:text-cyan-400 uppercase tracking-wider mb-2">Experience</div>
                        <div className="text-2xl font-bold text-gray-900 dark:text-white">
                          {selectedStaff.experience ? `${selectedStaff.experience} years` : <span className="text-gray-400 italic font-normal">N/A</span>}
                        </div>
                      </div>
                    </div>

                    <div className="group/item p-5 bg-gradient-to-br from-emerald-100/50 to-emerald-200/50 dark:from-emerald-900/30 dark:to-emerald-800/30 rounded-xl border border-emerald-200/50 dark:border-emerald-700/50 hover:shadow-xl transition-all duration-300">
                      <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider mb-2">Qualification</div>
                      <div className="text-xl font-bold text-gray-900 dark:text-white">
                        {selectedStaff.qualification || <span className="text-gray-400 italic font-normal">Not specified</span>}
                      </div>
                    </div>

                    <div className="group/item p-5 bg-gradient-to-br from-indigo-100/50 to-indigo-200/50 dark:from-indigo-900/30 dark:to-indigo-800/30 rounded-xl border border-indigo-200/50 dark:border-indigo-700/50 hover:shadow-xl transition-all duration-300">
                      <div className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider mb-2">Designation</div>
                      <div className="text-xl font-bold text-gray-900 dark:text-white">
                        {selectedStaff.designation || <span className="text-gray-400 italic font-normal">Not specified</span>}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Additional Information Card */}
              <Card className="group hover:shadow-2xl transition-all duration-500 border-0 bg-gradient-to-br from-cyan-50 to-blue-50 dark:from-cyan-950/50 dark:to-blue-950/50 backdrop-blur-sm overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-cyan-400/5 to-blue-400/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                <CardHeader className="pb-6 relative">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                      <FileText className="w-7 h-7 text-white" />
                    </div>
                    <div>
                      <CardTitle className="text-2xl font-bold bg-gradient-to-r from-cyan-600 to-blue-600 bg-clip-text text-transparent">Additional Information</CardTitle>
                      <CardDescription className="text-base">Personal and emergency details</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="relative">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Personal Details */}
                    <div className="space-y-4">
                      <div className="flex items-center gap-3">
                        <User className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
                        <h4 className="font-bold text-gray-900 dark:text-white text-lg">Personal Details</h4>
                      </div>
                      <div className="space-y-3 bg-gradient-to-r from-cyan-50/50 to-blue-50/50 dark:from-cyan-900/20 dark:to-blue-900/20 p-4 rounded-xl border border-cyan-200/50 dark:border-cyan-700/50">
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium text-cyan-600 dark:text-cyan-400">Date of Birth:</span>
                          <span className="text-sm font-bold text-gray-900 dark:text-white">{selectedStaff.dateOfBirth || 'Not specified'}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium text-cyan-600 dark:text-cyan-400">Gender:</span>
                          <span className="text-sm font-bold text-gray-900 dark:text-white">{selectedStaff.gender || 'Not specified'}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium text-cyan-600 dark:text-cyan-400">Blood Group:</span>
                          <span className="text-sm font-bold text-gray-900 dark:text-white">{selectedStaff.bloodGroup || 'Not specified'}</span>
                        </div>
                      </div>
                    </div>

                    {/* Emergency Contact */}
                    <div className="space-y-4">
                      <div className="flex items-center gap-3">
                        <Phone className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                        <h4 className="font-bold text-gray-900 dark:text-white text-lg">Emergency Contact</h4>
                      </div>
                      <div className="space-y-3 bg-gradient-to-r from-blue-50/50 to-indigo-50/50 dark:from-blue-900/20 dark:to-indigo-900/20 p-4 rounded-xl border border-blue-200/50 dark:border-blue-700/50">
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium text-blue-600 dark:text-blue-400">Name:</span>
                          <span className="text-sm font-bold text-gray-900 dark:text-white">{selectedStaff.emergencyContactName || 'Not specified'}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium text-blue-600 dark:text-blue-400">Relationship:</span>
                          <span className="text-sm font-bold text-gray-900 dark:text-white">{selectedStaff.emergencyContactRelationship || 'Not specified'}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium text-blue-600 dark:text-blue-400">Phone:</span>
                          <span className="text-sm font-bold text-gray-900 dark:text-white">{selectedStaff.emergencyContactNumber || 'Not specified'}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Enhanced Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 pt-6 border-t border-gray-200/50 dark:border-gray-700/50">
                <Button
                  variant="outline"
                  size="lg"
                  className="bg-gradient-to-r from-emerald-50 to-teal-50 hover:from-emerald-100 hover:to-teal-100 dark:from-emerald-950/50 dark:to-teal-950/50 border-emerald-200/50 dark:border-emerald-800/50 hover:shadow-lg transition-all duration-300"
                  onClick={() => {
                    // Navigate to non-teaching staff page for editing
                    window.location.href = '/non-teaching-staff'
                  }}
                >
                  <Edit className="w-5 h-5 mr-3 text-emerald-600 dark:text-emerald-400" />
                  <span className="font-semibold">Edit Details</span>
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  className="bg-gradient-to-r from-gray-50 to-slate-50 hover:from-gray-100 hover:to-slate-100 dark:from-gray-800/50 dark:to-slate-800/50 border-gray-200/50 dark:border-gray-700/50 hover:shadow-lg transition-all duration-300 sm:ml-auto"
                  onClick={() => setIsStaffDialogOpen(false)}
                >
                  <X className="w-5 h-5 mr-3 text-gray-600 dark:text-gray-400" />
                  <span className="font-semibold">Close</span>
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Class Details Dialog */}
      <Dialog open={isClassDialogOpen} onOpenChange={setIsClassDialogOpen}>
        <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-slate-900 dark:via-slate-800 dark:to-indigo-900">
          <DialogHeader className="border-b border-slate-200 dark:border-slate-700 pb-6">
            <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              {selectedClass ? `${selectedClass.label} - Section ${selectedSection}` : "Class Details"}
            </DialogTitle>
          </DialogHeader>
          {selectedClass && (
            <div className="space-y-6 pr-1">
              {/* Section Selector */}
              <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-lg">
                <h4 className="font-bold text-slate-800 dark:text-slate-200 mb-4 flex items-center gap-3">
                  <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg flex items-center justify-center">
                    <BookOpen className="w-5 h-5 text-white" />
                  </div>
                  Select Section
                </h4>
                <div className="flex flex-wrap gap-3">
                  {(() => {
                    // Get unique sections from students in this grade
                    const sections = new Set<string>(selectedClass.data?.students?.map((student: any) => student.students?.section || 'A') || ['A'])
                    return Array.from(sections).sort().map((section: string) => (
                      <Button
                        key={section}
                        variant={selectedSection === section ? "default" : "outline"}
                        size="sm"
                        onClick={() => setSelectedSection(section)}
                        className={`px-6 py-2 rounded-full font-semibold transition-all duration-300 ${
                          selectedSection === section
                            ? "bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg transform scale-105 hover:from-blue-600 hover:to-purple-700"
                            : "bg-white/70 dark:bg-slate-700/70 text-slate-700 dark:text-slate-300 border-2 border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-600 hover:border-slate-400 dark:hover:border-slate-500 hover:shadow-md"
                        }`}
                      >
                        Section {section}
                      </Button>
                    ))
                  })()}
                </div>
              </div>

              {/* Section Information Header */}
              <div className="bg-gradient-to-r from-white via-blue-50 to-purple-50 dark:from-slate-800 dark:via-slate-700 dark:to-slate-600 p-8 rounded-2xl border border-slate-200 dark:border-slate-600 shadow-xl">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-6">
                    <div className="w-20 h-20 bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 rounded-2xl flex items-center justify-center shadow-lg">
                      <BookOpen className="w-10 h-10 text-white" />
                    </div>
                    <div>
                      <h3 className="text-3xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 dark:from-slate-200 dark:to-slate-400 bg-clip-text text-transparent">
                        {selectedClass.label} - Section {selectedSection}
                      </h3>
                      <p className="text-lg text-slate-600 dark:text-slate-400 mt-1">
                        {(() => {
                          const sectionStudents = selectedClass.data?.students?.filter((student: any) => student.students?.section === selectedSection) || []
                          return sectionStudents.length
                        })()} Students Enrolled
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="flex flex-col gap-3">
                      <Badge variant="default" className="bg-gradient-to-r from-green-500 to-emerald-500 text-white px-4 py-2 text-sm font-semibold shadow-md">
                        Section {selectedSection}
                      </Badge>
                      <Badge variant="outline" className="bg-white/80 dark:bg-slate-700/80 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-600 px-4 py-2 text-sm font-medium">
                        {(() => {
                          const sectionStudents = selectedClass.data?.students?.filter((student: any) => student.students?.section === selectedSection) || []
                          return sectionStudents.length
                        })()} students
                      </Badge>
                    </div>
                  </div>
                </div>

                {/* Class Teacher Information */}
                {(() => {
                  const classTeacher = selectedClass.data?.teachers?.find((t: any) => t.teachers?.classTeacherOf === `${selectedClass.data.grade}-${selectedSection}`)
                  return classTeacher ? (
                    <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 p-6 rounded-xl border border-green-200 dark:border-green-700 shadow-lg">
                      <h4 className="font-bold text-green-800 dark:text-green-300 mb-4 flex items-center gap-3">
                        <div className="w-8 h-8 bg-gradient-to-r from-green-500 to-emerald-500 rounded-lg flex items-center justify-center">
                          <User className="w-5 h-5 text-white" />
                        </div>
                        Class Teacher
                      </h4>
                      <div className="flex items-center gap-4">
                        <div className="w-14 h-14 bg-gradient-to-br from-orange-400 to-red-500 rounded-xl flex items-center justify-center text-white text-lg font-bold shadow-md">
                          {(() => {
                            const firstName = classTeacher.users?.firstName || '';
                            const lastName = classTeacher.users?.lastName || '';
                            const firstInitial = firstName.charAt(0) || '?';
                            const lastInitial = lastName.charAt(0) || '';
                            return `${firstInitial}${lastInitial}`;
                          })()}
                        </div>
                        <div>
                          <p className="font-bold text-slate-800 dark:text-slate-200 text-lg">
                            {classTeacher.users?.firstName || 'Unknown'} {classTeacher.users?.lastName || 'Teacher'}
                          </p>
                          <p className="text-slate-600 dark:text-slate-400 font-medium">
                            ID: {classTeacher.teachers?.teacherId || 'N/A'}
                          </p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 p-6 rounded-xl border border-amber-200 dark:border-amber-700 shadow-lg">
                      <p className="text-amber-800 dark:text-amber-300 flex items-center gap-3 font-medium">
                        <div className="w-8 h-8 bg-gradient-to-r from-amber-500 to-orange-500 rounded-lg flex items-center justify-center">
                          <User className="w-5 h-5 text-white" />
                        </div>
                        No class teacher assigned for Section {selectedSection}
                      </p>
                    </div>
                  )
                })()}
              </div>

              {/* Students List */}
              <Card className="bg-white/90 dark:bg-slate-800/90 backdrop-blur-sm border-slate-200 dark:border-slate-700 shadow-xl">
                <CardHeader className="bg-gradient-to-r from-slate-50 to-slate-100 dark:from-slate-700 dark:to-slate-600 rounded-t-lg border-b border-slate-200 dark:border-slate-600">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl flex items-center justify-center shadow-lg">
                      <Users className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <CardTitle className="text-xl font-bold text-slate-800 dark:text-slate-200">
                        Students in {selectedClass.label} - Section {selectedSection}
                      </CardTitle>
                      <CardDescription className="text-slate-600 dark:text-slate-400 font-medium">
                        {(() => {
                          const sectionStudents = selectedClass.data?.students?.filter((student: any) => student.students?.section === selectedSection) || []
                          return sectionStudents.length
                        })()} students enrolled
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {(() => {
                    const sectionStudents = selectedClass.data?.students?.filter((student: any) => student.students?.section === selectedSection) || []
                    
                    // Sort students by roll number
                    sectionStudents.sort((a: any, b: any) => {
                      const rollA = a.students?.rollNumber || 0
                      const rollB = b.students?.rollNumber || 0
                      return rollA - rollB
                    })
                    
                    return sectionStudents.length > 0 ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {sectionStudents.map((student: any, index: number) => (
                          <div key={student.id || index} className="group bg-gradient-to-br from-white to-slate-50 dark:from-slate-700 dark:to-slate-600 p-4 rounded-xl border border-slate-200 dark:border-slate-600 hover:shadow-lg hover:border-blue-300 dark:hover:border-blue-500 transition-all duration-300 transform hover:-translate-y-1">
                            <div className="flex items-center gap-4">
                              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-xl flex items-center justify-center text-white text-sm font-bold shadow-md group-hover:scale-110 transition-transform duration-200">
                                {(() => {
                                  const firstName = student.users?.firstName || '';
                                  const lastName = student.users?.lastName || '';
                                  const firstInitial = firstName.charAt(0) || '?';
                                  const lastInitial = lastName.charAt(0) || '';
                                  return `${firstInitial}${lastInitial}`;
                                })()}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="font-bold text-slate-800 dark:text-slate-200 truncate group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                                  {student.users?.firstName || 'Unknown'} {student.users?.lastName || 'Student'}
                                </p>
                                <p className="text-sm text-slate-600 dark:text-slate-400 font-medium">
                                  Roll: {student.students?.rollNumber || 'N/A'}
                                </p>
                              </div>
                              <div className="flex flex-col items-end">
                                <Badge
                                  variant={student.students?.isActive ? "default" : "secondary"}
                                  className={`px-3 py-1 text-xs font-semibold shadow-sm ${
                                    student.students?.isActive
                                      ? "bg-gradient-to-r from-green-500 to-emerald-500 text-white"
                                      : "bg-gradient-to-r from-gray-400 to-gray-500 text-white"
                                  }`}
                                >
                                  {student.students?.isActive ? "Active" : "Inactive"}
                                </Badge>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-12">
                        <div className="w-16 h-16 bg-gradient-to-r from-gray-400 to-gray-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                          <Users className="w-8 h-8 text-white" />
                        </div>
                        <p className="text-slate-600 dark:text-slate-400 font-medium">No students enrolled in Section {selectedSection} yet</p>
                      </div>
                    )
                  })()}
                </CardContent>
              </Card>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 pt-6 border-t border-slate-200 dark:border-slate-700">
                <Button
                  variant="outline"
                  className="flex items-center gap-3 px-6 py-3 rounded-xl font-semibold bg-white/80 dark:bg-slate-700/80 border-2 border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-600 hover:border-blue-400 dark:hover:border-blue-500 transition-all duration-200 shadow-md"
                  onClick={() => {
                    // Navigate to student management page
                    window.location.href = '/students'
                  }}
                >
                  <UserPlus className="w-5 h-5 text-blue-500" />
                  Add Student
                </Button>
                <Button
                  variant="outline"
                  className="flex items-center gap-3 px-6 py-3 rounded-xl font-semibold bg-white/80 dark:bg-slate-700/80 border-2 border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-600 hover:border-green-400 dark:hover:border-green-500 transition-all duration-200 shadow-md"
                  onClick={() => {
                    // Navigate to attendance page
                    window.location.href = '/attendance'
                  }}
                >
                  <Calendar className="w-5 h-5 text-green-500" />
                  Mark Attendance
                </Button>
                <Button
                  variant="outline"
                  className="flex items-center gap-3 px-6 py-3 rounded-xl font-semibold bg-white/80 dark:bg-slate-700/80 border-2 border-slate-300 dark:border-slate-600 hover:bg-red-50 dark:hover:bg-red-900/20 hover:border-red-400 dark:hover:border-red-500 transition-all duration-200 shadow-md sm:ml-auto"
                  onClick={() => setIsClassDialogOpen(false)}
                >
                  <X className="w-5 h-5 text-red-500" />
                  Close
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

    </div>
  )
}