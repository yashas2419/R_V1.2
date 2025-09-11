import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { GraduationCap, Users, BookOpen, TrendingUp, ArrowLeft, Mail } from "lucide-react";
import { Redirect } from "wouter";
import { useToast } from "@/hooks/use-toast";

const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum(["admin", "teacher", "student"]),
});

const forgotPasswordSchema = z.object({
  email: z.string().email("Invalid email address"),
});

const resetPasswordSchema = z.object({
  password: z.string().min(6, "Password must be at least 6 characters"),
  confirmPassword: z.string().min(6, "Password must be at least 6 characters"),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

type LoginForm = z.infer<typeof loginSchema>;
type ForgotPasswordForm = z.infer<typeof forgotPasswordSchema>;
type ResetPasswordForm = z.infer<typeof resetPasswordSchema>;

export default function AuthPage() {
  const { user, loginMutation } = useAuth();
  const [activeTab, setActiveTab] = useState("login");
  const [resetEmailSent, setResetEmailSent] = useState(false);
  const { toast } = useToast();

  const loginForm = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
      role: "admin",
    },
  });

  const forgotPasswordForm = useForm<ForgotPasswordForm>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: "",
    },
  });

  const resetPasswordForm = useForm<ResetPasswordForm>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
  });

  // Redirect if already logged in
  if (user) {
    return <Redirect to="/" />;
  }

  const onLogin = (data: LoginForm) => {
    loginMutation.mutate(data);
  };

  const onForgotPassword = async (data: ForgotPasswordForm) => {
    try {
      // Here you would integrate with Supabase Auth resetPassword
      console.log("Reset password for:", data.email);
      setResetEmailSent(true);
      toast({
        title: "Password Reset Email Sent",
        description: "Please check your email for password reset instructions.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to send reset email. Please try again.",
        variant: "destructive",
      });
    }
  };

  const onResetPassword = async (data: ResetPasswordForm) => {
    try {
      // Here you would integrate with Supabase Auth updatePassword
      console.log("Reset password:", data.password);
      toast({
        title: "Password Updated",
        description: "Your password has been successfully updated.",
      });
      setActiveTab("login");
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update password. Please try again.",
        variant: "destructive",
      });
    }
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
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="login" data-testid="tab-login">Login</TabsTrigger>
                <TabsTrigger value="forgot-password" data-testid="tab-forgot-password">Forgot</TabsTrigger>
                <TabsTrigger value="reset-password" data-testid="tab-reset-password">Reset</TabsTrigger>
              </TabsList>
              
              <TabsContent value="login" className="space-y-4">
                <div className="text-center mb-4">
                  <p className="text-sm text-muted-foreground mb-3">Select your role to login</p>
                  <div className="flex justify-center space-x-2">
                    <Badge 
                      variant={loginForm.watch("role") === "admin" ? "default" : "outline"}
                      className="cursor-pointer"
                      onClick={() => loginForm.setValue("role", "admin")}
                      data-testid="role-admin"
                    >
                      ADMIN
                    </Badge>
                    <Badge 
                      variant={loginForm.watch("role") === "teacher" ? "default" : "outline"}
                      className="cursor-pointer"
                      onClick={() => loginForm.setValue("role", "teacher")}
                      data-testid="role-teacher"
                    >
                      TEACHER
                    </Badge>
                    <Badge 
                      variant={loginForm.watch("role") === "student" ? "default" : "outline"}
                      className="cursor-pointer"
                      onClick={() => loginForm.setValue("role", "student")}
                      data-testid="role-student"
                    >
                      STUDENT
                    </Badge>
                  </div>
                </div>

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
                    <Input
                      id="login-password"
                      type="password"
                      placeholder="Enter your password"
                      data-testid="input-password"
                      {...loginForm.register("password")}
                    />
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

                <div className="text-center">
                  <Button
                    variant="link"
                    onClick={() => setActiveTab("forgot-password")}
                    data-testid="link-forgot-password"
                  >
                    Forgot your password?
                  </Button>
                </div>
              </TabsContent>
              
              <TabsContent value="forgot-password" className="space-y-4">
                <div className="flex items-center space-x-2 mb-4">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setActiveTab("login");
                      setResetEmailSent(false);
                    }}
                    data-testid="button-back-to-login"
                  >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back to Login
                  </Button>
                </div>

                {resetEmailSent ? (
                  <div className="text-center space-y-4">
                    <div className="w-16 h-16 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center mx-auto">
                      <Mail className="w-8 h-8 text-green-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg">Check your email</h3>
                      <p className="text-sm text-muted-foreground mt-2">
                        We've sent a password reset link to your email address.
                      </p>
                    </div>
                    <Button
                      variant="outline"
                      onClick={() => setResetEmailSent(false)}
                      data-testid="button-send-another"
                    >
                      Send another email
                    </Button>
                  </div>
                ) : (
                  <form onSubmit={forgotPasswordForm.handleSubmit(onForgotPassword)} className="space-y-4">
                    <div className="text-center mb-4">
                      <h3 className="font-semibold">Forgot your password?</h3>
                      <p className="text-sm text-muted-foreground mt-1">
                        Enter your email address and we'll send you a reset link.
                      </p>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="forgot-email">Email</Label>
                      <Input
                        id="forgot-email"
                        type="email"
                        placeholder="Enter your email"
                        data-testid="input-forgot-email"
                        {...forgotPasswordForm.register("email")}
                      />
                      {forgotPasswordForm.formState.errors.email && (
                        <p className="text-sm text-destructive">{forgotPasswordForm.formState.errors.email.message}</p>
                      )}
                    </div>
                    <Button 
                      type="submit" 
                      className="w-full"
                      data-testid="button-send-reset"
                    >
                      Send Reset Link
                    </Button>
                  </form>
                )}
              </TabsContent>

              <TabsContent value="reset-password" className="space-y-4">
                <div className="flex items-center space-x-2 mb-4">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setActiveTab("login")}
                    data-testid="button-back-from-reset"
                  >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back to Login
                  </Button>
                </div>

                <form onSubmit={resetPasswordForm.handleSubmit(onResetPassword)} className="space-y-4">
                  <div className="text-center mb-4">
                    <h3 className="font-semibold">Set new password</h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      Enter your new password below.
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="new-password">New Password</Label>
                    <Input
                      id="new-password"
                      type="password"
                      placeholder="Enter new password"
                      data-testid="input-new-password"
                      {...resetPasswordForm.register("password")}
                    />
                    {resetPasswordForm.formState.errors.password && (
                      <p className="text-sm text-destructive">{resetPasswordForm.formState.errors.password.message}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="confirm-password">Confirm Password</Label>
                    <Input
                      id="confirm-password"
                      type="password"
                      placeholder="Confirm new password"
                      data-testid="input-confirm-password"
                      {...resetPasswordForm.register("confirmPassword")}
                    />
                    {resetPasswordForm.formState.errors.confirmPassword && (
                      <p className="text-sm text-destructive">{resetPasswordForm.formState.errors.confirmPassword.message}</p>
                    )}
                  </div>
                  <Button 
                    type="submit" 
                    className="w-full"
                    data-testid="button-update-password"
                  >
                    Update Password
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>

      {/* Right side - Hero section */}
      <div className="hidden lg:flex flex-1 bg-primary relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary to-primary/80"></div>
        <div className="relative z-10 flex flex-col justify-center p-12 text-primary-foreground">
          <h1 className="text-4xl font-bold mb-6">
            Streamline Your School Management
          </h1>
          <p className="text-lg mb-8 opacity-90">
            Comprehensive ERP solution for modern educational institutions. 
            Manage students, teachers, courses, and more in one unified platform.
          </p>
          
          <div className="grid grid-cols-2 gap-6">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-primary-foreground/20 rounded-lg flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-semibold">Student Management</h3>
                <p className="text-sm opacity-80">Complete student lifecycle</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-primary-foreground/20 rounded-lg flex items-center justify-center">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-semibold">Course Planning</h3>
                <p className="text-sm opacity-80">Academic curriculum management</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-primary-foreground/20 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-semibold">Analytics</h3>
                <p className="text-sm opacity-80">Data-driven insights</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-primary-foreground/20 rounded-lg flex items-center justify-center">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-semibold">Assessment Tools</h3>
                <p className="text-sm opacity-80">Comprehensive evaluation</p>
              </div>
            </div>
          </div>

          <div className="mt-12 p-4 bg-primary-foreground/10 rounded-lg">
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