// client/src/pages/reset-method-selection.tsx
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { GraduationCap, Mail, MessageSquare, ArrowLeft, Phone, AtSign } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

const resetMethodSchema = z.object({
  identifier: z.string().min(1, "Please enter an email or phone number"),
  method: z.enum(["email", "sms"], {
    required_error: "Please select a reset method",
  }),
});

type ResetMethodForm = z.infer<typeof resetMethodSchema>;

export default function ResetMethodSelectionPage() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [selectedMethod, setSelectedMethod] = useState<"email" | "sms" | null>(null);

  const resetMethodForm = useForm<ResetMethodForm>({
    resolver: zodResolver(resetMethodSchema),
    defaultValues: {
      identifier: "",
      method: "email",
    },
  });

  const resetMethodMutation = useMutation({
    mutationFn: async (data: ResetMethodForm) => {
      const endpoint = data.method === "email" ? "/api/forgot-password" : "/api/request-otp";
      const payload = data.method === "email"
        ? { email: data.identifier }
        : { phone: data.identifier };

      const res = await apiRequest("POST", endpoint, payload);
      return res.json();
    },
    onSuccess: (data, variables) => {
      toast({
        title: variables.method === "email" ? "Reset link sent!" : "OTP sent!",
        description: variables.method === "email"
          ? "Check your email for password reset instructions."
          : "Check your phone for the OTP code.",
      });

      // Redirect to appropriate reset page
      if (variables.method === "email") {
        setLocation("/reset-password-email-sent");
      } else {
        setLocation(`/reset-password-sms?phone=${encodeURIComponent(variables.identifier)}`);
      }
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to send reset code. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: ResetMethodForm) => {
    resetMethodMutation.mutate(data);
  };

  const handleMethodSelect = (method: "email" | "sms") => {
    setSelectedMethod(method);
    resetMethodForm.setValue("method", method);
    resetMethodForm.setValue("identifier", "");
  };

  const watchedMethod = resetMethodForm.watch("method");
  const watchedIdentifier = resetMethodForm.watch("identifier");

  // Validate identifier based on method
  const isValidEmail = (email: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const isValidPhone = (phone: string) => {
    return /^\d{10,15}$/.test(phone.replace(/[^\d]/g, ''));
  };

  const isIdentifierValid = watchedMethod === "email"
    ? isValidEmail(watchedIdentifier)
    : isValidPhone(watchedIdentifier);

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
            <CardTitle className="text-xl">Choose reset method</CardTitle>
            <CardDescription>
              Select how you'd like to reset your password. We'll send you a secure code to verify your identity.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Method Selection */}
            <div className="space-y-3">
              <Label>Reset Method</Label>
              <div className="grid grid-cols-2 gap-3">
                <Button
                  type="button"
                  variant={watchedMethod === "email" ? "default" : "outline"}
                  className="h-auto p-4 flex flex-col items-center space-y-2"
                  onClick={() => handleMethodSelect("email")}
                >
                  <AtSign className="w-6 h-6" />
                  <span className="text-sm font-medium">Email</span>
                  <span className="text-xs opacity-75">Reset via email link</span>
                </Button>

                <Button
                  type="button"
                  variant={watchedMethod === "sms" ? "default" : "outline"}
                  className="h-auto p-4 flex flex-col items-center space-y-2"
                  onClick={() => handleMethodSelect("sms")}
                >
                  <Phone className="w-6 h-6" />
                  <span className="text-sm font-medium">SMS</span>
                  <span className="text-xs opacity-75">Reset via phone OTP</span>
                </Button>
              </div>
            </div>

            {/* Identifier Input */}
            {watchedMethod && (
              <form onSubmit={resetMethodForm.handleSubmit(onSubmit)} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="identifier">
                    {watchedMethod === "email" ? "Email Address" : "Phone Number"}
                  </Label>
                  <Input
                    id="identifier"
                    type={watchedMethod === "email" ? "email" : "tel"}
                    placeholder={
                      watchedMethod === "email"
                        ? "Enter your email address"
                        : "Enter your phone number"
                    }
                    {...resetMethodForm.register("identifier")}
                    className="w-full"
                  />
                  {resetMethodForm.formState.errors.identifier && (
                    <p className="text-sm text-destructive">
                      {resetMethodForm.formState.errors.identifier.message}
                    </p>
                  )}
                </div>

                <Button
                  type="submit"
                  className="w-full"
                  disabled={resetMethodMutation.isPending || !isIdentifierValid}
                >
                  {resetMethodMutation.isPending
                    ? "Sending..."
                    : watchedMethod === "email"
                    ? "Send Reset Link"
                    : "Send OTP"
                  }
                </Button>
              </form>
            )}

            <div className="mt-6 text-center">
              <Link href="/forgot-password">
                <Button variant="link" className="text-sm">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to forgot password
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
            Password Reset Options
          </h1>
          <p className="text-lg mb-8 opacity-90">
            Choose the method that works best for you. Both options are secure and will help you regain access to your account.
          </p>

          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                <Mail className="w-4 h-4 text-blue-600" />
              </div>
              <div>
                <h3 className="font-semibold">Email Reset</h3>
                <p className="text-sm opacity-80">Secure link sent to your email address</p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                <MessageSquare className="w-4 h-4 text-green-600" />
              </div>
              <div>
                <h3 className="font-semibold">SMS Reset</h3>
                <p className="text-sm opacity-80">One-time code sent to your phone</p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                <GraduationCap className="w-4 h-4 text-purple-600" />
              </div>
              <div>
                <h3 className="font-semibold">SchoolPilot Security</h3>
                <p className="text-sm opacity-80">All reset codes expire for your safety</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
