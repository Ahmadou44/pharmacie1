import axios from 'axios';
import { prisma } from '../index';
import { PaymentData } from '../types';

export class PaymentService {
  // Process Wave payment
  static async processWavePayment(data: PaymentData) {
    const WAVE_API_KEY = process.env.WAVE_API_KEY;
    const WAVE_API_URL = process.env.WAVE_API_URL || 'https://api.sandbox.wave.com';

    if (!WAVE_API_KEY) {
      throw new Error('Wave API key not configured');
    }

    try {
      // Call Wave API
      const response = await axios.post(
        `${WAVE_API_URL}/graphql`,
        {
          query: `
            mutation {
              sendMoney(input: {
                amount: ${data.amount},
                currency: "XOF",
                recipientPhone: "${data.phoneNumber}"
              }) {
                transaction {
                  id
                  status
                }
              }
            }
          `,
        },
        {
          headers: {
            Authorization: `Bearer ${WAVE_API_KEY}`,
            'Content-Type': 'application/json',
          },
        }
      );

      const transactionId = response.data.data?.sendMoney?.transaction?.id;

      // Save payment record
      const payment = await prisma.payment.create({
        data: {
          orderId: data.orderId,
          subscriptionId: data.subscriptionId,
          amount: data.amount,
          paymentMethod: 'WAVE',
          status: 'COMPLETED',
          transactionId,
        },
      });

      return {
        success: true,
        payment,
        transactionId,
      };
    } catch (error: any) {
      console.error('Wave payment error:', error.message);

      // Save failed payment
      await prisma.payment.create({
        data: {
          orderId: data.orderId,
          subscriptionId: data.subscriptionId,
          amount: data.amount,
          paymentMethod: 'WAVE',
          status: 'FAILED',
        },
      });

      throw new Error('Wave payment failed');
    }
  }

  // Process Orange Money payment
  static async processOrangeMoneyPayment(data: PaymentData) {
    const ORANGE_API_KEY = process.env.ORANGE_MONEY_API_KEY;
    const ORANGE_API_URL = process.env.ORANGE_MONEY_API_URL || 'https://api.orange.com';

    if (!ORANGE_API_KEY) {
      throw new Error('Orange Money API key not configured');
    }

    try {
      // Call Orange Money API
      const response = await axios.post(
        `${ORANGE_API_URL}/payment/v1/transactions`,
        {
          amount: data.amount,
          currency: 'XOF',
          msisdn: data.phoneNumber,
          reference: `FADJMA-${Date.now()}`,
          description: 'Fadj Ma Order Payment',
        },
        {
          headers: {
            Authorization: `Bearer ${ORANGE_API_KEY}`,
            'Content-Type': 'application/json',
          },
        }
      );

      const transactionId = response.data.transactionId;

      // Save payment record
      const payment = await prisma.payment.create({
        data: {
          orderId: data.orderId,
          subscriptionId: data.subscriptionId,
          amount: data.amount,
          paymentMethod: 'ORANGE_MONEY',
          status: 'COMPLETED',
          transactionId,
        },
      });

      return {
        success: true,
        payment,
        transactionId,
      };
    } catch (error: any) {
      console.error('Orange Money payment error:', error.message);

      // Save failed payment
      await prisma.payment.create({
        data: {
          orderId: data.orderId,
          subscriptionId: data.subscriptionId,
          amount: data.amount,
          paymentMethod: 'ORANGE_MONEY',
          status: 'FAILED',
        },
      });

      throw new Error('Orange Money payment failed');
    }
  }

  // Process Free Money payment
  static async processFreeMoney(data: PaymentData) {
    // Free Money integration (similar to Wave/Orange)
    try {
      const payment = await prisma.payment.create({
        data: {
          orderId: data.orderId,
          subscriptionId: data.subscriptionId,
          amount: data.amount,
          paymentMethod: 'FREE_MONEY',
          status: 'PENDING', // Would need actual API integration
          transactionId: `FM-${Date.now()}`,
        },
      });

      return {
        success: true,
        payment,
      };
    } catch (error: any) {
      console.error('Free Money payment error:', error.message);
      throw new Error('Free Money payment failed');
    }
  }

  // Get payment status
  static async getPaymentStatus(paymentId: string) {
    const payment = await prisma.payment.findUnique({
      where: { id: paymentId },
    });

    if (!payment) {
      throw new Error('Payment not found');
    }

    return payment;
  }

  // Webhook handler for payment confirmation
  static async handlePaymentWebhook(provider: string, data: any) {
    try {
      const transactionId = data.transactionId || data.id;

      // Find payment by transaction ID
      const payment = await prisma.payment.findUnique({
        where: { transactionId },
      });

      if (!payment) {
        throw new Error('Payment not found');
      }

      // Update payment status
      const updatedPayment = await prisma.payment.update({
        where: { id: payment.id },
        data: {
          status: data.status === 'SUCCESS' ? 'COMPLETED' : 'FAILED',
        },
      });

      // If payment is completed and order exists, update order status
      if (updatedPayment.status === 'COMPLETED' && updatedPayment.orderId) {
        await prisma.order.update({
          where: { id: updatedPayment.orderId },
          data: { status: 'CONFIRMED' },
        });
      }

      return updatedPayment;
    } catch (error: any) {
      console.error('Webhook error:', error.message);
      throw error;
    }
  }
}
