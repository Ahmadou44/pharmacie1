import bcrypt from 'bcryptjs';
import { prisma } from '../index';
import { LoginCredentials, RegisterData, OAuthData } from '../types';
import { generateToken, generateRefreshToken } from '../middleware/auth.middleware';

export class AuthService {
  // Register new user
  static async register(data: RegisterData) {
    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { email: data.email },
    });

    if (existingUser) {
      throw new Error('User already exists');
    }

    // Hash password
    const passwordHash = await bcrypt.hash(data.password, 10);

    // Create user
    const user = await prisma.user.create({
      data: {
        email: data.email,
        passwordHash,
        firstName: data.firstName,
        lastName: data.lastName,
        phone: data.phone,
        userType: data.userType,
      },
    });

    // Generate tokens
    const accessToken = generateToken(user.id, user.email, user.userType);
    const refreshToken = generateRefreshToken(user.id);

    return {
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        userType: user.userType,
      },
      accessToken,
      refreshToken,
    };
  }

  // Login user
  static async login(credentials: LoginCredentials) {
    const user = await prisma.user.findUnique({
      where: { email: credentials.email },
    });

    if (!user || !user.passwordHash) {
      throw new Error('Invalid credentials');
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(
      credentials.password,
      user.passwordHash
    );

    if (!isPasswordValid) {
      throw new Error('Invalid credentials');
    }

    // Check user status
    if (user.status !== 'ACTIVE') {
      throw new Error('User account is not active');
    }

    // Generate tokens
    const accessToken = generateToken(user.id, user.email, user.userType);
    const refreshToken = generateRefreshToken(user.id);

    return {
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        userType: user.userType,
      },
      accessToken,
      refreshToken,
    };
  }

  // OAuth login/register
  static async oauthLogin(data: OAuthData) {
    // Check if OAuth token exists
    let oauthToken = await prisma.oAuthToken.findUnique({
      where: {
        provider_providerId: {
          provider: data.provider,
          providerId: data.providerId,
        },
      },
      include: { user: true },
    });

    // If OAuth token exists, return user
    if (oauthToken) {
      const user = oauthToken.user;
      const accessToken = generateToken(user.id, user.email, user.userType);
      const refreshToken = generateRefreshToken(user.id);

      return {
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          userType: user.userType,
        },
        accessToken,
        refreshToken,
      };
    }

    // Check if user exists by email
    let user = await prisma.user.findUnique({
      where: { email: data.email },
    });

    // If user doesn't exist, create new user
    if (!user) {
      user = await prisma.user.create({
        data: {
          email: data.email,
          firstName: data.firstName || '',
          lastName: data.lastName || '',
          profileImage: data.profileImage,
          userType: 'PATIENT', // Default to patient
        },
      });
    }

    // Create OAuth token
    oauthToken = await prisma.oAuthToken.create({
      data: {
        userId: user.id,
        provider: data.provider,
        providerId: data.providerId,
        accessToken: data.providerId, // Store provider's access token if available
      },
    });

    const accessToken = generateToken(user.id, user.email, user.userType);
    const refreshToken = generateRefreshToken(user.id);

    return {
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        userType: user.userType,
      },
      accessToken,
      refreshToken,
    };
  }

  // Refresh access token
  static async refreshAccessToken(refreshToken: string) {
    try {
      const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'your_refresh_secret_key';
      const decoded = require('jsonwebtoken').verify(
        refreshToken,
        JWT_REFRESH_SECRET
      ) as any;

      const user = await prisma.user.findUnique({
        where: { id: decoded.id },
      });

      if (!user) {
        throw new Error('User not found');
      }

      const accessToken = generateToken(user.id, user.email, user.userType);

      return { accessToken };
    } catch (err) {
      throw new Error('Invalid refresh token');
    }
  }

  // Logout (invalidate tokens on client side)
  static async logout(userId: string) {
    // In production, you might want to blacklist tokens in Redis
    return { success: true };
  }
}
