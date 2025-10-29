// server/otp-service.ts
import { altDb } from './alt-db.js';
import { otpVerification } from '../shared/schema.js';
import { eq, and, gt } from 'drizzle-orm';

export class OtpService {
  // Generate a 6-digit OTP
  static generateOtp(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  // Store OTP in database
  static async storeOtp(userId: string, phone: string): Promise<string> {
    const otp = this.generateOtp();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes expiry

    await altDb.insert(otpVerification).values({
      userId,
      phone,
      otp,
      expiresAt,
      used: false,
    });

    return otp;
  }

  // Verify OTP
  static async verifyOtp(phone: string, otp: string): Promise<{ valid: boolean; userId?: string }> {
    const result = await altDb
      .select()
      .from(otpVerification)
      .where(
        and(
          eq(otpVerification.phone, phone),
          eq(otpVerification.otp, otp),
          eq(otpVerification.used, false),
          gt(otpVerification.expiresAt, new Date())
        )
      )
      .limit(1);

    if (result.length === 0) {
      return { valid: false };
    }

    // Mark OTP as used
    await altDb
      .update(otpVerification)
      .set({ used: true })
      .where(eq(otpVerification.id, result[0].id));

    return { valid: true, userId: result[0].userId };
  }
}
