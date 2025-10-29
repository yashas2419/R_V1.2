import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/hooks/use-auth";
import { ProtectedRoute } from "./lib/protected-route";
import NotFound from "@/pages/not-found";
import AuthPage from "@/pages/auth-page";
import Dashboard from "@/pages/dashboard";
import TeacherDashboard from "@/pages/teacher-dashboard";
import StudentDashboard from "@/pages/student-dashboard";
import StudentTimetable from "@/pages/student-timetable";
import Students from "@/pages/students";
import Teachers from "@/pages/teachers";
import NonTeachingStaff from "@/pages/non-teaching-staff";
import Guardians from "@/pages/guardians";
import Courses from "@/pages/courses";
import TeachersCourses from "@/pages/teachers-courses";
import StudentCourses from "@/pages/student-courses";
import StudentAttendance from "@/pages/student-attendance";
import StudentAssessments from "@/pages/student-assessments";
import Assessments from "@/pages/assessments";
import Attendance from "@/pages/attendance";
import AttendanceReports from "@/pages/attendance-reports";
import Schedule from "@/pages/schedule";
import Admissions from "@/pages/admissions";
import VirtualClasses from "@/pages/virtual-classes";
import Transport from "@/pages/transport";
import Analytics from "@/pages/analytics";
import ExportData from "@/pages/export-data";
import ForgotPasswordPage from "@/pages/forgot-password";
import ResetPasswordPage from "@/pages/reset-password";
import ResetPasswordOtpPage from "@/pages/reset-password-otp";
import ResetMethodSelectionPage from "@/pages/reset-method-selection";
import ResetPasswordSmsPage from "@/pages/reset-password-sms";
import ResetPasswordEmailSentPage from "@/pages/reset-password-email-sent";

// Course wrapper component that renders different course pages based on user role
function CoursePage() {
  const { user } = useAuth();

  if (user?.role === "student") {
    return <StudentCourses />;
  }

  if (user?.role === "teacher") {
    return <TeachersCourses />;
  }

  return <Courses />;
}

function Router() {
  return (
    <Switch>
      <ProtectedRoute path="/" component={Dashboard} />
      <ProtectedRoute path="/teacher" component={TeacherDashboard} allowedRoles={["teacher"]} />
      <ProtectedRoute path="/student" component={StudentDashboard} allowedRoles={["student"]} />
      <ProtectedRoute path="/student/timetable" component={StudentTimetable} allowedRoles={["student"]} />
      <ProtectedRoute path="/student/attendance" component={StudentAttendance} allowedRoles={["student"]} />
      <ProtectedRoute path="/student/assessments" component={StudentAssessments} allowedRoles={["student"]} />
      <ProtectedRoute path="/students" component={Students} allowedRoles={["admin", "teacher"]} />
      <ProtectedRoute path="/teachers" component={Teachers} allowedRoles={["admin"]} />
      <ProtectedRoute path="/non-teaching-staff" component={NonTeachingStaff} allowedRoles={["admin"]} />
      <ProtectedRoute path="/guardians" component={Guardians} allowedRoles={["admin"]} />
      <ProtectedRoute path="/courses" component={CoursePage} allowedRoles={["admin", "teacher", "student"]} />
      <ProtectedRoute path="/schedule" component={Schedule} allowedRoles={["admin", "teacher", "student"]} />
      <ProtectedRoute path="/attendance" component={Attendance} allowedRoles={["admin", "teacher"]} />
      <ProtectedRoute path="/attendance/reports" component={AttendanceReports} allowedRoles={["admin", "teacher"]} />
      <ProtectedRoute path="/assessments" component={Assessments} allowedRoles={["admin", "teacher"]} />
      <ProtectedRoute path="/admissions" component={Admissions} allowedRoles={["admin"]} />
      {/* Removed Fees route */}
      <ProtectedRoute path="/virtual-classes" component={VirtualClasses} allowedRoles={["admin", "teacher", "student"]} />
      <ProtectedRoute path="/transport" component={Transport} allowedRoles={["admin"]} />
      <ProtectedRoute path="/analytics" component={Analytics} allowedRoles={["admin", "teacher"]} />
      <ProtectedRoute path="/export" component={ExportData} allowedRoles={["admin"]} />
      <Route path="/auth" component={AuthPage} />
      <Route path="/forgot-password" component={ForgotPasswordPage} />
      <Route path="/reset-method-selection" component={ResetMethodSelectionPage} />
      <Route path="/reset-password-email-sent" component={ResetPasswordEmailSentPage} />
      <Route path="/reset-password-sms" component={ResetPasswordSmsPage} />
      <Route path="/reset-password" component={ResetPasswordPage} />
      <Route path="/reset-password-otp" component={ResetPasswordOtpPage} />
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
