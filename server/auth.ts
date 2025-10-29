import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { Express } from "express";
import session from "express-session";
import { scrypt, randomBytes, timingSafeEqual } from "crypto";
import bcrypt from "bcryptjs";
import { promisify } from "util";
import { storage } from "./storage";
import { altStorage } from "./alt-storage";
import { User as SelectUser } from "@shared/schema";
import { PasswordResetService } from './password-reset-service.js';
import { emailService } from './email-service.js';

declare global {
  namespace Express {
    interface User extends SelectUser {}
  }
}

const scryptAsync = promisify(scrypt);

async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

async function comparePasswords(supplied: string, stored: string) {
  // If stored hash is in scrypt format (has a dot with salt), use scrypt compare
  if (stored.includes(".")) {
    try {
      const [hashed, salt] = stored.split(".");
      if (!hashed || !salt) {
        // Not a valid scrypt format, fall back to bcrypt
        return await bcrypt.compare(supplied, stored);
      }
      const hashedBuf = Buffer.from(hashed, "hex");
      const suppliedBuf = (await scryptAsync(supplied, salt, 64)) as Buffer;

      // Check if buffers have the same length before comparison
      if (hashedBuf.length !== suppliedBuf.length) {
        // Buffer lengths don't match, this might be corrupted data
        // Fall back to bcrypt comparison
        return await bcrypt.compare(supplied, stored);
      }

      return timingSafeEqual(hashedBuf, suppliedBuf);
    } catch (error) {
      // If scrypt comparison fails for any reason, fall back to bcrypt
      console.warn("Scrypt comparison failed, falling back to bcrypt:", error);
      return await bcrypt.compare(supplied, stored);
    }
  }
  // Otherwise assume bcrypt hash
  return await bcrypt.compare(supplied, stored);
}

