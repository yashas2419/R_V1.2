// client/src/pages/reset-password-email-sent.tsx
import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { GraduationCap, Mail, ArrowLeft, Clock } from "lucide-react";

export default function ResetPasswordEmailSentPage() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-background flex">
      {/* Left side - Success Message */}
      <div className="flex-1 flex items-center justify-center p-8">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
              <Mail className="w-8 h-8 text-green-600" />
            </div>
            <CardTitle className="text-2xl">Check your email</CardTitle>
            <CardDescription>
              We've sent password reset instructions to your email address.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground text-center">
              If you don't see the email in your inbox, please check your spam folder.
              The reset link will expire in 1 hour.
            </p>

            <div className="space-y-3">
              <Button
                onClick={() => setLocation("/reset-method-selection")}
                variant="outline"
                className="w-full"
              >
                Send another reset code
              </Button>

              <Button
                onClick={() => setLocation("/auth")}
                className="w-full"
              >
                Back to login
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Right side - Info */}
      <div className="hidden lg:flex flex-1 bg-white relative overflow-hidden">
        <div className="relative z-10 flex flex-col justify-center p-12 text-black">
          <h1 className="text-4xl font-bold mb-6">
            Email Sent Successfully
          </h1>
          <p className="text-lg mb-8 opacity-90">
            Password reset instructions have been sent to your email. Click the link in the email to reset your password.
          </p>

          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                <Mail className="w-4 h-4 text-blue-600" />
              </div>
              <div>
                <h3 className="font-semibold">Email Instructions</h3>
                <p className="text-sm opacity-80">Follow the link in your email to reset your password</p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                <GraduationCap className="w-4 h-4 text-green-600" />
              </div>
              <div>
                <h3 className="font-semibold">SchoolPilot Support</h3>
                <p className="text-sm opacity-80">Contact your administrator if you need help</p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
                <Clock className="w-4 h-4 text-orange-600" />
              </div>
              <div>
                <h3 className="font-semibold">Time Sensitive</h3>
                <p className="text-sm opacity-80">Reset links expire in 1 hour for security</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
