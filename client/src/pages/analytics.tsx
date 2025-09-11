import { useAuth } from "@/hooks/use-auth";
import { Sidebar } from "@/components/layout/sidebar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BarChart3, TrendingUp, TrendingDown, Users, GraduationCap, FileText, Calendar, Download } from "lucide-react";
import { useState } from "react";

export default function Analytics() {
  const { user } = useAuth();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState("monthly");

  const analyticsData = {
    overview: {
      totalStudents: 1250,
      studentGrowth: 8.2,
      totalTeachers: 85,
      teacherGrowth: -2.1,
      averageAttendance: 94.7,
      attendanceChange: 1.5,
      academicPerformance: 87.3,
      performanceChange: 3.2
    },
    departmentStats: [
      { name: "Science", students: 320, performance: 89.2, trend: "up" },
      { name: "Mathematics", students: 280, performance: 91.5, trend: "up" },
      { name: "English", students: 350, performance: 85.8, trend: "stable" },
      { name: "Social Studies", students: 300, performance: 82.4, trend: "down" }
    ],
    recentMetrics: [
      { metric: "Enrollment Rate", value: "96.8%", change: "+2.3%", trend: "up" },
      { metric: "Teacher Retention", value: "91.2%", change: "-1.5%", trend: "down" },
      { metric: "Parent Satisfaction", value: "88.9%", change: "+4.1%", trend: "up" },
      { metric: "Graduation Rate", value: "97.5%", change: "+0.8%", trend: "up" }
    ]
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return <TrendingUp className="w-4 h-4 text-green-600" />;
      case 'down': return <TrendingDown className="w-4 h-4 text-red-600" />;
      default: return <div className="w-4 h-4" />;
    }
  };

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case 'up': return 'text-green-600';
      case 'down': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  return (
    <div className="flex h-screen bg-background">
      <Sidebar isCollapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed(!sidebarCollapsed)} />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <main className="flex-1 overflow-y-auto p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-semibold text-foreground">Analytics Dashboard</h1>
              <p className="text-sm text-muted-foreground">School performance insights and statistics</p>
            </div>
            <div className="flex space-x-3">
              <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
                <SelectTrigger className="w-[150px]" data-testid="select-period">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="weekly">Weekly</SelectItem>
                  <SelectItem value="monthly">Monthly</SelectItem>
                  <SelectItem value="quarterly">Quarterly</SelectItem>
                  <SelectItem value="yearly">Yearly</SelectItem>
                </SelectContent>
              </Select>
              <Button data-testid="button-export-analytics">
                <Download className="w-4 h-4 mr-2" />
                Export Report
              </Button>
            </div>
          </div>

          {/* Key Metrics Overview */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-medium">Total Students</CardTitle>
                  <Users className="w-4 h-4 text-muted-foreground" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="metric-total-students">
                  {analyticsData.overview.totalStudents.toLocaleString()}
                </div>
                <div className={`flex items-center text-sm ${analyticsData.overview.studentGrowth > 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {analyticsData.overview.studentGrowth > 0 ? <TrendingUp className="w-3 h-3 mr-1" /> : <TrendingDown className="w-3 h-3 mr-1" />}
                  {Math.abs(analyticsData.overview.studentGrowth)}% from last period
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-medium">Total Teachers</CardTitle>
                  <GraduationCap className="w-4 h-4 text-muted-foreground" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="metric-total-teachers">
                  {analyticsData.overview.totalTeachers}
                </div>
                <div className={`flex items-center text-sm ${analyticsData.overview.teacherGrowth > 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {analyticsData.overview.teacherGrowth > 0 ? <TrendingUp className="w-3 h-3 mr-1" /> : <TrendingDown className="w-3 h-3 mr-1" />}
                  {Math.abs(analyticsData.overview.teacherGrowth)}% from last period
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-medium">Attendance Rate</CardTitle>
                  <Calendar className="w-4 h-4 text-muted-foreground" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="metric-attendance-rate">
                  {analyticsData.overview.averageAttendance}%
                </div>
                <div className={`flex items-center text-sm ${analyticsData.overview.attendanceChange > 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {analyticsData.overview.attendanceChange > 0 ? <TrendingUp className="w-3 h-3 mr-1" /> : <TrendingDown className="w-3 h-3 mr-1" />}
                  {Math.abs(analyticsData.overview.attendanceChange)}% from last period
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-medium">Academic Performance</CardTitle>
                  <FileText className="w-4 h-4 text-muted-foreground" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="metric-academic-performance">
                  {analyticsData.overview.academicPerformance}%
                </div>
                <div className={`flex items-center text-sm ${analyticsData.overview.performanceChange > 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {analyticsData.overview.performanceChange > 0 ? <TrendingUp className="w-3 h-3 mr-1" /> : <TrendingDown className="w-3 h-3 mr-1" />}
                  {Math.abs(analyticsData.overview.performanceChange)}% from last period
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-6">
            {/* Department Performance */}
            <Card>
              <CardHeader>
                <CardTitle>Department Performance</CardTitle>
                <CardDescription>Academic performance by department</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {analyticsData.departmentStats.map((dept, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-4 border rounded-lg"
                      data-testid={`department-${index}`}
                    >
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                          <BarChart3 className="w-6 h-6 text-primary" />
                        </div>
                        <div>
                          <h3 className="font-medium" data-testid={`dept-name-${index}`}>{dept.name}</h3>
                          <p className="text-sm text-muted-foreground">
                            {dept.students} students
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <div className="text-right">
                          <p className="font-medium" data-testid={`dept-performance-${index}`}>
                            {dept.performance}%
                          </p>
                          <p className="text-sm text-muted-foreground">Performance</p>
                        </div>
                        {getTrendIcon(dept.trend)}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Recent Metrics */}
            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Key Performance Indicators</CardTitle>
                  <CardDescription>Important metrics and trends</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {analyticsData.recentMetrics.map((metric, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between"
                        data-testid={`kpi-${index}`}
                      >
                        <div>
                          <p className="font-medium" data-testid={`kpi-name-${index}`}>{metric.metric}</p>
                          <p className="text-2xl font-bold" data-testid={`kpi-value-${index}`}>
                            {metric.value}
                          </p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className={`text-sm font-medium ${getTrendColor(metric.trend)}`}>
                            {metric.change}
                          </span>
                          {getTrendIcon(metric.trend)}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Data Insights</CardTitle>
                  <CardDescription>AI-powered recommendations</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                      <p className="text-sm font-medium text-blue-900 dark:text-blue-100">
                        📈 Student enrollment is trending upward
                      </p>
                      <p className="text-xs text-blue-700 dark:text-blue-300 mt-1">
                        Consider expanding class capacity for high-demand subjects
                      </p>
                    </div>
                    <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
                      <p className="text-sm font-medium text-yellow-900 dark:text-yellow-100">
                        ⚠️ Teacher retention needs attention
                      </p>
                      <p className="text-xs text-yellow-700 dark:text-yellow-300 mt-1">
                        Review teacher satisfaction surveys and compensation
                      </p>
                    </div>
                    <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
                      <p className="text-sm font-medium text-green-900 dark:text-green-100">
                        ✅ Academic performance improving
                      </p>
                      <p className="text-xs text-green-700 dark:text-green-300 mt-1">
                        Continue current teaching methodologies
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}