// server/sms-service.ts
import { Vonage } from '@vonage/server-sdk';

class SmsService {
  private static vonage: Vonage;

  // Initialize Vonage client
  static initialize() {
    if (!this.vonage) {
      this.vonage = new Vonage({
        apiKey: process.env.VONAGE_API_KEY || "45650707",
        apiSecret: process.env.VONAGE_API_SECRET || "YOUR_VONAGE_API_SECRET"
      });
    }
  }

  // Send OTP via SMS
  static async sendOtp(phone: string, otp: string): Promise<boolean> {
    try {
      this.initialize();

      const from = "SchoolPilot";
      const to = phone.startsWith('+') ? phone : `+91${phone}`; // Assuming Indian numbers, adjust as needed
      const text = `Your SchoolPilot password reset OTP is: ${otp}. This code will expire in 10 minutes. Do not share this code with anyone.`;

      const response = await this.vonage.sms.send({ to, from, text });

      console.log('SMS sent successfully:', response);

      // Check if SMS was sent successfully
      if (response.messages && response.messages[0] && response.messages[0].status === '0') {
        return true;
      } else {
        console.error('SMS sending failed:', response);
        return false;
      }
    } catch (error) {
      console.error('Error sending SMS:', error);
      return false;
    }
  }

  // Send password reset notification via SMS
  static async sendPasswordResetNotification(phone: string, resetCode: string): Promise<boolean> {
    try {
      this.initialize();

      const from = "SchoolPilot";
      const to = phone.startsWith('+') ? phone : `+91${phone}`;
      const text = `Your SchoolPilot password reset code is: ${resetCode}. Use this code to reset your password. This code will expire in 1 hour.`;

      const response = await this.vonage.sms.send({ to, from, text });

      console.log('Password reset SMS sent successfully:', response);

      if (response.messages && response.messages[0] && response.messages[0].status === '0') {
        return true;
      } else {
        console.error('Password reset SMS sending failed:', response);
        return false;
      }
    } catch (error) {
      console.error('Error sending password reset SMS:', error);
      return false;
    }
  }
}

export { SmsService };
