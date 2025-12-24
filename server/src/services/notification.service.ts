import twilio from 'twilio';
import { prisma } from '../index';

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const twilioPhoneNumber = process.env.TWILIO_PHONE_NUMBER;

const client = twilio(accountSid, authToken);

export class NotificationService {
  // Send SMS notification
  static async sendSMS(phoneNumber: string, message: string) {
    if (!accountSid || !authToken || !twilioPhoneNumber) {
      console.warn('Twilio not configured, skipping SMS');
      return { success: false, message: 'Twilio not configured' };
    }

    try {
      const result = await client.messages.create({
        body: message,
        from: twilioPhoneNumber,
        to: phoneNumber,
      });

      console.log(`SMS sent to ${phoneNumber}: ${result.sid}`);
      return { success: true, messageSid: result.sid };
    } catch (error: any) {
      console.error('SMS send error:', error.message);
      return { success: false, error: error.message };
    }
  }

  // Send push notification
  static async sendPushNotification(
    userId: string,
    title: string,
    message: string,
    type: string
  ) {
    try {
      // Save notification to database
      const notification = await prisma.notification.create({
        data: {
          userId,
          title,
          message,
          type,
        },
      });

      // In production, integrate with Firebase Cloud Messaging or similar
      console.log(`Push notification created for user ${userId}`);

      return { success: true, notification };
    } catch (error: any) {
      console.error('Push notification error:', error.message);
      return { success: false, error: error.message };
    }
  }

  // Send order status notification
  static async notifyOrderStatus(orderId: string, status: string) {
    try {
      const order = await prisma.order.findUnique({
        where: { id: orderId },
        include: { patient: true },
      });

      if (!order || !order.patient.phone) {
        throw new Error('Order or patient phone not found');
      }

      const messages: { [key: string]: string } = {
        PENDING: `Votre commande #${orderId.slice(0, 8)} est en attente de confirmation.`,
        CONFIRMED: `Votre commande #${orderId.slice(0, 8)} a été confirmée par la pharmacie.`,
        IN_DELIVERY: `Votre commande est en cours de livraison. Suivez votre livreur en temps réel.`,
        DELIVERED: `Votre commande #${orderId.slice(0, 8)} a été livrée. Merci!`,
        CANCELLED: `Votre commande #${orderId.slice(0, 8)} a été annulée.`,
      };

      const smsMessage = messages[status] || `Statut de votre commande: ${status}`;

      // Send SMS
      await this.sendSMS(order.patient.phone, smsMessage);

      // Send push notification
      await this.sendPushNotification(
        order.patientId,
        'Mise à jour de commande',
        smsMessage,
        'order_status'
      );

      return { success: true };
    } catch (error: any) {
      console.error('Order notification error:', error.message);
      return { success: false, error: error.message };
    }
  }

  // Send delivery tracking notification
  static async notifyDeliveryTracking(
    patientId: string,
    driverName: string,
    eta: number
  ) {
    try {
      const user = await prisma.user.findUnique({
        where: { id: patientId },
      });

      if (!user || !user.phone) {
        throw new Error('User phone not found');
      }

      const message = `${driverName} est en route pour vous livrer. Arrivée estimée: ${eta} min.`;

      // Send SMS
      await this.sendSMS(user.phone, message);

      // Send push notification
      await this.sendPushNotification(
        patientId,
        'Livreur en route',
        message,
        'delivery_tracking'
      );

      return { success: true };
    } catch (error: any) {
      console.error('Delivery tracking notification error:', error.message);
      return { success: false, error: error.message };
    }
  }

  // Send subscription expiry notification
  static async notifySubscriptionExpiry(professionalId: string, daysLeft: number) {
    try {
      const professional = await prisma.professionalProfile.findUnique({
        where: { id: professionalId },
        include: { user: true },
      });

      if (!professional || !professional.user.phone) {
        throw new Error('Professional phone not found');
      }

      const message = `Votre abonnement Fadj Ma expire dans ${daysLeft} jours. Veuillez le renouveler.`;

      // Send SMS
      await this.sendSMS(professional.user.phone, message);

      // Send push notification
      await this.sendPushNotification(
        professional.userId,
        'Renouvellement d\'abonnement',
        message,
        'subscription_expiry'
      );

      return { success: true };
    } catch (error: any) {
      console.error('Subscription notification error:', error.message);
      return { success: false, error: error.message };
    }
  }

  // Get user notifications
  static async getUserNotifications(userId: string, limit: number = 20) {
    try {
      const notifications = await prisma.notification.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: limit,
      });

      return notifications;
    } catch (error: any) {
      console.error('Get notifications error:', error.message);
      throw error;
    }
  }

  // Mark notification as read
  static async markAsRead(notificationId: string) {
    try {
      const notification = await prisma.notification.update({
        where: { id: notificationId },
        data: {
          read: true,
          readAt: new Date(),
        },
      });

      return notification;
    } catch (error: any) {
      console.error('Mark as read error:', error.message);
      throw error;
    }
  }
}
