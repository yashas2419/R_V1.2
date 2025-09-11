import Layout from "@/components/layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, Calendar, CheckSquare, Clock, GraduationCap, TrendingUp } from "lucide-react";

export default function StudentDashboard() {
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

  const todaySchedule = [
    { subject: "Mathematics", time: "9:00 AM - 10:00 AM", room: "Room 201", teacher: "Mr. Johnson" },
    { subject: "Physics", time: "10:15 AM - 11:15 AM", room: "Room 105", teacher: "Dr. Smith" },
    { subject: "English Literature", time: "1:00 PM - 2:00 PM", room: "Room 301", teacher: "Ms. Davis" },
    { subject: "Chemistry Lab", time: "2:15 PM - 3:45 PM", room: "Lab 201", teacher: "Dr. Wilson" },
  ];

  const recentGrades = [
    { subject: "Mathematics", assignment: "Chapter 5 Quiz", grade: "A-", date: "2 days ago" },
    { subject: "Physics", assignment: "Lab Report 3", grade: "B+", date: "1 week ago" },
    { subject: "English", assignment: "Essay: Modern Literature", grade: "A", date: "1 week ago" },
    { subject: "Chemistry", assignment: "Midterm Exam", grade: "B", date: "2 weeks ago" },
  ];

  return (
    <Layout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold" data-testid="heading-student-dashboard">Student Dashboard</h1>
          <p className="text-muted-foreground">
            Track your academic progress and stay up to date with assignments.
          </p>
        </div>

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
          {/* Today's Schedule */}
          <Card data-testid="card-todays-schedule">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Calendar className="h-5 w-5" />
                <span>Today's Schedule</span>
              </CardTitle>
              <CardDescription>
                Your classes for today
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {todaySchedule.map((class_, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                  <div className="space-y-1">
                    <div className="font-medium">{class_.subject}</div>
                    <div className="text-sm text-muted-foreground">{class_.teacher} • {class_.room}</div>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {class_.time}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Recent Grades */}
          <Card data-testid="card-recent-grades">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <TrendingUp className="h-5 w-5" />
                <span>Recent Grades</span>
              </CardTitle>
              <CardDescription>
                Your latest assignment and test results
              </CardDescription>
            </CardHeader>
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

        {/* Upcoming Assignments */}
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