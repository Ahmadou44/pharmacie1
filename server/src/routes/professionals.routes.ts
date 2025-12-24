import { Router, Request, Response } from 'express';
import { prisma } from '../index';
import { authenticateToken, authorizeRole } from '../middleware/auth.middleware';
import { LocationService } from '../services/location.service';

const router = Router();

// Register professional
router.post('/register', authenticateToken, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const {
      businessName,
      businessType,
      licenseNumber,
      licenseDocumentUrl,
      address,
      city,
      latitude,
      longitude,
      phone,
      website,
    } = req.body;

    if (!businessName || !businessType || !licenseNumber || !address || !city) {
      res.status(400).json({ error: 'Missing required fields' });
      return;
    }

    // Check if professional profile already exists
    const existingProfile = await prisma.professionalProfile.findUnique({
      where: { userId },
    });

    if (existingProfile) {
      res.status(400).json({ error: 'Professional profile already exists' });
      return;
    }

    // Create professional profile
    const profile = await prisma.professionalProfile.create({
      data: {
        userId,
        businessName,
        businessType,
        licenseNumber,
        licenseDocumentUrl,
        address,
        city,
        latitude,
        longitude,
        phone,
        website,
        verifiedByAdmin: false,
      },
    });

    res.status(201).json({
      success: true,
      data: profile,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
});

// Get professional profile
router.get('/:professionalId', async (req: Request, res: Response) => {
  try {
    const { professionalId } = req.params;

    const profile = await prisma.professionalProfile.findUnique({
      where: { id: professionalId },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            phone: true,
            profileImage: true,
          },
        },
        subscriptions: {
          where: { status: 'ACTIVE' },
        },
      },
    });

    if (!profile) {
      res.status(404).json({ error: 'Professional not found' });
      return;
    }

    res.status(200).json({
      success: true,
      data: profile,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
});

// Get nearby pharmacies
router.get('/nearby', async (req: Request, res: Response) => {
  try {
    const { latitude, longitude, radius = 5 } = req.query;

    if (!latitude || !longitude) {
      res.status(400).json({ error: 'Latitude and longitude required' });
      return;
    }

    const pharmacies = await LocationService.getNearbyPharmacies(
      Number(latitude),
      Number(longitude),
      Number(radius)
    );

    res.status(200).json({
      success: true,
      data: pharmacies,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
});

// Update professional profile
router.put('/:professionalId', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { professionalId } = req.params;
    const { businessName, address, city, phone, website, openingHours } = req.body;

    const profile = await prisma.professionalProfile.update({
      where: { id: professionalId },
      data: {
        businessName,
        address,
        city,
        phone,
        website,
        openingHours,
      },
    });

    res.status(200).json({
      success: true,
      data: profile,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
});

// Get professional orders
router.get('/:professionalId/orders', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { professionalId } = req.params;
    const { status, limit = 20, page = 1 } = req.query;

    const skip = (Number(page) - 1) * Number(limit);

    const where: any = { pharmacyId: professionalId };
    if (status) {
      where.status = status;
    }

    const orders = await prisma.order.findMany({
      where,
      include: {
        items: true,
        patient: true,
        deliveryMission: true,
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: Number(limit),
    });

    const total = await prisma.order.count({ where });

    res.status(200).json({
      success: true,
      data: orders,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
});

export default router;
