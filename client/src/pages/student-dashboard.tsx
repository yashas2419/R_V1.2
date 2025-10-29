import Layout from "@/components/layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BookOpen, Calendar, CheckSquare, Clock, GraduationCap, TrendingUp, Users, CalendarDays, ClipboardCheck, FileText } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import WeeklyTimetable from "@/components/weekly-timetable";

export default function StudentDashboard() {
  const { user } = useAuth();

  // Fetch current student's complete information
  const { data: studentData } = useQuery({
    queryKey: ["/alt-api/students"],
    enabled: !!user,
    select: (students: any[]) => {
      return students.find((student: any) => student.users.id === user?.id);
    }
  });

  // Fetch teachers data to find class teacher
  const { data: teachersData = [] } = useQuery({
    queryKey: ["/alt-api/teachers"],
    enabled: !!user,
  });
  const stats = [
    {
      title: "Enrolled Courses",
      value: "8",
      description: "This semester",
      icon: BookOpen,
    },
    {
      title: "Overall GPA", 
      value: "3.8",
      description: "+0.2 from last term",
      icon: GraduationCap,
    },
    {
      title: "Upcoming Tests",
      value: "3",
      description: "Next 2 weeks",
      icon: Clock,
    },
    {
      title: "Assignments Due",
      value: "5",
      description: "This week",
      icon: CheckSquare,
    },
  ];

  const recentGrades = [
    { subject: "Mathematics", assignment: "Chapter 5 Quiz", grade: "A-", date: "2 days ago" },
    { subject: "Physics", assignment: "Lab Report 3", grade: "B+", date: "1 week ago" },
    { subject: "English", assignment: "Essay: Modern Literature", grade: "A", date: new Date().toLocaleString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) },
  ];

  // Find class teacher for this student
  const classTeacher = (teachersData as any[]).find((teacher: any) =>
    teacher.teachers.classTeacherOf === `${studentData?.students.grade}-${studentData?.students.section}`
  );

  return (
    <Layout
      title="Student Dashboard"
      subtitle="Track your academic progress and stay up to date with assignments"
    >
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold" data-testid="heading-student-dashboard">Student Dashboard</h1>
          <p className="text-muted-foreground">
            Track your academic progress and stay up to date with assignments.
          </p>
        </div>


        {/* Class Information Card - Always Visible for Testing */}
        <Card className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white border-0 shadow-lg">
          <CardContent className="p-4 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-center space-x-3 sm:space-x-4">
                <div className="w-12 h-12 sm:w-16 sm:h-16 bg-white/20 rounded-full flex items-center justify-center flex-shrink-0">
                  <Users className="w-6 h-6 sm:w-8 sm:h-8 text-white" />
                </div>
                <div className="min-w-0 flex-1">
                  <h2 className="text-xl sm:text-2xl font-bold mb-1">Your Class</h2>
                  <p className="text-blue-100 text-base sm:text-lg truncate">
                    {studentData ? `Grade ${studentData.students.grade} • Section ${studentData.students.section}` : 'Loading...'}
                  </p>
                  <p className="text-2xl sm:text-3xl font-bold text-yellow-300">
                    {studentData ? studentData.students.category : 'Loading category...'}
                  </p>
                </div>
              </div>
              <div className="text-center sm:text-right flex-shrink-0">
                <div className="text-4xl sm:text-6xl mb-1">👨‍🏫</div>
                <p className="text-blue-100 text-xs sm:text-sm">Class Teacher</p>
                <p className="text-lg sm:text-xl font-bold truncate max-w-32 sm:max-w-none">
                  {classTeacher ? `${classTeacher.users.firstName} ${classTeacher.users.lastName}` : 'Not assigned'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <Card key={stat.title} data-testid={`card-${stat.title.toLowerCase().replace(/\s+/g, '-')}`}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                <stat.icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid={`value-${stat.title.toLowerCase().replace(/\s+/g, '-')}`}>
                  {stat.value}
                </div>
                <p className="text-xs text-muted-foreground">
                  {stat.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {/* Today's Schedule - Takes 1 column */}
          <div className="md:col-span-1">
            <WeeklyTimetable todayOnly={true} studentData={studentData} />
          </div>

          {/* Right Column - Grades and other sections */}
          <div className="space-y-3.5">
            {/* Recent Grades - Compact height */}
            <Card data-testid="card-recent-grades" className="h-fit">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center space-x-2 text-sm">
                  <span>Recent Grades</span>
                </CardTitle>
                <CardDescription className="text-xs">
                  Your latest results
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2 pt-0">
                {recentGrades.slice(0, 2).map((grade, index) => (
                  <div key={index} className="flex items-center justify-between p-2 bg-muted/50 rounded-md">
                    <div className="space-y-0.5">
                      <div className="font-medium text-sm">{grade.subject}</div>
                      <div className="text-xs text-muted-foreground truncate max-w-28">{grade.assignment}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-semibold">{grade.grade}</div>
                      <div className="text-xs text-muted-foreground">{grade.date}</div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card className="h-fit">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center space-x-2 text-sm">
                  <CheckSquare className="h-4 w-4" />
                  <span>Quick Actions</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 pt-0">
                <Button variant="outline" className="w-full justify-start h-8 text-sm" size="sm">
                  <Calendar className="h-3 w-3 mr-2" />
                  View Full Schedule
                </Button>
                <Button variant="outline" className="w-full justify-start h-8 text-sm" size="sm">
                  <TrendingUp className="h-3 w-3 mr-2" />
                  Grade Report
                </Button>
                <Button variant="outline" className="w-full justify-start h-8 text-sm" size="sm">
                  <BookOpen className="h-3 w-3 mr-2" />
                  Submit Assignment
                </Button>
                <Button variant="outline" className="w-full justify-start h-8 text-sm" size="sm">
                  <ClipboardCheck className="h-3 w-3 mr-2" />
                  View Attendance
                </Button>
                <Button variant="outline" className="w-full justify-start h-8 text-sm" size="sm">
                  <FileText className="h-3 w-3 mr-2" />
                  View Assessments
                </Button>
              </CardContent>
            </Card>

            {/* Upcoming Deadlines */}
            <Card className="h-fit">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center space-x-2 text-sm">
                  <Clock className="h-4 w-4" />
                  <span>Upcoming Deadlines</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 pt-0">
                <div className="flex items-center justify-between p-2 bg-gradient-to-r from-red-50 to-pink-50 dark:from-red-900/20 dark:to-pink-900/20 rounded-md border-l-3 border-red-500 shadow-sm">
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm truncate">Physics Lab Report</div>
                    <div className="text-xs text-muted-foreground">Tomorrow 11:59 PM</div>
                  </div>
                  <div className="flex items-center space-x-1">
                    <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                    <span className="text-xs font-semibold text-red-600">Critical</span>
                  </div>
                </div>
                <div className="flex items-center justify-between p-2 bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 rounded-md border-l-3 border-amber-500 shadow-sm">
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm truncate">Math Problem Set</div>
                    <div className="text-xs text-muted-foreground">Friday 5:00 PM</div>
                  </div>
                  <div className="flex items-center space-x-1">
                    <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
                    <span className="text-xs font-semibold text-amber-600">Soon</span>
                  </div>
                </div>
                <div className="flex items-center justify-between p-2 bg-gradient-to-r from-purple-50 to-indigo-50 dark:from-purple-900/20 dark:to-indigo-900/20 rounded-md border-l-3 border-purple-500 shadow-sm">
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm truncate">English Essay</div>
                    <div className="text-xs text-muted-foreground">Next Week</div>
                  </div>
                  <div className="flex items-center space-x-1">
                    <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                    <span className="text-xs font-semibold text-purple-600">Upcoming</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Full-width Upcoming Assignments */}
        <Card data-testid="card-upcoming-assignments">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <CheckSquare className="h-5 w-5" />
              <span>Upcoming Assignments</span>
            </CardTitle>
            <CardDescription>
              Don't forget these deadlines
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-red-50 dark:bg-red-900/20 rounded-lg border-l-4 border-red-400">
              <div>
                <div className="font-medium">Physics - Lab Report 4</div>
                <div className="text-sm text-muted-foreground">Electromagnetic Induction Experiment</div>
              </div>
              <div className="text-right">
                <div className="text-sm font-medium text-red-600">Due Tomorrow</div>
                <div className="text-xs text-muted-foreground">11:59 PM</div>
              </div>
            </div>

            <div className="flex items-center justify-between p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border-l-4 border-yellow-400">
              <div>
                <div className="font-medium">Mathematics - Problem Set 7</div>
                <div className="text-sm text-muted-foreground">Integration and Differentiation</div>
              </div>
              <div className="text-right">
                <div className="text-sm font-medium text-yellow-600">Due Friday</div>
                <div className="text-xs text-muted-foreground">5:00 PM</div>
              </div>
            </div>

            <div className="flex items-center justify-between p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border-l-4 border-blue-400">
              <div>
                <div className="font-medium">English - Research Paper</div>
                <div className="text-sm text-muted-foreground">Modern American Literature Analysis</div>
              </div>
              <div className="text-right">
                <div className="text-sm font-medium text-blue-600">Due Next Week</div>
                <div className="text-xs text-muted-foreground">Monday 11:59 PM</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
