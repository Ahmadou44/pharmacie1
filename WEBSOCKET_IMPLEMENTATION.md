# WebSocket Implementation Guide - Fadj Ma

## Vue d'ensemble

Cette documentation décrit comment le WebSocket est implémenté dans Fadj Ma pour le suivi en temps réel du livreur sur la carte de l'application patient.

## Architecture

### Backend (Node.js + Express + Socket.io)

Le serveur WebSocket est intégré au serveur Express existant et gère les connexions en temps réel.

#### Installation des dépendances

```bash
cd server
npm install socket.io socket.io-client
```

#### Configuration du serveur

```typescript
// server/src/index.ts
import { Server as SocketIOServer } from 'socket.io';
import { createServer } from 'http';

const httpServer = createServer(app);
const io = new SocketIOServer(httpServer, {
  cors: {
    origin: process.env.FRONTEND_URL || '*',
    credentials: true,
  },
  transports: ['websocket', 'polling'],
});

// Middleware d'authentification
io.use((socket, next) => {
  const token = socket.handshake.auth.token;
  if (!token) {
    return next(new Error('Authentication error'));
  }
  // Vérifier le token JWT
  next();
});

// Événements de connexion
io.on('connection', (socket) => {
  console.log('[WebSocket] User connected:', socket.id);

  // Rejoindre une room pour le suivi de livraison
  socket.on('delivery:request-tracking', (data) => {
    const { missionId } = data;
    socket.join(`delivery:${missionId}`);
    console.log(`[WebSocket] User joined delivery room: ${missionId}`);
  });

  // Recevoir les mises à jour de localisation du livreur
  socket.on('driver:location-update', (data) => {
    const { missionId, latitude, longitude, accuracy } = data;
    
    // Calculer l'ETA et la distance
    const eta = calculateETA(latitude, longitude, data.destinationLatitude, data.destinationLongitude);
    const distance = calculateDistance(latitude, longitude, data.destinationLatitude, data.destinationLongitude);

    // Envoyer les mises à jour à tous les clients dans la room
    io.to(`delivery:${missionId}`).emit('delivery:location', {
      missionId,
      latitude,
      longitude,
      accuracy,
      eta,
      distance,
      timestamp: Date.now(),
    });

    // Sauvegarder la localisation en base de données
    updateDeliveryLocation(missionId, latitude, longitude);
  });

  // Mettre à jour le statut de la mission
  socket.on('mission:status-update', (data) => {
    const { missionId, status } = data;

    // Envoyer la mise à jour à tous les clients
    io.to(`delivery:${missionId}`).emit('delivery:status', {
      missionId,
      status,
      timestamp: Date.now(),
    });

    // Sauvegarder le statut en base de données
    updateMissionStatus(missionId, status);
  });

  // Envoyer un message
  socket.on('message:send', (data) => {
    const { recipientId, message } = data;
    io.to(recipientId).emit('message:receive', {
      senderId: socket.id,
      message,
      timestamp: Date.now(),
    });
  });

  socket.on('disconnect', () => {
    console.log('[WebSocket] User disconnected:', socket.id);
  });
});

httpServer.listen(3000, () => {
  console.log('Server running on port 3000');
});
```

### Frontend (React Native + Expo)

#### Installation des dépendances

```bash
npm install socket.io-client
```

#### Service WebSocket

```typescript
// lib/websocket.ts
import { io, Socket } from 'socket.io-client';

class WebSocketService {
  private socket: Socket | null = null;

  connect(token: string): Promise<void> {
    return new Promise((resolve, reject) => {
      this.socket = io(process.env.EXPO_PUBLIC_API_BASE_URL || 'http://localhost:3000', {
        auth: { token },
        reconnection: true,
        transports: ['websocket', 'polling'],
      });

      this.socket.on('connect', () => {
        console.log('[WebSocket] Connected');
        resolve();
      });

      this.socket.on('error', (error) => {
        reject(error);
      });
    });
  }

  subscribeToDeliveryLocation(missionId: string, callback: Function): void {
    this.socket?.on(`delivery:location:${missionId}`, callback);
  }

  requestDeliveryTracking(missionId: string): void {
    this.socket?.emit('delivery:request-tracking', { missionId });
  }

  disconnect(): void {
    this.socket?.disconnect();
  }
}

export const webSocketService = new WebSocketService();
```

