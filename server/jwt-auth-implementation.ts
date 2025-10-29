// Enhanced JWT Auth with refresh tokens (Production Ready)

// server/jwt-auth.ts
import jwt from 'jsonwebtoken';
import { Request, Response } from 'express';
import { sql } from 'drizzle-orm';
import { pgTable, uuid, text, timestamp } from 'drizzle-orm/pg-core';
import { users, refreshTokens } from '@shared/schema';
import { db } from './db';
import { eq, and } from 'drizzle-orm';
import { randomUUID } from 'crypto';

const JWT_SECRET = process.env.JWT_SECRET || 'your-jwt-secret-key';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'your-refresh-secret-key';

interface JWTPayload {
  userId: string;
  email: string;
  role: string;
  iat?: number;
  exp?: number;
}

interface RefreshTokenPayload {
  userId: string;
  tokenId: string;
  iat?: number;
  exp?: number;
}

export class JWTAuth {
  // Generate access token (short-lived)
  static generateAccessToken(payload: Omit<JWTPayload, 'iat' | 'exp'>): string {
    return jwt.sign(payload, JWT_SECRET, { expiresIn: '15m' });
  }

  // Generate refresh token (long-lived)
  static generateRefreshToken(payload: Omit<RefreshTokenPayload, 'iat' | 'exp'>): string {
    return jwt.sign(payload, JWT_REFRESH_SECRET, { expiresIn: '7d' });
  }

  // Verify access token
  static verifyAccessToken(token: string): JWTPayload | null {
    try {
      return jwt.verify(token, JWT_SECRET) as JWTPayload;
    } catch (error) {
      return null;
    }
  }

  // Verify refresh token
  static verifyRefreshToken(token: string): RefreshTokenPayload | null {
    try {
      return jwt.verify(token, JWT_REFRESH_SECRET) as RefreshTokenPayload;
    } catch (error) {
      return null;
    }
  }

  // Store refresh token in database
  static async storeRefreshToken(userId: string, tokenId: string, expiresAt: Date) {
    await db
      .insert(refreshTokens)
      .values({
        userId,
        tokenId,
        expiresAt
      })
      .onConflictDoUpdate({
        target: refreshTokens.userId,
        set: {
          tokenId,
          expiresAt
        }
      });
  }

  // Remove refresh token
  static async removeRefreshToken(userId: string) {
    await db
      .delete(refreshTokens)
      .where(eq(refreshTokens.userId, userId));
  }

  // Validate refresh token against database
  static async validateRefreshToken(userId: string, tokenId: string): Promise<boolean> {
    const tokens = await db
      .select()
      .from(refreshTokens)
      .where(
        and(
          eq(refreshTokens.userId, userId),
          eq(refreshTokens.tokenId, tokenId),
          sql`${refreshTokens.expiresAt} > NOW()`
        )
      );
    return tokens.length > 0;
  }

  // Middleware to authenticate requests
  static authenticate = async (req: Request, res: Response, next: any) => {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      return res.status(401).json({ message: 'Access token required' });
    }

    const decoded = JWTAuth.verifyAccessToken(token);
    if (!decoded) {
      return res.status(401).json({ message: 'Invalid or expired access token' });
    }

    // Fetch the full user object from database
    try {
      const userResult = await db
        .select()
        .from(users)
        .where(
          and(
            eq(users.id, decoded.userId),
            eq(users.isActive, true)
          )
        );

      if (userResult.length === 0) {
        return res.status(401).json({ message: 'User not found' });
      }

      // Attach full user object to request
      req.user = userResult[0];
      next();
    } catch (error) {
      return res.status(500).json({ message: 'Database error during authentication' });
    }
  };

  // Refresh token endpoint handler
  static refreshToken = async (req: Request, res: Response) => {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({ message: 'Refresh token required' });
    }

    const decoded = JWTAuth.verifyRefreshToken(refreshToken);
    if (!decoded) {
      return res.status(401).json({ message: 'Invalid refresh token' });
    }

    // Validate against database
    const isValid = await JWTAuth.validateRefreshToken(decoded.userId, decoded.tokenId);
    if (!isValid) {
      return res.status(401).json({ message: 'Refresh token revoked' });
    }

    // Generate new tokens
    const userResult = await db
      .select()
      .from(users)
      .where(
        and(
          eq(users.id, decoded.userId),
          eq(users.isActive, true)
        )
      );

    if (userResult.length === 0) {
      return res.status(401).json({ message: 'User not found' });
    }

    const user = userResult[0];

    const newAccessToken = JWTAuth.generateAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role
    });

    const newTokenId = randomUUID();
    const newRefreshToken = JWTAuth.generateRefreshToken({
      userId: user.id,
      tokenId: newTokenId
    });

    // Store new refresh token
    await JWTAuth.storeRefreshToken(user.id, newTokenId, new Date(Date.now() + 7 * 24 * 60 * 60 * 1000));

    res.json({
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
      user: user
    });
  };
}

// Note: refresh_tokens table is now defined in shared/schema.ts
