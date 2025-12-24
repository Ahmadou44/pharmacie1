import { Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { AuthenticatedRequest } from '../types';

const JWT_SECRET = process.env.JWT_SECRET || 'your_jwt_secret_key';

export const authenticateToken = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    res.status(401).json({ error: 'Access token required' });
    return;
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    req.user = decoded;
    next();
  } catch (err) {
    res.status(403).json({ error: 'Invalid or expired token' });
  }
};

export const authorizeRole = (allowedRoles: string[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user || !allowedRoles.includes(req.user.userType)) {
      res.status(403).json({ error: 'Insufficient permissions' });
      return;
    }
    next();
  };
};

export const generateToken = (userId: string, email: string, userType: string) => {
  return jwt.sign(
    { id: userId, email, userType },
    JWT_SECRET,
    { expiresIn: (process.env.JWT_EXPIRY as any) || '1h' }
  ) as string;
};

export const generateRefreshToken = (userId: string) => {
  const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'your_refresh_secret_key';
  return jwt.sign(
    { id: userId },
    REFRESH_SECRET,
    { expiresIn: (process.env.JWT_REFRESH_EXPIRY as any) || '30d' }
  ) as string;
};
