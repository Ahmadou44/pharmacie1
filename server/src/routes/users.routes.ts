import { Router, Request, Response } from 'express';
import { prisma } from '../index';
import { authenticateToken } from '../middleware/auth.middleware';

const router = Router();

// Get user profile
router.get('/profile', authenticateToken, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        userType: true,
        profileImage: true,
        createdAt: true,
      },
    });

    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
});

// Update user profile
router.put('/profile', authenticateToken, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const { firstName, lastName, phone, profileImage } = req.body;

    const user = await prisma.user.update({
      where: { id: userId },
      data: {
        firstName,
        lastName,
        phone,
        profileImage,
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        userType: true,
        profileImage: true,
      },
    });

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
});

// Get user addresses
router.get('/addresses', authenticateToken, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;

    const addresses = await prisma.address.findMany({
      where: { userId },
      orderBy: { isDefault: 'desc' },
    });

    res.status(200).json({
      success: true,
      data: addresses,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
});

// Add address
router.post('/addresses', authenticateToken, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const { label, street, city, postalCode, latitude, longitude, isDefault } = req.body;

    if (!label || !street || !city || !latitude || !longitude) {
      res.status(400).json({ error: 'Missing required fields' });
      return;
    }

    const address = await prisma.address.create({
      data: {
        userId,
        label,
        street,
        city,
        postalCode,
        latitude,
        longitude,
        isDefault: isDefault || false,
      },
    });

    res.status(201).json({
      success: true,
      data: address,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
});

// Update address
router.put('/addresses/:addressId', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { addressId } = req.params;
    const { label, street, city, postalCode, isDefault } = req.body;

    const address = await prisma.address.update({
      where: { id: addressId },
      data: {
        label,
        street,
        city,
        postalCode,
        isDefault,
      },
    });

    res.status(200).json({
      success: true,
      data: address,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
});

// Delete address
router.delete('/addresses/:addressId', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { addressId } = req.params;

    await prisma.address.delete({
      where: { id: addressId },
    });

    res.status(200).json({
      success: true,
      message: 'Address deleted',
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
});

export default router;
