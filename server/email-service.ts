// Email service for sending password reset emails
import nodemailer from 'nodemailer';
import crypto from 'crypto';

class EmailService {
  private transporter: nodemailer.Transporter;

  constructor() {
    console.log('📧 Initializing Email Service...');
    console.log('📧 EMAIL_HOST:', process.env.EMAIL_HOST);
    console.log('📧 EMAIL_PORT:', process.env.EMAIL_PORT);
    console.log('📧 EMAIL_USER:', process.env.EMAIL_USER ? '***configured***' : 'NOT SET');
    console.log('📧 EMAIL_PASS:', process.env.EMAIL_PASS ? '***configured***' : 'NOT SET');

    this.transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.EMAIL_PORT || '587'),
      secure: process.env.EMAIL_SECURE === 'true', // true for 465, false for other ports
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS, // Gmail app password
      },
    });

    // Test connection on startup
    this.verifyConnection().then(success => {
      if (success) {
        console.log('✅ Email service connected successfully');
      } else {
        console.log('❌ Email service connection failed - check your .env configuration');
      }
    });
  }

  // Verify email configuration
  async verifyConnection(): Promise<boolean> {
    try {
      await this.transporter.verify();
      return true;
    } catch (error) {
      console.error('Email service verification failed:', error);
      return false;
    }
  }

  // Send password reset email
  async sendPasswordResetEmail(email: string, resetToken: string, userName: string): Promise<boolean> {
    try {
      const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:5002'}/reset-password?token=${resetToken}`;

      const mailOptions = {
        from: process.env.EMAIL_FROM || 'SchoolPilot <noreply@schoolpilot.local>',
        to: email,
        subject: 'Password Reset - SchoolPilot',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 10px; margin-bottom: 20px;">
              <h1 style="color: white; margin: 0; font-size: 24px; text-align: center;">SchoolPilot</h1>
              <p style="color: white; margin: 10px 0 0 0; text-align: center; opacity: 0.9;">Password Reset Request</p>
            </div>

            <div style="background: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
              <h2 style="color: #333; margin-top: 0;">Hi ${userName},</h2>

              <p style="color: #666; line-height: 1.6;">
                You requested a password reset for your SchoolPilot account. Click the button below to reset your password:
              </p>

              <div style="text-align: center; margin: 30px 0;">
                <a href="${resetUrl}"
                   style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                          color: white;
                          padding: 15px 30px;
                          text-decoration: none;
                          border-radius: 8px;
                          font-weight: bold;
                          display: inline-block;
                          box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);">
                  Reset Password
                </a>
              </div>

              <p style="color: #666; line-height: 1.6;">
                This link will expire in 1 hour for security reasons. If you didn't request this password reset, please ignore this email.
              </p>

              <p style="color: #666; line-height: 1.6;">
                If the button doesn't work, copy and paste this URL into your browser:
                <br>
                <span style="word-break: break-all; color: #667eea;">${resetUrl}</span>
              </p>

              <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">

              <p style="color: #999; font-size: 14px; text-align: center;">
                This is an automated email from SchoolPilot. Please do not reply to this message.
              </p>
            </div>
          </div>
        `,
        text: `
          Hi ${userName},

          You requested a password reset for your SchoolPilot account.

          Click this link to reset your password: ${resetUrl}

          This link will expire in 1 hour.

          If you didn't request this reset, please ignore this email.

          SchoolPilot Team
        `
      };

      await this.transporter.sendMail(mailOptions);
      console.log(`Password reset email sent to: ${email}`);
      return true;
    } catch (error) {
      console.error('Failed to send password reset email:', error);
      return false;
    }
  }

  // Send welcome email (for new users)
  async sendWelcomeEmail(email: string, userName: string, temporaryPassword?: string): Promise<boolean> {
    try {
      const mailOptions = {
        from: process.env.EMAIL_FROM || 'SchoolPilot <noreply@schoolpilot.local>',
        to: email,
        subject: 'Welcome to SchoolPilot',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 10px; margin-bottom: 20px;">
              <h1 style="color: white; margin: 0; font-size: 24px; text-align: center;">Welcome to SchoolPilot</h1>
            </div>

            <div style="background: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
              <h2 style="color: #333; margin-top: 0;">Hi ${userName},</h2>

              <p style="color: #666; line-height: 1.6;">
                Welcome to SchoolPilot! Your account has been created successfully.
              </p>

              ${temporaryPassword ? `
                <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #667eea;">
                  <p style="margin: 0; color: #333; font-weight: bold;">Your temporary password:</p>
                  <p style="margin: 10px 0 0 0; color: #667eea; font-family: monospace; font-size: 18px; font-weight: bold;">${temporaryPassword}</p>
                  <p style="margin: 10px 0 0 0; color: #666; font-size: 14px;">Please change this password after your first login.</p>
                </div>
              ` : ''}

              <div style="text-align: center; margin: 30px 0;">
                <a href="${process.env.FRONTEND_URL || 'http://localhost:5002'}/auth"
                   style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                          color: white;
                          padding: 15px 30px;
                          text-decoration: none;
                          border-radius: 8px;
                          font-weight: bold;
                          display: inline-block;
                          box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);">
                  Login to Your Account
                </a>
              </div>

              <p style="color: #666; line-height: 1.6;">
                If you have any questions, please contact your school administrator.
              </p>

              <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">

              <p style="color: #999; font-size: 14px; text-align: center;">
                SchoolPilot - Modern School Management System
              </p>
            </div>
          </div>
        `
      };

      await this.transporter.sendMail(mailOptions);
      console.log(`Welcome email sent to: ${email}`);
      return true;
    } catch (error) {
      console.error('Failed to send welcome email:', error);
      return false;
    }
  }
}

// Export singleton instance
export const emailService = new EmailService();

// Utility function to generate secure tokens
export function generateSecureToken(): string {
  return crypto.randomBytes(32).toString('hex');
}

// Export for testing
export { EmailService };
