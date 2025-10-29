// client/src/pages/reset-password-otp.tsx
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { OtpVerification } from "@/components/otp-verification";
import { apiRequest } from "@/lib/queryClient";

const phoneSchema = z.object({
  phone: z.string().min(10, "Please enter a valid phone number"),
});

const passwordSchema = z.object({
  password: z.string().min(8, "Password must be at least 8 characters"),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

type PhoneForm = z.infer<typeof phoneSchema>;
type PasswordForm = z.infer<typeof passwordSchema>;

export default function ResetPasswordOtpPage() {
  const [step, setStep] = useState<"phone" | "otp" | "password">("phone");
  const [phone, setPhone] = useState("");
  const [verifiedOtp, setVerifiedOtp] = useState("");
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const phoneForm = useForm<PhoneForm>({
    resolver: zodResolver(phoneSchema),
    defaultValues: { phone: "" },
  });

  const passwordForm = useForm<PasswordForm>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });

  const requestOtp = async (phone: string) => {
    try {
      const res = await apiRequest("POST", "/api/request-otp", { phone });
      return await res.json();
    } catch (error) {
      console.error("OTP request error:", error);
      return { success: false, message: "Failed to send OTP" };
    }
  };

  const onPhoneSubmit = async (data: PhoneForm) => {
    const { phone } = data;
    setPhone(phone);
    
    const result = await requestOtp(phone);
    if (result.success) {
      setStep("otp");
      toast({
        title: "OTP Sent",
        description: result.message,
      });
    } else {
      toast({
        title: "Error",
        description: result.message || "Failed to send OTP",
        variant: "destructive",
      });
    }
  };

  const onOtpSuccess = (otp?: string) => {
    setVerifiedOtp(otp || "");
    setStep("password");
  };

  const onPasswordSubmit = async (data: PasswordForm) => {
    try {
      const res = await apiRequest("POST", "/api/reset-password-with-otp", {
        phone,
        otp: verifiedOtp, // Use the verified OTP
        newPassword: data.password,
      });
      
      const result = await res.json();
      
      if (result.success) {
        toast({
          title: "Success",
          description: "Your password has been reset successfully.",
        });
        setLocation("/auth");
      } else {
        throw new Error(result.message || "Failed to reset password");
      }
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to reset password",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold text-center">
            {step === "phone" && "Reset Password"}
            {step === "otp" && "Verify OTP"}
            {step === "password" && "Set New Password"}
          </CardTitle>
          <CardDescription className="text-center">
            {step === "phone" && "Enter your phone number to receive a verification code"}
            {step === "otp" && "Enter the 6-digit code sent to your phone"}
            {step === "password" && "Create a new password for your account"}
          </CardDescription>
        </CardHeader>

        <CardContent>
          {step === "phone" && (
            <Form {...phoneForm}>
              <form onSubmit={phoneForm.handleSubmit(onPhoneSubmit)} className="space-y-4">
                <FormField
                  control={phoneForm.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Phone Number</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Enter your phone number"
                          type="tel"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" className="w-full">
                  Send OTP
                </Button>
              </form>
            </Form>
          )}

          {step === "otp" && (
            <OtpVerification
              phone={phone}
              onSuccess={() => onOtpSuccess()}
              onResend={() => requestOtp(phone)}
              onOtpVerified={(otp) => onOtpSuccess(otp)}
            />
          )}

          {step === "password" && (
            <Form {...passwordForm}>
              <form onSubmit={passwordForm.handleSubmit(onPasswordSubmit)} className="space-y-4">
                <FormField
                  control={passwordForm.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>New Password</FormLabel>
                      <FormControl>
                        <Input
                          type="password"
                          placeholder="Enter new password"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={passwordForm.control}
                  name="confirmPassword"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Confirm New Password</FormLabel>
                      <FormControl>
                        <Input
                          type="password"
                          placeholder="Confirm new password"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" className="w-full">
                  Reset Password
                </Button>
              </form>
            </Form>
          )}

          <div className="mt-4 text-center text-sm">
            Remember your password?{" "}
            <a href="/auth" className="text-primary hover:underline">
              Sign in
            </a>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
