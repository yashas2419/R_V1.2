import Layout from "@/components/layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, BookOpen, Calendar, CheckSquare, MessageSquare, TrendingUp } from "lucide-react";

export default function TeacherDashboard() {
  const stats = [
    {
      title: "My Students",
      value: "127",
      description: "Across 4 classes",
      icon: Users,
    },
    {
      title: "Active Courses", 
      value: "4",
      description: "This semester",
      icon: BookOpen,
    },
    {
      title: "Today's Classes",
      value: "6",
      description: "2 completed, 4 remaining",
      icon: Calendar,
    },
    {
      title: "Pending Grades",
      value: "23",
      description: "Assignments to grade",
      icon: CheckSquare,
    },
  ];

  const recentActivities = [
    "Grade 10 Math - Assignment submitted by John Doe",
    "Grade 9 Physics - New quiz created for next week",
    "Grade 11 Chemistry - Lab report graded for Sarah Smith",
    "Grade 10 Math - Parent meeting scheduled with Jane Wilson",
  ];

  return (
    <Layout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold" data-testid="heading-teacher-dashboard">Teacher Dashboard</h1>
          <p className="text-muted-foreground">
            Manage your classes, track student progress, and stay organized.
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
          {/* My Classes */}
          <Card data-testid="card-my-classes">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <BookOpen className="h-5 w-5" />
                <span>My Classes</span>
              </CardTitle>
              <CardDescription>
                Your teaching schedule for today
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                <div>
                  <div className="font-medium">Grade 10 Mathematics</div>
                  <div className="text-sm text-muted-foreground">Room 201 • 9:00 AM - 10:00 AM</div>
                </div>
                <div className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">Completed</div>
              </div>
              
              <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                <div>
                  <div className="font-medium">Grade 9 Physics</div>
                  <div className="text-sm text-muted-foreground">Room 105 • 11:00 AM - 12:00 PM</div>
                </div>
                <div className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">Next</div>
              </div>

              <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                <div>
                  <div className="font-medium">Grade 11 Chemistry</div>
                  <div className="text-sm text-muted-foreground">Lab 301 • 2:00 PM - 3:30 PM</div>
                </div>
                <div className="text-xs bg-gray-100 text-gray-800 px-2 py-1 rounded">Scheduled</div>
              </div>
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card data-testid="card-recent-activity">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <TrendingUp className="h-5 w-5" />
                <span>Recent Activity</span>
              </CardTitle>
              <CardDescription>
                Latest updates from your classes
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {recentActivities.map((activity, index) => (
                <div key={index} className="text-sm p-2 bg-muted/30 rounded">
                  {activity}
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card data-testid="card-attendance">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <CheckSquare className="h-5 w-5" />
                <span>Attendance</span>
              </CardTitle>
              <CardDescription>
                Mark attendance for your classes
              </CardDescription>
            </CardHeader>
          </Card>

          <Card data-testid="card-assignments">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <BookOpen className="h-5 w-5" />
                <span>Assignments</span>
              </CardTitle>
              <CardDescription>
                Create and grade assignments
              </CardDescription>
            </CardHeader>
          </Card>

          <Card data-testid="card-communication">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <MessageSquare className="h-5 w-5" />
                <span>Communication</span>
              </CardTitle>
              <CardDescription>
                Message students and parents
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </div>
    </Layout>
  );
}