#### Hook React

```typescript
// hooks/use-websocket.ts
import { useEffect, useState } from 'react';
import { webSocketService } from '@/lib/websocket';

export function useDeliveryTracking(missionId: string | null) {
  const [location, setLocation] = useState(null);

  useEffect(() => {
    if (!missionId) return;

    webSocketService.subscribeToDeliveryLocation(missionId, (data) => {
      setLocation(data);
    });

    webSocketService.requestDeliveryTracking(missionId);

    return () => {
      // Cleanup
    };
  }, [missionId]);

  return location;
}
```

#### Utilisation dans un composant

```typescript
// app/live-tracking.tsx
import { useDeliveryTracking } from '@/hooks/use-websocket';

export default function LiveTrackingScreen() {
  const { orderId } = useLocalSearchParams();
  const location = useDeliveryTracking(missionId);

  return (
    <View>
      <MapView>
        {location && (
          <Marker
            coordinate={{
              latitude: location.latitude,
              longitude: location.longitude,
            }}
            title="Livreur"
          />
        )}
      </MapView>
    </View>
  );
}
```

## Flux de données

### 1. Patient demande le suivi

```
Patient (App) → WebSocket
  event: 'delivery:request-tracking'
  data: { missionId: 'mission_001' }
```

### 2. Livreur met à jour sa localisation

```
Livreur (App) → WebSocket
  event: 'driver:location-update'
  data: {
    missionId: 'mission_001',
    latitude: 14.7167,
    longitude: -17.4674,
    accuracy: 10
  }
```

### 3. Serveur calcule ETA et distance

```
Serveur
  - Calcule la distance entre le livreur et le client
  - Calcule l'ETA basé sur la vitesse moyenne
  - Envoie les mises à jour à tous les clients de la room
```

### 4. Patient reçoit les mises à jour

```
WebSocket → Patient (App)
  event: 'delivery:location'
  data: {
    missionId: 'mission_001',
    latitude: 14.7167,
    longitude: -17.4674,
    eta: 5,
    distance: 0.5,
    timestamp: 1234567890
  }
```

## Événements WebSocket

### Client → Serveur

| Événement | Description | Données |
|-----------|-------------|---------|
| `delivery:request-tracking` | Demander le suivi d'une livraison | `{ missionId }` |
| `driver:location-update` | Mettre à jour la localisation du livreur | `{ missionId, latitude, longitude, accuracy }` |
| `mission:status-update` | Mettre à jour le statut de la mission | `{ missionId, status }` |
| `message:send` | Envoyer un message | `{ recipientId, message }` |

### Serveur → Client

| Événement | Description | Données |
|-----------|-------------|---------|
| `delivery:location` | Mise à jour de localisation | `{ missionId, latitude, longitude, eta, distance, timestamp }` |
| `delivery:status` | Mise à jour de statut | `{ missionId, status, timestamp }` |
| `message:receive` | Recevoir un message | `{ senderId, message, timestamp }` |
| `notification` | Notification | `{ title, body, type, data }` |

## Optimisations

### 1. Rooms Socket.io

Les clients sont organisés en rooms par mission pour éviter de diffuser les données à tous les clients.

```typescript
socket.join(`delivery:${missionId}`);
io.to(`delivery:${missionId}`).emit('delivery:location', data);
```

### 2. Throttling des mises à jour

Limiter la fréquence des mises à jour pour économiser la bande passante.

```typescript
// Envoyer les mises à jour toutes les 5 secondes maximum
const throttledLocationUpdate = throttle((data) => {
  webSocketService.updateDriverLocation(missionId, data);
}, 5000);
```

### 3. Compression des données

Compresser les données envoyées pour réduire l'utilisation de la bande passante.

```typescript
const compressedLocation = {
  m: missionId,
  la: latitude,
  lo: longitude,
  e: eta,
  d: distance,
  t: timestamp,
};
```

## Gestion des erreurs

