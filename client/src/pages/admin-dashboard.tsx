import Layout from "@/components/layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, BookOpen, DollarSign, TrendingUp, Calendar, GraduationCap, TrendingDown } from "lucide-react";

export default function AdminDashboard() {
  const stats = [
    {
      title: "Total Students",
      value: "2,847",
      description: "+12% from last month",
      icon: Users,
      trend: "up",
      color: "from-blue-500 to-blue-600",
      bgColor: "bg-blue-50",
      textColor: "text-blue-700",
    },
    {
      title: "Total Teachers",
      value: "156",
      description: "+2 new this month",
      icon: GraduationCap,
      trend: "up",
      color: "from-green-500 to-green-600",
      bgColor: "bg-green-50",
      textColor: "text-green-700",
    },
    {
      title: "Total Revenue",
      value: "₹24,50,000",
      description: "+8% from last month",
      icon: DollarSign,
      trend: "up",
      color: "from-purple-500 to-purple-600",
      bgColor: "bg-purple-50",
      textColor: "text-purple-700",
    },
    {
      title: "Active Courses",
      value: "48",
      description: "3 new courses added",
      icon: BookOpen,
      trend: "up",
      color: "from-orange-500 to-orange-600",
      bgColor: "bg-orange-50",
      textColor: "text-orange-700",
    },
  ];

  const quickActions = [
    {
      title: "Student Management",
      description: "Manage student registrations, profiles, and academic records.",
      icon: Users,
      color: "from-indigo-500 to-indigo-600",
      items: [
        "Student enrollment and transfers",
        "Academic progress tracking",
        "Parent/guardian communication"
      ]
    },
    {
      title: "Staff Management",
      description: "Manage teacher profiles, schedules, and performance.",
      icon: GraduationCap,
      color: "from-teal-500 to-teal-600",
      items: [
        "Teacher recruitment and onboarding",
        "Schedule and workload management",
        "Performance evaluation"
      ]
    },
    {
      title: "Financial Overview",
      description: "Monitor fees, payments, and financial reports.",
      icon: DollarSign,
      color: "from-rose-500 to-rose-600",
      items: [
        "Fee collection and tracking",
        "Payment processing",
        "Financial analytics and reports"
      ]
    }
  ];

  return (
    <Layout title="Admin Dashboard" subtitle="Complete overview of your school's operations and performance.">
      <div className="space-y-8 p-6">

        {/* Stats Cards */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat, index) => (
            <Card
              key={stat.title}
              data-testid={`card-${stat.title.toLowerCase().replace(/\s+/g, '-')}`}
              className={`group hover:shadow-xl transition-all duration-300 hover:scale-105 cursor-pointer border-0 bg-gradient-to-br ${stat.color} ${stat.bgColor} transform hover:-translate-y-1`}
            >
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
                <CardTitle className={`text-sm font-semibold ${stat.textColor}`}>{stat.title}</CardTitle>
                <div className={`p-2 rounded-full ${stat.bgColor} ${stat.textColor} group-hover:scale-110 transition-transform duration-200`}>
                  <stat.icon className="h-5 w-5" />
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className={`text-3xl font-bold ${stat.textColor}`} data-testid={`value-${stat.title.toLowerCase().replace(/\s+/g, '-')}`}>
                  {stat.value}
                </div>
                <div className="flex items-center space-x-1">
                  {stat.trend === "up" ? (
                    <TrendingUp className={`h-4 w-4 ${stat.textColor}`} />
                  ) : (
                    <TrendingDown className={`h-4 w-4 ${stat.textColor}`} />
                  )}
                  <p className={`text-sm font-medium ${stat.textColor} opacity-80`}>
                    {stat.description}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {quickActions.map((action, index) => (
            <Card
              key={action.title}
              data-testid={`card-${action.title.toLowerCase().replace(/\s+/g, '-')}`}
              className="group hover:shadow-xl transition-all duration-300 hover:scale-105 cursor-pointer border-0 bg-gradient-to-br from-white to-gray-50 transform hover:-translate-y-1"
            >
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center space-x-3">
                  <div className={`p-3 rounded-xl bg-gradient-to-br ${action.color} text-white group-hover:scale-110 transition-transform duration-200`}>
                    <action.icon className="h-6 w-6" />
                  </div>
                  <span className="text-lg font-semibold text-gray-800">{action.title}</span>
                </CardTitle>
                <CardDescription className="text-gray-600 mt-2">
                  {action.description}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {action.items.map((item, idx) => (
                  <div key={idx} className="flex items-center space-x-2 text-sm text-gray-600">
                    <div className={`w-2 h-2 rounded-full bg-gradient-to-r ${action.color}`} />
                    <span>{item}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </Layout>
  );
}

