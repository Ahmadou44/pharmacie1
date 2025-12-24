import { Router, Request, Response } from 'express';
import { prisma } from '../index';
import { authenticateToken, authorizeRole } from '../middleware/auth.middleware';
import { NotificationService } from '../services/notification.service';

const router = Router();

// Create order
router.post('/', authenticateToken, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const { pharmacyId, items, deliveryType, deliveryAddress, notes } = req.body;

    if (!pharmacyId || !items || items.length === 0) {
      res.status(400).json({ error: 'Missing required fields' });
      return;
    }

    // Calculate total price
    const totalPrice = items.reduce(
      (sum: number, item: any) => sum + item.unitPrice * item.quantity,
      0
    );

    // Create order
    const order = await prisma.order.create({
      data: {
        patientId: userId,
        pharmacyId,
        deliveryType,
        deliveryAddress,
        totalPrice,
        notes,
        items: {
          create: items.map((item: any) => ({
            medicineName: item.medicineName,
            dosage: item.dosage,
            form: item.form,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
          })),
        },
      },
      include: { items: true },
    });

    // Send notification
    await NotificationService.sendPushNotification(
      userId,
      'Commande créée',
      `Votre commande #${order.id.slice(0, 8)} a été créée`,
      'order_status'
    );

    res.status(201).json({
      success: true,
      data: order,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
});

// Get user orders
router.get('/', authenticateToken, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const { status, limit = 20, page = 1 } = req.query;

    const skip = (Number(page) - 1) * Number(limit);

    const where: any = { patientId: userId };
    if (status) {
      where.status = status;
    }

    const orders = await prisma.order.findMany({
      where,
      include: {
        items: true,
        pharmacy: true,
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

// Get order details
router.get('/:orderId', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { orderId } = req.params;

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        items: true,
        pharmacy: true,
        deliveryMission: true,
        payments: true,
      },
    });

    if (!order) {
      res.status(404).json({ error: 'Order not found' });
      return;
    }

    res.status(200).json({
      success: true,
      data: order,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
});

// Update order status
router.put('/:orderId/status', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { orderId } = req.params;
    const { status } = req.body;

    if (!status) {
      res.status(400).json({ error: 'Status required' });
      return;
    }

    const order = await prisma.order.update({
      where: { id: orderId },
      data: { status },
    });

    // Send notification
    await NotificationService.notifyOrderStatus(orderId, status);

    res.status(200).json({
      success: true,
      data: order,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
});

// Cancel order
router.put('/:orderId/cancel', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { orderId } = req.params;

    const order = await prisma.order.update({
      where: { id: orderId },
      data: { status: 'CANCELLED' },
    });

    // Send notification
    await NotificationService.notifyOrderStatus(orderId, 'CANCELLED');

    res.status(200).json({
      success: true,
      data: order,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
});

export default router;
