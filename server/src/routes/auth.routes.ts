import { Router, Request, Response } from 'express';
import { AuthService } from '../services/auth.service';
import { authenticateToken } from '../middleware/auth.middleware';

const router = Router();

// Register
router.post('/register', async (req: Request, res: Response) => {
  try {
    const { email, password, firstName, lastName, phone, userType } = req.body;

    if (!email || !password || !firstName || !lastName || !userType) {
      res.status(400).json({ error: 'Missing required fields' });
      return;
    }

    const result = await AuthService.register({
      email,
      password,
      firstName,
      lastName,
      phone,
      userType,
    });

    res.status(201).json({
      success: true,
      data: result,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
});

// Login
router.post('/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ error: 'Email and password required' });
      return;
    }

    const result = await AuthService.login({ email, password });

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error: any) {
    res.status(401).json({
      success: false,
      error: error.message,
    });
  }
});

// OAuth Google
router.post('/oauth/google', async (req: Request, res: Response) => {
  try {
    const { provider, providerId, email, firstName, lastName, profileImage } = req.body;

    if (!provider || !providerId || !email) {
      res.status(400).json({ error: 'Missing OAuth data' });
      return;
    }

    const result = await AuthService.oauthLogin({
      provider,
      providerId,
      email,
      firstName,
      lastName,
      profileImage,
    });

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
});

// OAuth Apple
router.post('/oauth/apple', async (req: Request, res: Response) => {
  try {
    const { provider, providerId, email, firstName, lastName } = req.body;

    if (!provider || !providerId || !email) {
      res.status(400).json({ error: 'Missing OAuth data' });
      return;
    }

    const result = await AuthService.oauthLogin({
      provider,
      providerId,
      email,
      firstName,
      lastName,
    });

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
});

// Refresh token
router.post('/refresh', async (req: Request, res: Response) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      res.status(400).json({ error: 'Refresh token required' });
      return;
    }

    const result = await AuthService.refreshAccessToken(refreshToken);

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error: any) {
    res.status(401).json({
      success: false,
      error: error.message,
    });
  }
});

// Logout
router.post('/logout', authenticateToken, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    await AuthService.logout(userId);

    res.status(200).json({
      success: true,
      message: 'Logged out successfully',
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
});

export default router;