### Reconnexion automatique

Le client se reconnecte automatiquement en cas de perte de connexion.

```typescript
const socket = io(url, {
  reconnection: true,
  reconnectionDelay: 1000,
  reconnectionDelayMax: 5000,
  reconnectionAttempts: 5,
});
```

### Gestion des timeouts

```typescript
socket.on('connect_error', (error) => {
  console.error('Connection error:', error);
  // Afficher un message d'erreur à l'utilisateur
});
```

## Sécurité

### 1. Authentification

Tous les clients doivent se connecter avec un token JWT valide.

```typescript
io.use((socket, next) => {
  const token = socket.handshake.auth.token;
  const decoded = verifyJWT(token);
  if (!decoded) {
    return next(new Error('Authentication error'));
  }
  socket.userId = decoded.userId;
  next();
});
```

### 2. Autorisation

Vérifier que le client a le droit d'accéder aux données.

```typescript
socket.on('delivery:request-tracking', (data) => {
  const { missionId } = data;
  const mission = await getMission(missionId);
  
  if (mission.customerId !== socket.userId && mission.driverId !== socket.userId) {
    socket.emit('error', 'Unauthorized');
    return;
  }
  
  socket.join(`delivery:${missionId}`);
});
```

### 3. Validation des données

Valider toutes les données reçues du client.

```typescript
socket.on('driver:location-update', (data) => {
  const { missionId, latitude, longitude } = data;
  
  if (!missionId || typeof latitude !== 'number' || typeof longitude !== 'number') {
    socket.emit('error', 'Invalid data');
    return;
  }
  
  // Traiter les données
});
```

## Monitoring et Logging

### Logs

```typescript
// Enregistrer les événements importants
console.log(`[WebSocket] User ${socket.userId} connected`);
console.log(`[WebSocket] Location update for mission ${missionId}`);
console.log(`[WebSocket] User ${socket.userId} disconnected`);
```

### Métriques

```typescript
// Compter les connexions actives
let activeConnections = 0;

io.on('connection', (socket) => {
  activeConnections++;
  console.log(`Active connections: ${activeConnections}`);
  
  socket.on('disconnect', () => {
    activeConnections--;
    console.log(`Active connections: ${activeConnections}`);
  });
});
```

## Tests

### Test unitaire

```typescript
import { io } from 'socket.io-client';

describe('WebSocket', () => {
  it('should connect and receive location updates', (done) => {
    const socket = io('http://localhost:3000', {
      auth: { token: 'test_token' },
    });

    socket.on('connect', () => {
      socket.emit('delivery:request-tracking', { missionId: 'mission_001' });
    });

    socket.on('delivery:location', (data) => {
      expect(data.missionId).toBe('mission_001');
      expect(data.latitude).toBeDefined();
      expect(data.longitude).toBeDefined();
      socket.disconnect();
      done();
    });
  });
});
```

## Déploiement

### Production

```bash
# Déployer le serveur avec Socket.io
npm run build
npm start

# Configurer les variables d'environnement
FRONTEND_URL=https://app.fadjma.com
WEBSOCKET_URL=wss://api.fadjma.com
```

### Configuration Nginx

```nginx
server {
    listen 443 ssl;
    server_name api.fadjma.com;

    location /socket.io {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

## Troubleshooting

### Problème: Connexion WebSocket échoue

**Solution:**
1. Vérifier que le serveur écoute sur le bon port
2. Vérifier les paramètres CORS
3. Vérifier le token d'authentification

### Problème: Les mises à jour de localisation ne sont pas reçues

**Solution:**
1. Vérifier que le client est dans la bonne room
2. Vérifier que le livreur envoie les mises à jour
3. Vérifier les logs du serveur

### Problème: Reconnexion lente

**Solution:**
1. Réduire `reconnectionDelay`
2. Augmenter `reconnectionAttempts`
3. Utiliser le transport WebSocket au lieu de polling

## Ressources

- [Socket.io Documentation](https://socket.io/docs/)
- [Socket.io Client Documentation](https://socket.io/docs/client-api/)
- [React Hooks for WebSocket](https://github.com/tannerlinsley/react-query)
