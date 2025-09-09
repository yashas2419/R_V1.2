import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { 
  Users, 
  Presentation, 
  ClipboardCheck, 
  DollarSign,
  UserPlus,
  FileText,
  BarChart3,
  Calendar,
  TrendingUp,
  ArrowUp,
  TriangleAlert,
  Eye,
  Edit
} from "lucide-react";

interface DashboardMetrics {
  totalStudents: number;
  totalTeachers: number;
  attendanceRate: number;
  pendingFees: number;
}

export default function Dashboard() {
  const { user } = useAuth();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const { data: metrics, isLoading: metricsLoading } = useQuery<DashboardMetrics>({
    queryKey: ["/api/dashboard/metrics"],
    enabled: !!user,
  });

  const { data: students, isLoading: studentsLoading } = useQuery({
    queryKey: ["/api/students"],
    enabled: !!user && (user.role === "admin" || user.role === "teacher"),
  });

  const getWelcomeMessage = () => {
    const hour = new Date().getHours();
    let greeting = "Good morning";
    if (hour >= 12) greeting = "Good afternoon";
    if (hour >= 18) greeting = "Good evening";
    
    return `${greeting}, ${user?.firstName}!`;
  };

  const quickActions = [
    {
      title: "Add Student",
      icon: UserPlus,
      color: "bg-chart-1/10 text-chart-1 hover:bg-chart-1/20",
      action: "add-student",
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
  ];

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
  ];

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
      title: "Fee payment received",
      description: "$1,250 from Michael Davis",
      time: "6 hours ago",
      icon: DollarSign,
      color: "bg-chart-2/10 text-chart-2",
    },
    {
      title: "Class scheduled",
      description: "Physics Lab - Room 201",
      time: "8 hours ago",
      icon: Calendar,
      color: "bg-chart-4/10 text-chart-4",
    },
  ];

  const hasAccess = (roles: string[]) => {
    return user && roles.includes(user.role);
  };

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Mobile sidebar overlay */}
      {isMobileSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setIsMobileSidebarOpen(false)}
        />
      )}
      
      {/* Sidebar */}
      <div className={cn(
        "fixed inset-y-0 left-0 z-50 lg:relative lg:translate-x-0 transition-transform duration-300",
        isMobileSidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
      )}>
        <Sidebar 
          isCollapsed={isSidebarCollapsed} 
          onToggle={() => setIsSidebarCollapsed(!isSidebarCollapsed)} 
        />
      </div>

      {/* Main content */}
      <div className="flex-1 overflow-hidden">
        <Header 
          title="Dashboard" 
          subtitle={getWelcomeMessage()}
          onMobileMenuToggle={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
        />
        
        <main className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Key Metrics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="hover:shadow-md transition-shadow" data-testid="card-total-students">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Total Students</p>
                    {metricsLoading ? (
                      <Skeleton className="h-8 w-16 mt-2" />
                    ) : (
                      <p className="text-2xl font-bold text-card-foreground" data-testid="metric-total-students">
                        {metrics?.totalStudents.toLocaleString() || 0}
                      </p>
                    )}
                    <p className="text-xs text-chart-2 mt-1 flex items-center">
                      <ArrowUp className="w-3 h-3 mr-1" />
                      +12% from last month
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-chart-1/10 rounded-lg flex items-center justify-center">
                    <Users className="w-6 h-6 text-chart-1" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="hover:shadow-md transition-shadow" data-testid="card-active-teachers">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Active Teachers</p>
                    {metricsLoading ? (
                      <Skeleton className="h-8 w-16 mt-2" />
                    ) : (
                      <p className="text-2xl font-bold text-card-foreground" data-testid="metric-active-teachers">
                        {metrics?.totalTeachers || 0}
                      </p>
                    )}
                    <p className="text-xs text-chart-2 mt-1 flex items-center">
                      <ArrowUp className="w-3 h-3 mr-1" />
                      +3 new this month
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-chart-2/10 rounded-lg flex items-center justify-center">
                    <Presentation className="w-6 h-6 text-chart-2" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="hover:shadow-md transition-shadow" data-testid="card-attendance-rate">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Attendance Rate</p>
                    {metricsLoading ? (
                      <Skeleton className="h-8 w-16 mt-2" />
                    ) : (
                      <p className="text-2xl font-bold text-card-foreground" data-testid="metric-attendance-rate">
                        {metrics?.attendanceRate || 0}%
                      </p>
                    )}
                    <p className="text-xs text-chart-4 mt-1 flex items-center">
                      <TrendingUp className="w-3 h-3 mr-1" />
                      +2.1% today
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-chart-4/10 rounded-lg flex items-center justify-center">
                    <ClipboardCheck className="w-6 h-6 text-chart-4" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="hover:shadow-md transition-shadow" data-testid="card-pending-fees">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Pending Fees</p>
                    {metricsLoading ? (
                      <Skeleton className="h-8 w-20 mt-2" />
                    ) : (
                      <p className="text-2xl font-bold text-card-foreground" data-testid="metric-pending-fees">
                        ${metrics?.pendingFees.toLocaleString() || 0}
                      </p>
                    )}
                    <p className="text-xs text-destructive mt-1 flex items-center">
                      <TriangleAlert className="w-3 h-3 mr-1" />
                      Needs attention
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-destructive/10 rounded-lg flex items-center justify-center">
                    <DollarSign className="w-6 h-6 text-destructive" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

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

            {/* Quick Actions & Upcoming */}
            <div className="space-y-6">
              {/* Quick Actions */}
              <Card>
                <CardHeader>
                  <CardTitle>Quick Actions</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-3">
                    {quickActions.filter(action => hasAccess(action.roles)).map((action, index) => (
                      <Button
                        key={index}
                        variant="outline"
                        className={cn(
                          "flex flex-col items-center justify-center p-4 h-auto transition-colors group",
                          action.color
                        )}
                        data-testid={`quick-action-${action.action}`}
                      >
                        <action.icon className="w-6 h-6 mb-2 group-hover:scale-110 transition-transform" />
                        <span className="text-sm font-medium">{action.title}</span>
                      </Button>
                    ))}
                  </div>
                </CardContent>
              </Card>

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
                        <TableHead>Fees Status</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {students && Array.isArray(students) ? students.slice(0, 3).map((student: any, index: number) => (
                        <TableRow key={student.students?.id} data-testid={`student-row-${index}`}>
                          <TableCell>
                            <div className="flex items-center space-x-3">
                              <div className="w-8 h-8 bg-chart-1/10 rounded-full flex items-center justify-center">
                                <span className="text-sm font-medium text-chart-1">
                                  {student.users?.firstName?.charAt(0)}{student.users?.lastName?.charAt(0)}
                                </span>
                              </div>
                              <div>
                                <p className="text-sm font-medium text-card-foreground">
                                  {student.users?.firstName} {student.users?.lastName}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  ID: {student.students?.studentId}
                                </p>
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
                            <Badge variant="secondary" className="bg-chart-4/10 text-chart-4">
                              Paid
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
                      )) : null}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          )}
        </main>
      </div>
    </div>
  );
}
