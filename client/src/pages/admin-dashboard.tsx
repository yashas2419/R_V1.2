import Layout from "@/components/layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, BookOpen, DollarSign, TrendingUp, Calendar, GraduationCap } from "lucide-react";

export default function AdminDashboard() {
  const stats = [
    {
      title: "Total Students",
      value: "2,847",
      description: "+12% from last month",
      icon: Users,
    },
    {
      title: "Total Teachers", 
      value: "156",
      description: "+2 new this month",
      icon: GraduationCap,
    },
    {
      title: "Total Revenue",
      value: "$124,500",
      description: "+8% from last month", 
      icon: DollarSign,
    },
    {
      title: "Active Courses",
      value: "48",
      description: "3 new courses added",
      icon: BookOpen,
    },
  ];

  return (
    <Layout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold" data-testid="heading-admin-dashboard">Admin Dashboard</h1>
          <p className="text-muted-foreground">
            Complete overview of your school's operations and performance.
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

        {/* Quick Actions */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <Card data-testid="card-student-management">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Users className="h-5 w-5" />
                <span>Student Management</span>
              </CardTitle>
              <CardDescription>
                Manage student registrations, profiles, and academic records.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="text-sm text-muted-foreground">
                • Student enrollment and transfers
              </div>
              <div className="text-sm text-muted-foreground">
                • Academic progress tracking
              </div>
              <div className="text-sm text-muted-foreground">
                • Parent/guardian communication
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-staff-management">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <GraduationCap className="h-5 w-5" />
                <span>Staff Management</span>
              </CardTitle>
              <CardDescription>
                Manage teacher profiles, schedules, and performance.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="text-sm text-muted-foreground">
                • Teacher recruitment and onboarding
              </div>
              <div className="text-sm text-muted-foreground">
                • Schedule and workload management
              </div>
              <div className="text-sm text-muted-foreground">
                • Performance evaluation
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-financial-overview">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <DollarSign className="h-5 w-5" />
                <span>Financial Overview</span>
              </CardTitle>
              <CardDescription>
                Monitor fees, payments, and financial reports.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="text-sm text-muted-foreground">
                • Fee collection and tracking
              </div>
              <div className="text-sm text-muted-foreground">
                • Payment processing
              </div>
              <div className="text-sm text-muted-foreground">
                • Financial analytics and reports
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}