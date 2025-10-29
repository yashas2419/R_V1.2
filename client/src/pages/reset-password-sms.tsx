// client/src/pages/reset-password-sms.tsx
import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useLocation, useSearch, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { GraduationCap, Lock, Eye, EyeOff, CheckCircle, MessageSquare, ArrowLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

const smsResetPasswordSchema = z.object({
  otp: z.string().length(6, "OTP must be 6 digits"),
  password: z.string()
    .min(8, "Password must be at least 8 characters")
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, "Password must contain at least one uppercase letter, one lowercase letter, and one number"),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

type SmsResetPasswordForm = z.infer<typeof smsResetPasswordSchema>;

export default function ResetPasswordSmsPage() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const search = useSearch();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [timeLeft, setTimeLeft] = useState(600); // 10 minutes in seconds
  const [canResend, setCanResend] = useState(false);

  // Extract phone from URL
  const urlParams = new URLSearchParams(search);
  const phone = urlParams.get('phone');

  // Timer for OTP expiry
  useEffect(() => {
    if (timeLeft > 0) {
      const timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            setCanResend(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [timeLeft]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const smsResetPasswordForm = useForm<SmsResetPasswordForm>({
    resolver: zodResolver(smsResetPasswordSchema),
    defaultValues: {
      otp: "",
      password: "",
      confirmPassword: "",
    },
  });

  const resetPasswordMutation = useMutation({
    mutationFn: async (data: SmsResetPasswordForm) => {
      const res = await apiRequest("POST", "/api/reset-password-with-otp", {
        phone,
        otp: data.otp,
        newPassword: data.password,
      });
      return res.json();
    },
    onSuccess: () => {
      setIsSuccess(true);
      toast({
        title: "Password reset successful!",
        description: "Your password has been updated. You can now log in with your new password.",
      });

      // Redirect to login after 3 seconds
      setTimeout(() => {
        setLocation("/auth");
      }, 3000);
    },
    onError: (error: any) => {
      toast({
        title: "Reset failed",
        description: error.message || "Failed to reset password. Please check your OTP and try again.",
        variant: "destructive",
      });
    },
  });

  const resendOtpMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/request-otp", { phone });
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: "OTP sent!",
        description: "A new OTP has been sent to your phone number.",
      });
      setTimeLeft(600); // Reset timer
      setCanResend(false);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to resend OTP. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: SmsResetPasswordForm) => {
    resetPasswordMutation.mutate(data);
  };

  const handleResendOtp = () => {
    resendOtpMutation.mutate();
  };

  // Redirect if no phone
  useEffect(() => {
    if (!phone) {
      toast({
        title: "Invalid link",
        description: "Phone number is required. Please request OTP again.",
        variant: "destructive",
      });
      setLocation("/reset-method-selection");
    }
  }, [phone, setLocation, toast]);

  // Show success message
  if (isSuccess) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <CardTitle className="text-xl text-green-600">Password Reset Successful!</CardTitle>
            <CardDescription>
              Your password has been updated successfully. You can now log in with your new password.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground text-center mb-4">
              Redirecting to login page in 3 seconds...
            </p>
            <Button
              onClick={() => setLocation("/auth")}
              className="w-full"
            >
              Go to Login
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex">
      {/* Left side - Form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <Card className="w-full max-w-md">
          <CardHeader className="space-y-1">
            <div className="flex items-center space-x-2 mb-4">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <GraduationCap className="w-5 h-5 text-primary-foreground" />
              </div>
              <CardTitle className="text-2xl">SchoolPilot</CardTitle>
            </div>
            <CardTitle className="text-xl">Reset your password</CardTitle>
            <CardDescription>
              Enter the 6-digit OTP sent to {phone} and your new password.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={smsResetPasswordForm.handleSubmit(onSubmit)} className="space-y-4">
              {/* OTP Input */}
              <div className="space-y-2">
                <Label htmlFor="otp">OTP Code</Label>
                <Input
                  id="otp"
                  type="text"
                  placeholder="Enter 6-digit OTP"
                  maxLength={6}
                  {...smsResetPasswordForm.register("otp")}
                  className="w-full text-center text-lg tracking-widest"
                />
                {smsResetPasswordForm.formState.errors.otp && (
                  <p className="text-sm text-destructive">
                    {smsResetPasswordForm.formState.errors.otp.message}
                  </p>
                )}

                {/* Timer and Resend */}
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">
                    {timeLeft > 0 ? `Expires in ${formatTime(timeLeft)}` : "OTP expired"}
                  </span>
                  {canResend && (
                    <Button
                      type="button"
                      variant="link"
                      size="sm"
                      onClick={handleResendOtp}
                      disabled={resendOtpMutation.isPending}
                      className="p-0 h-auto"
                    >
                      {resendOtpMutation.isPending ? "Sending..." : "Resend OTP"}
                    </Button>
                  )}
                </div>
              </div>

              {/* New Password */}
              <div className="space-y-2">
                <Label htmlFor="password">New Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter new password"
                    {...smsResetPasswordForm.register("password")}
                    className="pr-10"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <Eye className="h-4 w-4 text-muted-foreground" />
                    )}
                  </Button>
                </div>
                {smsResetPasswordForm.formState.errors.password && (
                  <p className="text-sm text-destructive">
                    {smsResetPasswordForm.formState.errors.password.message}
                  </p>
                )}
              </div>

              {/* Confirm Password */}
              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm New Password</Label>
                <div className="relative">
                  <Input
                    id="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Confirm new password"
                    {...smsResetPasswordForm.register("confirmPassword")}
                    className="pr-10"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <Eye className="h-4 w-4 text-muted-foreground" />
                    )}
                  </Button>
                </div>
                {smsResetPasswordForm.formState.errors.confirmPassword && (
                  <p className="text-sm text-destructive">
                    {smsResetPasswordForm.formState.errors.confirmPassword.message}
                  </p>
                )}
              </div>

              {/* Password Requirements */}
              <div className="text-sm text-muted-foreground">
                <p className="font-medium mb-1">Password requirements:</p>
                <ul className="text-xs space-y-1">
                  <li>• At least 8 characters</li>
                  <li>• One uppercase letter</li>
                  <li>• One lowercase letter</li>
                  <li>• One number</li>
                </ul>
              </div>

              <Button
                type="submit"
                className="w-full"
                disabled={resetPasswordMutation.isPending || timeLeft === 0}
              >
                {resetPasswordMutation.isPending ? "Resetting..." : "Reset Password"}
              </Button>
            </form>

            <div className="mt-6 text-center space-y-2">
              <Link href="/reset-method-selection">
                <Button variant="link" className="text-sm">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to reset options
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Right side - Info */}
      <div className="hidden lg:flex flex-1 bg-white relative overflow-hidden">
        <div className="relative z-10 flex flex-col justify-center p-12 text-black">
          <h1 className="text-4xl font-bold mb-6">
            SMS Password Reset
          </h1>
          <p className="text-lg mb-8 opacity-90">
            Enter the 6-digit code sent to your phone and create a new secure password for your SchoolPilot account.
          </p>

          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                <MessageSquare className="w-4 h-4 text-green-600" />
              </div>
              <div>
                <h3 className="font-semibold">SMS Verification</h3>
                <p className="text-sm opacity-80">Secure OTP sent to your registered phone number</p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                <Lock className="w-4 h-4 text-blue-600" />
              </div>
              <div>
                <h3 className="font-semibold">Strong Security</h3>
                <p className="text-sm opacity-80">Your password is encrypted and stored securely</p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                <CheckCircle className="w-4 h-4 text-purple-600" />
              </div>
              <div>
                <h3 className="font-semibold">One-Time Use</h3>
                <p className="text-sm opacity-80">OTP codes can only be used once and expire in 10 minutes</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
