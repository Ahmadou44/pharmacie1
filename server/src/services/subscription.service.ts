import { prisma } from '../index';
import { SubscriptionData } from '../types';
import { NotificationService } from './notification.service';

// Subscription pricing in FCFA
const SUBSCRIPTION_PLANS = {
  PLAN_3_MONTHS: {
    months: 3,
    basePrice: 45000, // 3 x 15000 for pharmacy
    discount: 0.05, // 5% discount
  },
  PLAN_6_MONTHS: {
    months: 6,
    basePrice: 90000, // 6 x 15000 for pharmacy
    discount: 0.1, // 10% discount
  },
  PLAN_12_MONTHS: {
    months: 12,
    basePrice: 180000, // 12 x 15000 for pharmacy
    discount: 0.2, // 20% discount
  },
};

export class SubscriptionService {
  // Get available subscription plans
  static async getAvailablePlans(professionalType: string) {
    const basePrices: { [key: string]: number } = {
      PHARMACY: 15000,
      DOCTOR: 10000,
      CLINIC: 30000,
    };

    const basePrice = basePrices[professionalType] || 15000;

    const plans = Object.entries(SUBSCRIPTION_PLANS).map(([planKey, plan]) => {
      const totalPrice = basePrice * plan.months;
      const discountedPrice = totalPrice * (1 - plan.discount);

      return {
        id: planKey,
        name: `${plan.months} mois`,
        months: plan.months,
        basePrice: totalPrice,
        discountedPrice: Math.round(discountedPrice),
        discount: Math.round(plan.discount * 100),
        savings: Math.round(totalPrice - discountedPrice),
      };
    });

    return plans;
  }

  // Create subscription
  static async createSubscription(
    professionalId: string,
    data: SubscriptionData
  ) {
    try {
      // Get professional
      const professional = await prisma.professionalProfile.findUnique({
        where: { id: professionalId },
        include: { user: true },
      });

      if (!professional) {
        throw new Error('Professional not found');
      }

      // Get plan details
      const planDetails = SUBSCRIPTION_PLANS[data.plan as keyof typeof SUBSCRIPTION_PLANS];
      if (!planDetails) {
        throw new Error('Invalid subscription plan');
      }

      // Calculate price based on professional type
      const basePrices: { [key: string]: number } = {
        PHARMACY: 15000,
        DOCTOR: 10000,
        CLINIC: 30000,
      };

      const basePrice = basePrices[professional.businessType] || 15000;
      const totalPrice = basePrice * planDetails.months;
      const discountedPrice = totalPrice * (1 - planDetails.discount);

      // Calculate dates
      const startDate = new Date();
      const endDate = new Date();
      endDate.setMonth(endDate.getMonth() + planDetails.months);

      // Create subscription
      const subscription = await prisma.subscription.create({
        data: {
          professionalId,
          plan: data.plan as any,
          price: Math.round(discountedPrice),
          status: 'PENDING',
          startDate,
          endDate,
          autoRenew: data.autoRenew !== false,
        },
      });

      return subscription;
    } catch (error: any) {
      console.error('Create subscription error:', error.message);
      throw error;
    }
  }

  // Activate subscription after payment
  static async activateSubscription(subscriptionId: string) {
    try {
      const subscription = await prisma.subscription.update({
        where: { id: subscriptionId },
        data: {
          status: 'ACTIVE',
        },
      });

      return subscription;
    } catch (error: any) {
      console.error('Activate subscription error:', error.message);
      throw error;
    }
  }

  // Get subscription status
  static async getSubscriptionStatus(professionalId: string) {
    try {
      const subscription = await prisma.subscription.findFirst({
        where: {
          professionalId,
          status: 'ACTIVE',
        },
        orderBy: { endDate: 'desc' },
      });

      if (!subscription) {
        return {
          hasActiveSubscription: false,
          subscription: null,
        };
      }

      const now = new Date();
      const daysLeft = Math.ceil(
        (subscription.endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
      );

      return {
        hasActiveSubscription: true,
        subscription: {
          ...subscription,
          daysLeft,
          expiresAt: subscription.endDate,
        },
      };
    } catch (error: any) {
      console.error('Get subscription status error:', error.message);
      throw error;
    }
  }

  // Renew subscription
  static async renewSubscription(subscriptionId: string, data: SubscriptionData) {
    try {
      const oldSubscription = await prisma.subscription.findUnique({
        where: { id: subscriptionId },
      });

      if (!oldSubscription) {
        throw new Error('Subscription not found');
      }

      // Create new subscription
      const newSubscription = await prisma.subscription.create({
        data: {
          professionalId: oldSubscription.professionalId,
          plan: data.plan as any,
          price: oldSubscription.price,
          status: 'PENDING',
          startDate: new Date(),
          endDate: this.calculateEndDate(data.plan as string),
          autoRenew: data.autoRenew !== false,
        },
      });

      return newSubscription;
    } catch (error: any) {
      console.error('Renew subscription error:', error.message);
      throw error;
    }
  }

  // Check and expire subscriptions
  static async checkExpiredSubscriptions() {
    try {
      const now = new Date();

      // Find expired subscriptions
      const expiredSubscriptions = await prisma.subscription.findMany({
        where: {
          status: 'ACTIVE',
          endDate: {
            lte: now,
          },
        },
        include: { professional: true },
      });

      // Update status to EXPIRED
      for (const subscription of expiredSubscriptions) {
        await prisma.subscription.update({
          where: { id: subscription.id },
          data: { status: 'EXPIRED' },
        });

        // Notify professional
        await NotificationService.notifySubscriptionExpiry(
          subscription.professionalId,
          0
        );
      }

      return expiredSubscriptions;
    } catch (error: any) {
      console.error('Check expired subscriptions error:', error.message);
      throw error;
    }
  }

  // Check subscriptions expiring soon (7 days)
  static async checkExpiringSubscriptions() {
    try {
      const now = new Date();
      const sevenDaysLater = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

      // Find subscriptions expiring in 7 days
      const expiringSubscriptions = await prisma.subscription.findMany({
        where: {
          status: 'ACTIVE',
          endDate: {
            gt: now,
            lte: sevenDaysLater,
          },
        },
        include: { professional: true },
      });

      // Notify professionals
      for (const subscription of expiringSubscriptions) {
        const daysLeft = Math.ceil(
          (subscription.endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
        );

        await NotificationService.notifySubscriptionExpiry(
          subscription.professionalId,
          daysLeft
        );
      }

      return expiringSubscriptions;
    } catch (error: any) {
      console.error('Check expiring subscriptions error:', error.message);
      throw error;
    }
  }

  // Helper: Calculate end date based on plan
  private static calculateEndDate(plan: string): Date {
    const planDetails = SUBSCRIPTION_PLANS[plan as keyof typeof SUBSCRIPTION_PLANS];
    const endDate = new Date();
    endDate.setMonth(endDate.getMonth() + (planDetails?.months || 3));
    return endDate;
  }

  // Get subscription history
  static async getSubscriptionHistory(professionalId: string) {
    try {
      const subscriptions = await prisma.subscription.findMany({
        where: { professionalId },
        orderBy: { createdAt: 'desc' },
      });

      return subscriptions;
    } catch (error: any) {
      console.error('Get subscription history error:', error.message);
      throw error;
    }
  }
}
