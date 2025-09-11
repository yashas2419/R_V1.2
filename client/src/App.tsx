import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/hooks/use-auth";
import { ProtectedRoute } from "./lib/protected-route";
import NotFound from "@/pages/not-found";
import AuthPage from "@/pages/auth-page";
import Dashboard from "@/pages/dashboard";
import AdminDashboard from "@/pages/admin-dashboard";
import TeacherDashboard from "@/pages/teacher-dashboard";
import StudentDashboard from "@/pages/student-dashboard";
import Students from "@/pages/students";
import Teachers from "@/pages/teachers";
import Guardians from "@/pages/guardians";
import Courses from "@/pages/courses";
import Attendance from "@/pages/attendance";
import Fees from "@/pages/fees";
import Assessments from "@/pages/assessments";
import Schedule from "@/pages/schedule";
import Admissions from "@/pages/admissions";
import VirtualClasses from "@/pages/virtual-classes";
import Transport from "@/pages/transport";
import Analytics from "@/pages/analytics";
import ExportData from "@/pages/export-data";

function Router() {
  return (
    <Switch>
      <ProtectedRoute path="/" component={Dashboard} />
      <ProtectedRoute path="/admin" component={AdminDashboard} allowedRoles={["admin"]} />
      <ProtectedRoute path="/teacher" component={TeacherDashboard} allowedRoles={["teacher"]} />
      <ProtectedRoute path="/student" component={StudentDashboard} allowedRoles={["student"]} />
      <ProtectedRoute path="/students" component={Students} allowedRoles={["admin", "teacher"]} />
      <ProtectedRoute path="/teachers" component={Teachers} allowedRoles={["admin"]} />
      <ProtectedRoute path="/guardians" component={Guardians} allowedRoles={["admin"]} />
      <ProtectedRoute path="/courses" component={Courses} allowedRoles={["admin", "teacher"]} />
      <ProtectedRoute path="/schedule" component={Schedule} allowedRoles={["admin", "teacher", "student"]} />
      <ProtectedRoute path="/attendance" component={Attendance} allowedRoles={["admin", "teacher"]} />
      <ProtectedRoute path="/assessments" component={Assessments} allowedRoles={["admin", "teacher"]} />
      <ProtectedRoute path="/admissions" component={Admissions} allowedRoles={["admin"]} />
      <ProtectedRoute path="/fees" component={Fees} allowedRoles={["admin"]} />
      <ProtectedRoute path="/virtual-classes" component={VirtualClasses} allowedRoles={["admin", "teacher", "student"]} />
      <ProtectedRoute path="/transport" component={Transport} allowedRoles={["admin"]} />
      <ProtectedRoute path="/analytics" component={Analytics} allowedRoles={["admin", "teacher"]} />
      <ProtectedRoute path="/export" component={ExportData} allowedRoles={["admin"]} />
      <Route path="/auth" component={AuthPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <Toaster />
          <Router />
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
