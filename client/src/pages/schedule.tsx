import { useAuth } from "@/hooks/use-auth";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { useState } from "react";
import { cn } from "@/lib/utils";
import TimetableView from "@/components/timetable-view";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar, Clock, Users, BookOpen, TrendingUp } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

export default function Schedule() {
  const { user } = useAuth();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Fetch quick stats for the schedule page
  const { data: stats } = useQuery<{
    activeSchedules?: number;
    totalClasses?: number;
    teachersAssigned?: number;
    coverageRate?: number;
  }>({
    queryKey: ["/alt-api/timetables/stats"],
    enabled: !!user,
  });

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800">
      {/* Mobile sidebar overlay */}
      {isMobileSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden backdrop-blur-sm"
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
          onMobileNavigate={() => setIsMobileSidebarOpen(false)}
        />
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        <Header
          title="Schedule Management"
          subtitle="Create and manage class timetables with an intuitive interface"
          onMobileMenuToggle={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
        />

        <main className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Enhanced Quick Stats Cards with hover effects */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card className="border-0 shadow-lg bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/50 dark:to-blue-800/50 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 hover:scale-105">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-blue-700 dark:text-blue-300">
                  Active Schedules
                </CardTitle>
                <Calendar className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-900 dark:text-blue-100">
                  {stats?.activeSchedules || 24}
                </div>
                <p className="text-xs text-blue-600 dark:text-blue-400">
                  Across all grades
                </p>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/50 dark:to-green-800/50 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 hover:scale-105">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-green-700 dark:text-green-300">
                  Total Classes
                </CardTitle>
                <BookOpen className="h-4 w-4 text-green-600 dark:text-green-400" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-900 dark:text-green-100">
                  {stats?.totalClasses || 156}
                </div>
                <p className="text-xs text-green-600 dark:text-green-400">
                  This week
                </p>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/50 dark:to-purple-800/50 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 hover:scale-105">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-purple-700 dark:text-purple-300">
                  Teachers Assigned
                </CardTitle>
                <Users className="h-4 w-4 text-purple-600 dark:text-purple-400" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-purple-900 dark:text-purple-100">
                  {stats?.teachersAssigned || 18}
                </div>
                <p className="text-xs text-purple-600 dark:text-purple-400">
                  Active assignments
                </p>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-900/50 dark:to-orange-800/50 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 hover:scale-105">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-orange-700 dark:text-orange-300">
                  Coverage Rate
                </CardTitle>
                <TrendingUp className="h-4 w-4 text-orange-600 dark:text-orange-400" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-orange-900 dark:text-orange-100">
                  {stats?.coverageRate || 94}%
                </div>
                <p className="text-xs text-orange-600 dark:text-orange-400">
                  Schedule completion
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Enhanced Timetable Management Container */}
          <div className="bg-white/70 dark:bg-gray-900/70 backdrop-blur-sm rounded-2xl border border-white/20 dark:border-gray-700/50 shadow-xl overflow-hidden">
            <TimetableView />
          </div>
        </main>
      </div>
    </div>
  );
}