export function setupAuth(app: Express) {
  const sessionSettings: session.SessionOptions = {
    secret: process.env.SESSION_SECRET || "fallback-secret-key-change-in-production",
    resave: false,
    saveUninitialized: false,
    store: storage.sessionStore,
    cookie: {
      secure: process.env.NODE_ENV === "production",
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
    },
  };

  app.set("trust proxy", 1);
  app.use(session(sessionSettings));
  app.use(passport.initialize());
  app.use(passport.session());

  passport.use(
    new LocalStrategy(
      {
        usernameField: "email",
        passwordField: "password",
      },
      async (email, password, done) => {
        try {
          const user = await storage.getUserByEmail(email);
          if (!user || !(await comparePasswords(password, user.password))) {
            return done(null, false, { message: "Invalid email or password" });
          }
          if (!user.isActive) {
            return done(null, false, { message: "Account is deactivated" });
          }
          return done(null, user);
        } catch (error) {
          return done(error);
        }
      }
    ),
  );

  passport.serializeUser((user, done) => done(null, user.id));
  passport.deserializeUser(async (id: string, done) => {
    try {
      const user = await storage.getUser(id);
      if (!user) {
        return done(null, false);
      }
      done(null, user);
    } catch (error) {
      console.error("Error deserializing user:", error);
      done(error);
    }
  });

  app.post("/api/register", async (req, res, next) => {
    try {
      const { email, username, password, firstName, lastName, role } = req.body;
      
      // Check if user already exists
      const existingUserByEmail = await storage.getUserByEmail(email);
      if (existingUserByEmail) {
        return res.status(400).json({ message: "Email already exists" });
      }

      const existingUserByUsername = await storage.getUserByUsername(username);
      if (existingUserByUsername) {
        return res.status(400).json({ message: "Username already exists" });
      }

      const user = await storage.createUser({
        email,
        username,
        password: await hashPassword(password),
        firstName,
        lastName,
        role: role || "student",
        isActive: true,
      });

      req.login(user, (err) => {
        if (err) return next(err);
        res.status(201).json({
          id: user.id,
          email: user.email,
          username: user.username,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
          isActive: user.isActive,
        });
      });
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/login", (req, res, next) => {
    passport.authenticate("local", (err: any, user: SelectUser, info: any) => {
      if (err) return next(err);
      if (!user) {
        return res.status(401).json({ message: info?.message || "Authentication failed" });
      }

      // Validate user object before proceeding
      if (!user || typeof user !== 'object') {
        return res.status(500).json({ message: "User data is invalid" });
      }

      req.login(user, (err) => {
        if (err) return next(err);

        console.log("Login successful for user:", {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
          isActive: user.isActive
        });

        // Determine redirect URL based on user role
        let redirectUrl = "/";
        switch (user.role) {
          case "admin":
            redirectUrl = "/";  // Admin users stay on main dashboard
            break;
          case "teacher":
            redirectUrl = "/teacher";
            break;
          case "student":
            redirectUrl = "/student";
            break;
          default:
            redirectUrl = "/";
        }

        res.status(200).json({
          user: {
            id: user.id,
            email: user.email,
            username: user.username,
            firstName: user.firstName || "",
            lastName: user.lastName || "",
            role: user.role,
            isActive: user.isActive,
          },
          redirectUrl: redirectUrl,
        });
      });
    })(req, res, next);
  });


  app.post("/api/logout", (req, res) => {
    console.log('Server logout endpoint called');
    console.log('User before logout:', req.user);

    req.logout((err) => {
      if (err) {
        console.error('Passport logout error:', err);
        return res.status(500).json({ message: "Logout failed" });
      }

      console.log('Passport logout successful');

      req.session.destroy((err) => {
        if (err) {
          console.error('Session destroy error:', err);
          return res.status(500).json({ message: "Session destruction failed" });
        }

        console.log('Session destroyed successfully');

        res.clearCookie('connect.sid');
        console.log('Cookies cleared');

        res.json({ message: "Logged out successfully" });
      });
    });
  });

  app.get("/api/user", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const user = req.user as SelectUser;

    // Validate user object
    if (!user || typeof user !== 'object') {
      return res.status(500).json({ message: "User session is invalid" });
    }

    // Get additional data based on role
    let additionalData = {};

    if (user.role === "teacher") {
      // For teachers, include their teacher profile data
      try {
        console.log('Fetching teacher data for user ID:', user.id, 'Role:', user.role);
        const teacherData = await altStorage.getTeacherByUserId(user.id);
        console.log('Teacher data fetched for user:', user.id, 'Data:', JSON.stringify(teacherData, null, 2));
        if (teacherData) {
          additionalData = { teacher: teacherData };
          console.log('Teacher data added to response:', JSON.stringify(additionalData, null, 2));
        } else {
          console.log('No teacher data found for user:', user.id);
          console.log('This user has role "teacher" but no teacher profile in the database');
        }
      } catch (error) {
        console.error("Error fetching teacher data:", error);
        // Continue without teacher data - don't fail the request
      }
    }

    res.json({
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        role: user.role,
        isActive: user.isActive,
        ...additionalData,
      }
    });
  });

  // Forgot Password endpoint
  app.post("/api/forgot-password", async (req, res) => {
    try {
      const { email } = req.body;

      if (!email) {
        return res.status(400).json({ message: "Email is required" });
      }

      const result = await PasswordResetService.requestPasswordReset(email);
      res.json({ message: result.message });

    } catch (error) {
      console.error('Forgot password error:', error);
      res.status(500).json({ message: "An error occurred while processing your request" });
    }
  });

  // Reset Password endpoint
  app.post("/api/reset-password", async (req, res) => {
    try {
      const { token, newPassword } = req.body;

      if (!token || !newPassword) {
        return res.status(400).json({ message: "Token and new password are required" });
      }

      // Validate password strength
      if (newPassword.length < 8) {
        return res.status(400).json({ message: "Password must be at least 8 characters long" });
      }

      const result = await PasswordResetService.resetPassword(token, newPassword);

      if (!result.success) {
        return res.status(400).json({ message: result.message });
      }

      res.json({ message: result.message });

    } catch (error) {
      console.error('Reset password error:', error);
      res.status(500).json({ message: "An error occurred while resetting your password" });
    }
  });

  // Validate reset token endpoint (for frontend)
  app.get("/api/validate-reset-token", async (req, res) => {
    try {
      const { token } = req.query;

      if (!token || typeof token !== 'string') {
        return res.status(400).json({ valid: false });
      }

      const result = await PasswordResetService.validateResetToken(token);
      res.json(result);

    } catch (error) {
      console.error('Token validation error:', error);
      res.status(500).json({ valid: false });
    }
  });

  // Request OTP for password reset
  app.post("/api/request-otp", async (req, res) => {
    try {
      const { phone } = req.body;
      if (!phone) {
        return res.status(400).json({ message: "Phone number is required" });
      }

      const result = await PasswordResetService.requestOtp(phone);
      res.json(result);

    } catch (error) {
      console.error('OTP request error:', error);
      res.status(500).json({ message: "An error occurred while processing your request" });
    }
  });

  // Verify OTP endpoint
  app.post("/api/verify-otp", async (req, res) => {
    try {
      const { phone, otp } = req.body;

      if (!phone || !otp) {
        return res.status(400).json({ success: false, message: "Phone and OTP are required" });
      }

      // Verify OTP using the existing OtpService
      const { OtpService } = await import('./otp-service.js');
      const { valid, userId } = await OtpService.verifyOtp(phone, otp);

      if (!valid) {
        return res.status(400).json({ success: false, message: "Invalid or expired OTP" });
      }

      res.json({
        success: true,
        message: "OTP verified successfully",
        userId: userId
      });

    } catch (error) {
      console.error('OTP verification error:', error);
      res.status(500).json({ success: false, message: "An error occurred while verifying OTP" });
    }
  });
  app.post("/api/reset-password-with-otp", async (req, res) => {
    try {
      const { phone, otp, newPassword } = req.body;

      if (!phone || !otp || !newPassword) {
        return res.status(400).json({ message: "Phone, OTP and new password are required" });
      }

      if (newPassword.length < 8) {
        return res.status(400).json({ message: "Password must be at least 8 characters long" });
      }

      const result = await PasswordResetService.resetPasswordWithOtp(phone, otp, newPassword);
      res.json(result);

    } catch (error) {
      console.error('Reset password with OTP error:', error);
      res.status(500).json({ message: "An error occurred while resetting your password" });
    }
  });
}
