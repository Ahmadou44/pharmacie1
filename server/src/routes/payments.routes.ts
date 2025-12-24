import { Router, Request, Response } from 'express';
import { PaymentService } from '../services/payment.service';
import { authenticateToken } from '../middleware/auth.middleware';

const router = Router();

// Process payment
router.post('/process', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { orderId, subscriptionId, amount, paymentMethod, phoneNumber } = req.body;

    if (!amount || !paymentMethod) {
      res.status(400).json({ error: 'Missing required fields' });
      return;
    }

    let result;

    switch (paymentMethod) {
      case 'WAVE':
        result = await PaymentService.processWavePayment({
          orderId,
          subscriptionId,
          amount,
          paymentMethod: 'WAVE',
          phoneNumber,
        });
        break;

      case 'ORANGE_MONEY':
        result = await PaymentService.processOrangeMoneyPayment({
          orderId,
          subscriptionId,
          amount,
          paymentMethod: 'ORANGE_MONEY',
          phoneNumber,
        });
        break;

      case 'FREE_MONEY':
        result = await PaymentService.processFreeMoney({
          orderId,
          subscriptionId,
          amount,
          paymentMethod: 'FREE_MONEY',
          phoneNumber,
        });
        break;

      default:
        res.status(400).json({ error: 'Invalid payment method' });
        return;
    }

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

// Get payment status
router.get('/status/:paymentId', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { paymentId } = req.params;

    const payment = await PaymentService.getPaymentStatus(paymentId);

    res.status(200).json({
      success: true,
      data: payment,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
});

// Webhook for payment confirmation (Wave/Orange Money)
router.post('/webhook/:provider', async (req: Request, res: Response) => {
  try {
    const { provider } = req.params;
    const data = req.body;

    const result = await PaymentService.handlePaymentWebhook(provider, data);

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

export default router;
