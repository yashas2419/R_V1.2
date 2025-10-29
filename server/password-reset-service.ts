// Password reset service
import crypto from 'crypto';
import { altStorage } from './alt-storage.js';
import { emailService, generateSecureToken } from './email-service.js';
import { passwordResetTokens, users } from '../shared/schema.js';
import { altDb } from './alt-db.js';
import { eq } from 'drizzle-orm';

class PasswordResetService {
  // Request password reset - generates token and sends email
  static async requestPasswordReset(email: string): Promise<{ success: boolean; message: string }> {
    try {
      console.log(`🔄 Password reset requested for: ${email}`);

      // Find user by email
      console.log(`🔍 Looking up user by email...`);
      const user = await altStorage.getUserByEmail(email);
      console.log(`🔍 User lookup result:`, user ? `Found user ${user.id}` : 'User not found');

      if (!user) {
        console.log(`❌ User not found for email: ${email}`);
        // Don't reveal if email exists or not for security
        return { success: true, message: 'If an account with that email exists, a password reset link has been sent.' };
      }

      console.log(`✅ User found: ${user.firstName} ${user.lastName} (ID: ${user.id})`);

      // Check if user is active
      if (!user.isActive) {
        console.log(`❌ User account is deactivated: ${user.id}`);
        return { success: false, message: 'Account is deactivated. Please contact administrator.' };
      }

      // Generate secure token
      const resetToken = generateSecureToken();
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour from now

      console.log(`🔑 Generated reset token, expires at: ${expiresAt}`);

      // Store token in database
      console.log(`💾 Storing token in database...`);
      try {
        await altDb.insert(passwordResetTokens).values({
          userId: user.id,
          token: resetToken,
          expiresAt: expiresAt,
          used: false,
        });
        console.log(`✅ Token stored successfully`);
      } catch (dbError) {
        console.error(`❌ Database error storing token:`, dbError);
        return { success: false, message: 'Database error. Please try again.' };
      }

      // Send email
      const userName = `${user.firstName} ${user.lastName}`;
      console.log(`📧 Sending email to: ${email} for user: ${userName}`);

      try {
        const emailSent = await emailService.sendPasswordResetEmail(email, resetToken, userName);

        if (!emailSent) {
          console.log(`❌ Email sending failed - cleaning up token`);
          // Clean up token if email failed
          await altDb.delete(passwordResetTokens).where(eq(passwordResetTokens.token, resetToken));
          return { success: false, message: 'Failed to send reset email. Please try again.' };
        }

        console.log(`✅ Password reset email sent successfully`);
        return { success: true, message: 'Password reset link has been sent to your email.' };
      } catch (emailError) {
        console.error(`❌ Email service error:`, emailError);
        // Clean up token if email failed
        await altDb.delete(passwordResetTokens).where(eq(passwordResetTokens.token, resetToken));
        return { success: false, message: 'Email service error. Please try again.' };
      }

    } catch (error) {
      console.error('Password reset request error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      const errorStack = error instanceof Error ? error.stack : undefined;
      console.error('Error details:', errorMessage);
      console.error('Error stack:', errorStack);
      return { success: false, message: 'An error occurred. Please try again.' };
    }
  }

  // Request OTP for password reset - generates OTP and sends SMS
  static async requestOtp(phone: string): Promise<{ success: boolean; message: string }> {
    try {
      console.log(`🔄 OTP password reset requested for: ${phone}`);

      // Find user by phone
      console.log(`🔍 Looking up user by phone...`);
      const user = await altStorage.getUserByPhone(phone);
      console.log(`🔍 User lookup result:`, user ? `Found user ${user.id}` : 'User not found');

      if (!user) {
        console.log(`❌ User not found for phone: ${phone}`);
        // Don't reveal if phone exists or not for security
        return { success: true, message: 'If an account with that phone number exists, an OTP has been sent.' };
      }

      console.log(`✅ User found: ${user.firstName} ${user.lastName} (ID: ${user.id})`);

      // Check if user is active
      if (!user.isActive) {
        console.log(`❌ User account is deactivated: ${user.id}`);
        return { success: false, message: 'Account is deactivated. Please contact administrator.' };
      }

      // Generate and store OTP
      const { OtpService } = await import('./otp-service.js');
      const otp = await OtpService.storeOtp(user.id, phone);

      // In development, log the OTP to console
      if (process.env.NODE_ENV !== 'production') {
        console.log(`OTP for ${phone}: ${otp}`);
        return { success: true, message: 'OTP has been sent to your mobile number.' };
      } else {
        // In production, send SMS
        const { SmsService } = await import('./sms-service.js');
        const smsSent = await SmsService.sendOtp(phone, otp);
        if (!smsSent) {
          return { success: false, message: 'Failed to send OTP. Please try again.' };
        }
      }

      return { success: true, message: 'OTP has been sent to your mobile number.' };
    } catch (error) {
      console.error('OTP request error:', error);
      return { success: false, message: 'An error occurred. Please try again.' };
    }
  }

  // Reset password using token
  static async resetPassword(token: string, newPassword: string): Promise<{ success: boolean; message: string }> {
    try {
      // Find valid token
      const [resetToken] = await altDb
        .select()
        .from(passwordResetTokens)
        .where(eq(passwordResetTokens.token, token))
        .limit(1);

      if (!resetToken) {
        return { success: false, message: 'Invalid or expired reset token.' };
      }

      // Check if token is expired
      if (new Date() > resetToken.expiresAt) {
        return { success: false, message: 'Reset token has expired. Please request a new one.' };
      }

      // Check if token was already used
      if (resetToken.used) {
        return { success: false, message: 'This reset token has already been used.' };
      }

      // Hash new password
      const hashedPassword = await this.hashPassword(newPassword);

      // Update user password
      await altStorage.updateUser(resetToken.userId, { password: hashedPassword });

      // Mark token as used
      await altDb
        .update(passwordResetTokens)
        .set({ used: true })
        .where(eq(passwordResetTokens.token, token));

      // Clean up expired tokens (optional maintenance)
      await this.cleanupExpiredTokens();

      return { success: true, message: 'Password has been reset successfully.' };

    } catch (error) {
      console.error('Password reset error:', error);
      return { success: false, message: 'An error occurred while resetting password.' };
    }
  }

  // Reset password using OTP
  static async resetPasswordWithOtp(phone: string, otp: string, newPassword: string): Promise<{ success: boolean; message: string }> {
    try {
      // Verify OTP
      const { OtpService } = await import('./otp-service.js');
      const { valid, userId } = await OtpService.verifyOtp(phone, otp);

      if (!valid || !userId) {
        return { success: false, message: 'Invalid or expired OTP.' };
      }

      // Hash new password
      const hashedPassword = await this.hashPassword(newPassword);

      // Update user password
      await altStorage.updateUser(userId, { password: hashedPassword });

      return { success: true, message: 'Password has been reset successfully.' };
    } catch (error) {
      console.error('Password reset with OTP error:', error);
      return { success: false, message: 'An error occurred. Please try again.' };
    }
  }

  // Validate reset token (for frontend verification)
  static async validateResetToken(token: string): Promise<{ valid: boolean; email?: string }> {
    try {
      const [resetToken] = await altDb
        .select({
          token: passwordResetTokens.token,
          expiresAt: passwordResetTokens.expiresAt,
          used: passwordResetTokens.used,
          user: {
            email: users.email,
            firstName: users.firstName,
            lastName: users.lastName,
          }
        })
        .from(passwordResetTokens)
        .innerJoin(users, eq(passwordResetTokens.userId, users.id))
        .where(eq(passwordResetTokens.token, token))
        .limit(1);

      if (!resetToken) {
        return { valid: false };
      }

      // Check if token is expired or used
      if (new Date() > resetToken.expiresAt || resetToken.used) {
        return { valid: false };
      }

      return {
        valid: true,
        email: resetToken.user.email
      };

    } catch (error) {
      console.error('Token validation error:', error);
      return { valid: false };
    }
  }

  // Clean up expired tokens (maintenance function)
  private static async cleanupExpiredTokens(): Promise<void> {
    try {
      await altDb
        .delete(passwordResetTokens)
        .where(eq(passwordResetTokens.expiresAt, new Date())); // This would need proper SQL for "less than current time"
    } catch (error) {
      console.error('Cleanup error:', error);
    }
  }

  // Password hashing utility (reuse existing implementation)
  private static async hashPassword(password: string): Promise<string> {
    const crypto = await import('crypto');
    const scryptAsync = (await import('util')).promisify(crypto.scrypt);

    const salt = crypto.randomBytes(16).toString("hex");
    const buf = (await scryptAsync(password, salt, 64)) as Buffer;
    return `${buf.toString("hex")}.${salt}`;
  }
}

export { PasswordResetService };
