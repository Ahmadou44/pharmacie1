import { useEffect, useState, useCallback } from 'react';
import { webSocketService, DeliveryLocation, DeliveryStatus, OrderUpdate, Notification } from '@/lib/websocket';
import { useAuth } from './use-auth';

/**
 * Hook for WebSocket connection and delivery tracking
 */
export function useWebSocket() {
  const { user } = useAuth();
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Connect to WebSocket on mount
  useEffect(() => {
    if (!user) return;

    const connectWebSocket = async () => {
      try {
        // In production, get token from auth service
        const token = 'mock_token'; // Replace with actual token
        await webSocketService.connect(token);
        setConnected(true);
        setError(null);
      } catch (err: any) {
        setError(err.message);
        setConnected(false);
      }
    };

    connectWebSocket();

    // Handle connection events
    webSocketService.on('connected', () => setConnected(true));
    webSocketService.on('disconnected', () => setConnected(false));
    webSocketService.on('error', (err: any) => setError(err.message));

    return () => {
      // Don't disconnect on unmount to maintain connection
    };
  }, [user]);

  return {
    connected,
    error,
  };
}

/**
 * Hook for tracking delivery location in real-time
 */
export function useDeliveryTracking(missionId: string | null) {
  const [location, setLocation] = useState<DeliveryLocation | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!missionId || !webSocketService.isConnected()) {
      return;
    }

    setLoading(true);

    // Subscribe to location updates
    webSocketService.subscribeToDeliveryLocation(missionId, (newLocation: DeliveryLocation) => {
      setLocation(newLocation);
      setLoading(false);
    });

    // Request initial tracking
    webSocketService.requestDeliveryTracking(missionId);

    return () => {
      webSocketService.unsubscribeFromDeliveryLocation(missionId);
    };
  }, [missionId]);

  return {
    location,
    loading,
  };
}

/**
 * Hook for tracking delivery status changes
 */
export function useDeliveryStatus(missionId: string | null) {
  const [status, setStatus] = useState<DeliveryStatus | null>(null);

  useEffect(() => {
    if (!missionId || !webSocketService.isConnected()) {
      return;
    }

    webSocketService.subscribeToDeliveryStatus(missionId, (newStatus: DeliveryStatus) => {
      setStatus(newStatus);
    });

    return () => {
      webSocketService.unsubscribeFromDeliveryStatus(missionId);
    };
  }, [missionId]);

  return status;
}

/**
 * Hook for tracking order updates
 */
export function useOrderTracking(orderId: string | null) {
  const [update, setUpdate] = useState<OrderUpdate | null>(null);

  useEffect(() => {
    if (!orderId || !webSocketService.isConnected()) {
      return;
    }

    webSocketService.subscribeToOrderUpdates(orderId, (newUpdate: OrderUpdate) => {
      setUpdate(newUpdate);
    });

    return () => {
      webSocketService.unsubscribeFromOrderUpdates(orderId);
    };
  }, [orderId]);

  return update;
}

/**
 * Hook for receiving notifications
 */
export function useNotifications() {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  useEffect(() => {
    if (!webSocketService.isConnected()) {
      return;
    }

    webSocketService.subscribeToNotifications((notification: Notification) => {
      setNotifications((prev) => [notification, ...prev]);
    });

    return () => {
      webSocketService.unsubscribeFromNotifications();
    };
  }, []);

  const clearNotifications = useCallback(() => {
    setNotifications([]);
  }, []);

  const removeNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  return {
    notifications,
    clearNotifications,
    removeNotification,
  };
}

/**
 * Hook for sending and receiving messages
 */
export function useChat(recipientId: string | null) {
  const [messages, setMessages] = useState<any[]>([]);

  useEffect(() => {
    if (!recipientId || !webSocketService.isConnected()) {
      return;
    }

    webSocketService.onMessage((message: any) => {
      if (message.senderId === recipientId) {
        setMessages((prev) => [...prev, message]);
      }
    });

    return () => {
      webSocketService.unsubscribeFromNotifications();
    };
  }, [recipientId]);

  const sendMessage = useCallback(
    (text: string) => {
      if (recipientId) {
        webSocketService.sendMessage(recipientId, text);
        setMessages((prev) => [
          ...prev,
          {
            id: Date.now().toString(),
            senderId: 'me',
            message: text,
            timestamp: Date.now(),
          },
        ]);
      }
    },
    [recipientId]
  );

  return {
    messages,
    sendMessage,
  };
}
