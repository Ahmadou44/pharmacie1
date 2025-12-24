import { Router, Request, Response } from 'express';
import { prisma } from '../index';
import { authenticateToken } from '../middleware/auth.middleware';
import { SubscriptionService } from '../services/subscription.service';

const router = Router();

// Get available plans
router.get('/plans/:professionalType', async (req: Request, res: Response) => {
  try {
    const { professionalType } = req.params;

    const plans = await SubscriptionService.getAvailablePlans(professionalType);

    res.status(200).json({
      success: true,
      data: plans,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
});

// Create subscription
router.post('/', authenticateToken, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const { plan, autoRenew } = req.body;

    if (!plan) {
      res.status(400).json({ error: 'Plan required' });
      return;
    }

    // Get professional profile
    const professional = await prisma.professionalProfile.findUnique({
      where: { userId },
    });

    if (!professional) {
      res.status(404).json({ error: 'Professional profile not found' });
      return;
    }

    // Create subscription
    const subscription = await SubscriptionService.createSubscription(
      professional.id,
      { plan, autoRenew }
    );

    res.status(201).json({
      success: true,
      data: subscription,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
});

// Get subscription status
router.get('/status', authenticateToken, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;

    // Get professional profile
    const professional = await prisma.professionalProfile.findUnique({
      where: { userId },
    });

    if (!professional) {
      res.status(404).json({ error: 'Professional profile not found' });
      return;
    }

    const status = await SubscriptionService.getSubscriptionStatus(professional.id);

    res.status(200).json({
      success: true,
      data: status,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
});

// Renew subscription
router.post('/renew/:subscriptionId', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { subscriptionId } = req.params;
    const { plan, autoRenew } = req.body;

    if (!plan) {
      res.status(400).json({ error: 'Plan required' });
      return;
    }

    const subscription = await SubscriptionService.renewSubscription(subscriptionId, {
      plan,
      autoRenew,
    });

    res.status(201).json({
      success: true,
      data: subscription,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
});

// Get subscription history
router.get('/history', authenticateToken, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;

    // Get professional profile
    const professional = await prisma.professionalProfile.findUnique({
      where: { userId },
    });

    if (!professional) {
      res.status(404).json({ error: 'Professional profile not found' });
      return;
    }

    const history = await SubscriptionService.getSubscriptionHistory(professional.id);

    res.status(200).json({
      success: true,
      data: history,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
});

export default router;
