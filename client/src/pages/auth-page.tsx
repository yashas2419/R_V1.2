import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { GraduationCap, Users, BookOpen, TrendingUp, Eye, EyeOff } from "lucide-react";
import { Link, Redirect } from "wouter";
import { useToast } from "@/hooks/use-toast";

const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function AuthPage() {
  const { user, loginMutation } = useAuth();
  const { toast } = useToast();
  const [showPassword, setShowPassword] = useState(false);

  console.log('AuthPage rendered, user:', user);

  const loginForm = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });


  // Redirect if already logged in
  if (user) {
    console.log('AuthPage: User detected, redirecting to /');
    return <Redirect to="/" />;
  }

  console.log('AuthPage: No user detected, showing login form');

  const onLogin = (data: LoginForm) => {
    console.log('Attempting login with:', data.email);
    loginMutation.mutate(data);
  };

  const onForgotPassword = () => {
    // TODO: Implement forgot password functionality
    toast({
      title: "Password Reset",
      description: "Password reset functionality will be implemented soon.",
    });
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Left side - Auth forms */}
      <div className="flex-1 flex items-center justify-center p-8">
        <Card className="w-full max-w-md">
          <CardHeader className="space-y-1">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <GraduationCap className="w-5 h-5 text-primary-foreground" />
              </div>
              <CardTitle className="text-2xl">SB SCHOOL</CardTitle>
            </div>
            <CardDescription>
              Welcome to the School Management System
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={loginForm.handleSubmit(onLogin)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="login-email">Email</Label>
                <Input
                  id="login-email"
                  type="email"
                  placeholder="Enter your email"
                  data-testid="input-email"
                  {...loginForm.register("email")}
                />
                {loginForm.formState.errors.email && (
                  <p className="text-sm text-destructive">{loginForm.formState.errors.email.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="login-password">Password</Label>
                <div className="relative">
                  <Input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    data-testid="input-password"
                    {...loginForm.register("password")}
                    className="pr-10"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <Eye className="h-4 w-4 text-muted-foreground" />
                    )}
                  </Button>
                </div>
                {loginForm.formState.errors.password && (
                  <p className="text-sm text-destructive">{loginForm.formState.errors.password.message}</p>
                )}
              </div>
              <Button 
                type="submit" 
                className="w-full" 
                disabled={loginMutation.isPending}
                data-testid="button-signin"
              >
                {loginMutation.isPending ? "Signing in..." : "Sign In"}
              </Button>
            </form>

            <div className="text-center mt-4">
              <Link href="/forgot-password">
                <Button
                  variant="link"
                  className="text-sm"
                  data-testid="link-forgot-password"
                >
                  Forgot your password?
                </Button>
              </Link>
            </div>

            <div className="text-center mt-2">
              <Link href="/reset-password-otp">
                <Button
                  variant="link"
                  className="text-sm text-muted-foreground hover:text-foreground"
                >
                  Reset with OTP
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Right side - Hero section */}
      <div className="hidden lg:flex flex-1 bg-white relative overflow-hidden">
        <div className="relative z-10 flex flex-col justify-center p-12 text-black">
          <h1 className="text-4xl font-bold mb-6">
            Streamline Your School Management
          </h1>
          <p className="text-lg mb-8 opacity-90">
            Comprehensive ERP solution for modern educational institutions. 
            Manage students, teachers, courses, and more in one unified platform.
          </p>
          
          <div className="grid grid-cols-2 gap-6">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-semibold">Student Management</h3>
                <p className="text-sm opacity-80">Complete student lifecycle</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-semibold">Course Planning</h3>
                <p className="text-sm opacity-80">Academic curriculum management</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-semibold">Analytics</h3>
                <p className="text-sm opacity-80">Data-driven insights</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-semibold">Assessment Tools</h3>
                <p className="text-sm opacity-80">Comprehensive evaluation</p>
              </div>
            </div>
          </div>

          <div className="mt-12 p-4 bg-gray-50 rounded-lg">
            <p className="text-sm opacity-90 mb-2">
              <strong>Note:</strong> Student registration is managed by administrators only.
            </p>
            <p className="text-xs opacity-75">
              Contact your school administrator for account creation and access.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
