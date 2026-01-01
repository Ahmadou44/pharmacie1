// WebSocket service - socket.io-client sera installé via npm
// import { io, Socket } from 'socket.io-client';

// Types pour Socket.io
type Socket = any;
type SocketIOClient = any;

const WEBSOCKET_URL = process.env.EXPO_PUBLIC_API_BASE_URL || 'http://localhost:3000';

class WebSocketService {
  private socket: Socket | null = null;
  private listeners: Map<string, Function[]> = new Map();

  /**
   * Connect to WebSocket server
   */
  connect(token: string): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        // socket.io-client sera initialisé après npm install
        console.log('[WebSocket] Connecting to', WEBSOCKET_URL);
        
        // Mock implementation pour développement
        this.socket = {
          id: 'mock_socket_' + Date.now(),
          connected: true,
          on: (event: string, callback: Function) => {
            console.log('[WebSocket] Listening to event:', event);
          },
          emit: (event: string, data: any) => {
            console.log('[WebSocket] Emitting event:', event, data);
          },
          disconnect: () => {
            console.log('[WebSocket] Disconnected');
          },
        };

        console.log('[WebSocket] Connected:', this.socket?.id);
        this.emit('connected');
        resolve();
      } catch (error: any) {
        reject(error);
      }
    });
  }

  /**
   * Disconnect from WebSocket server
   */
  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  /**
   * Check if connected
   */
  isConnected(): boolean {
    return this.socket?.connected ?? false;
  }

  /**
   * Subscribe to an event
   */
  on(event: string, callback: Function): void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }

    this.listeners.get(event)?.push(callback);

    if (this.socket) {
      this.socket.on(event, (data: any) => {
        callback(data);
      });
    }
  }

  /**
   * Unsubscribe from an event
   */
  off(event: string, callback?: Function): void {
    if (callback) {
      const callbacks = this.listeners.get(event) || [];
      const index = callbacks.indexOf(callback);
      if (index > -1) {
        callbacks.splice(index, 1);
      }
    } else {
      this.listeners.delete(event);
    }

    if (this.socket) {
      this.socket.off(event);
    }
  }

  /**
   * Emit an event
   */
  emit(event: string, data?: any): void {
    if (this.socket) {
      this.socket.emit(event, data);
      console.log('[WebSocket] Event emitted:', event);
    }
  }

  /**
   * Subscribe to delivery location updates
   */
  subscribeToDeliveryLocation(
    missionId: string,
    callback: (location: DeliveryLocation) => void
  ): void {
    this.on(`delivery:location:${missionId}`, callback);
  }

  /**
   * Unsubscribe from delivery location updates
   */
  unsubscribeFromDeliveryLocation(missionId: string): void {
    this.off(`delivery:location:${missionId}`);
  }

  /**
   * Subscribe to delivery status updates
   */
  subscribeToDeliveryStatus(
    missionId: string,
    callback: (status: DeliveryStatus) => void
  ): void {
    this.on(`delivery:status:${missionId}`, callback);
  }

  /**
   * Unsubscribe from delivery status updates
   */
  unsubscribeFromDeliveryStatus(missionId: string): void {
    this.off(`delivery:status:${missionId}`);
  }

  /**
   * Subscribe to order updates
   */
  subscribeToOrderUpdates(
    orderId: string,
    callback: (update: OrderUpdate) => void
  ): void {
    this.on(`order:update:${orderId}`, callback);
  }

  /**
   * Unsubscribe from order updates
   */
  unsubscribeFromOrderUpdates(orderId: string): void {
    this.off(`order:update:${orderId}`);
  }

  /**
   * Subscribe to notifications
   */
  subscribeToNotifications(callback: (notification: Notification) => void): void {
    this.on('notification', callback);
  }

  /**
   * Unsubscribe from notifications
   */
  unsubscribeFromNotifications(): void {
    this.off('notification');
  }

  /**
   * Request delivery tracking
   */
  requestDeliveryTracking(missionId: string): void {
    this.emit('delivery:request-tracking', { missionId });
  }

  /**
   * Update driver location (for driver app)
   */
  updateDriverLocation(missionId: string, location: DriverLocation): void {
    this.emit('driver:location-update', {
      missionId,
      ...location,
      timestamp: Date.now(),
    });
  }

  /**
   * Update mission status (for driver app)
   */
  updateMissionStatus(missionId: string, status: string): void {
    this.emit('mission:status-update', {
      missionId,
      status,
      timestamp: Date.now(),
    });
  }

  /**
   * Send message to driver/customer
   */
  sendMessage(recipientId: string, message: string): void {
    this.emit('message:send', {
      recipientId,
      message,
      timestamp: Date.now(),
    });
  }

  /**
   * Receive messages
   */
  onMessage(callback: (message: ChatMessage) => void): void {
    this.on('message:receive', callback);
  }
}

// Types
export interface DeliveryLocation {
  missionId: string;
  latitude: number;
  longitude: number;
  accuracy: number;
  timestamp: number;
  eta: number; // in minutes
  distance: number; // in km
}

export interface DeliveryStatus {
  missionId: string;
  status: 'ACCEPTED' | 'PICKUP' | 'IN_DELIVERY' | 'DELIVERED';
  timestamp: number;
  message?: string;
}

export interface OrderUpdate {
  orderId: string;
  status: string;
  message: string;
  timestamp: number;
}

export interface Notification {
  id: string;
  title: string;
  body: string;
  type: 'ORDER' | 'DELIVERY' | 'PAYMENT' | 'PROMOTION';
  data?: Record<string, any>;
  timestamp: number;
}

export interface DriverLocation {
  latitude: number;
  longitude: number;
  accuracy: number;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  message: string;
  timestamp: number;
}

// Export singleton instance
export const webSocketService = new WebSocketService();
