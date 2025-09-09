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
import Students from "@/pages/students";
import Teachers from "@/pages/teachers";
import Guardians from "@/pages/guardians";
import Courses from "@/pages/courses";
import Attendance from "@/pages/attendance";
import Fees from "@/pages/fees";
import Assessments from "@/pages/assessments";

function Router() {
  return (
    <Switch>
      <ProtectedRoute path="/" component={Dashboard} />
      <ProtectedRoute path="/students" component={Students} allowedRoles={["admin", "teacher"]} />
      <ProtectedRoute path="/teachers" component={Teachers} allowedRoles={["admin"]} />
      <ProtectedRoute path="/guardians" component={Guardians} allowedRoles={["admin"]} />
      <ProtectedRoute path="/courses" component={Courses} allowedRoles={["admin", "teacher"]} />
      <ProtectedRoute path="/attendance" component={Attendance} allowedRoles={["admin", "teacher"]} />
      <ProtectedRoute path="/fees" component={Fees} allowedRoles={["admin"]} />
      <ProtectedRoute path="/assessments" component={Assessments} allowedRoles={["admin", "teacher"]} />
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
