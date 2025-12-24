import { Router, Request, Response } from 'express';
import { prisma } from '../index';
import { authenticateToken, authorizeRole } from '../middleware/auth.middleware';
import { LocationService } from '../services/location.service';
import { NotificationService } from '../services/notification.service';

const router = Router();

// Get driver missions
router.get('/missions', authenticateToken, async (req: Request, res: Response) => {
  try {
    const driverId = (req as any).user.id;
    const { status, limit = 20, page = 1 } = req.query;

    const skip = (Number(page) - 1) * Number(limit);

    const where: any = { driverId };
    if (status) {
      where.status = status;
    }

    const missions = await prisma.deliveryMission.findMany({
      where,
      include: {
        order: {
          include: { items: true, pharmacy: true },
        },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: Number(limit),
    });

    const total = await prisma.deliveryMission.count({ where });

    res.status(200).json({
      success: true,
      data: missions,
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

// Get mission details
router.get('/:missionId', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { missionId } = req.params;

    const mission = await prisma.deliveryMission.findUnique({
      where: { id: missionId },
      include: {
        order: {
          include: { items: true, pharmacy: true, patient: true },
        },
        driver: true,
      },
    });

    if (!mission) {
      res.status(404).json({ error: 'Mission not found' });
      return;
    }

    res.status(200).json({
      success: true,
      data: mission,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
});

// Accept mission
router.put('/:missionId/accept', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { missionId } = req.params;
    const driverId = (req as any).user.id;

    const mission = await prisma.deliveryMission.update({
      where: { id: missionId },
      data: {
        status: 'ACCEPTED',
        driverId,
      },
    });

    // Update order status
    await prisma.order.update({
      where: { id: mission.orderId },
      data: { status: 'IN_DELIVERY' },
    });

    res.status(200).json({
      success: true,
      data: mission,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
});

// Update mission status
router.put('/:missionId/status', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { missionId } = req.params;
    const { status } = req.body;

    if (!status) {
      res.status(400).json({ error: 'Status required' });
      return;
    }

    const mission = await prisma.deliveryMission.update({
      where: { id: missionId },
      data: { status },
    });

    // Update order status based on mission status
    const orderStatusMap: { [key: string]: string } = {
      PICKUP_IN_PROGRESS: 'IN_DELIVERY',
      PICKED_UP: 'IN_DELIVERY',
      IN_DELIVERY: 'IN_DELIVERY',
      DELIVERED: 'DELIVERED',
      CANCELLED: 'CANCELLED',
    };

    if (orderStatusMap[status]) {
      await prisma.order.update({
        where: { id: mission.orderId },
        data: { status: orderStatusMap[status] },
      });
    }

    // Send notification to patient
    const order = await prisma.order.findUnique({
      where: { id: mission.orderId },
      include: { patient: true },
    });

    if (order) {
      const statusMessages: { [key: string]: string } = {
        ACCEPTED: 'Votre livreur a accepté la mission',
        PICKUP_IN_PROGRESS: 'Votre livreur est en route vers la pharmacie',
        PICKED_UP: 'Votre colis a été récupéré',
        IN_DELIVERY: 'Votre livreur est en route vers vous',
        DELIVERED: 'Votre commande a été livrée',
      };

      if (statusMessages[status]) {
        await NotificationService.sendPushNotification(
          order.patientId,
          'Mise à jour de livraison',
          statusMessages[status],
          'delivery_tracking'
        );
      }
    }

    res.status(200).json({
      success: true,
      data: mission,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
});

// Update driver location
router.post('/:missionId/location', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { missionId } = req.params;
    const { latitude, longitude } = req.body;

    if (!latitude || !longitude) {
      res.status(400).json({ error: 'Latitude and longitude required' });
      return;
    }

    // Update mission location
    const mission = await LocationService.updateDeliveryLocation(
      missionId,
      latitude,
      longitude
    );

    // Broadcast location to patient via WebSocket (handled in index.ts)

    res.status(200).json({
      success: true,
      data: mission,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
});

export default router;
