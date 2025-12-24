# Fadj Ma - Architecture Technique Complète

## 1. Vue d'ensemble du système

```
┌─────────────────────────────────────────────────────────────────┐
│                     FADJ MA ECOSYSTEM                            │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐           │
│  │  App Patient │  │ App Livreur  │  │ Dashboard Pro│           │
│  │  (React Nat)│  │ (React Nat)  │  │  (React Web) │           │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘           │
│         │                 │                  │                   │
│         └─────────────────┼──────────────────┘                   │
│                           │                                      │
│         ┌─────────────────▼──────────────────┐                   │
│         │   Backend Node.js + Express        │                   │
│         │   - REST APIs                      │                   │
│         │   - WebSocket (GPS Tracking)       │                   │
│         │   - JWT Auth + OAuth               │                   │
│         │   - Paiement (Wave/Orange)         │                   │
│         │   - SMS (Twilio)                   │                   │
│         └─────────────────┬──────────────────┘                   │
│                           │                                      │
│         ┌─────────────────▼──────────────────┐                   │
│         │   PostgreSQL Database              │                   │
│         │   - Users (Patient/Livreur/Pro)    │                   │
│         │   - Orders & Tracking              │                   │
│         │   - Subscriptions & Billing        │                   │
│         └──────────────────────────────────────┘                   │
│                                                                   │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐           │
│  │ Google Maps  │  │   Twilio     │  │ Wave/Orange  │           │
│  │    API       │  │   SMS API    │  │  Money API   │           │
│  └──────────────┘  └──────────────┘  └──────────────┘           │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘
```

## 2. Architecture de la Base de Données

### Schéma Principal

```sql
-- Users (Tous les types d'utilisateurs)
CREATE TABLE users (
  id UUID PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255),
  phone VARCHAR(20),
  first_name VARCHAR(100),
  last_name VARCHAR(100),
  user_type ENUM('patient', 'driver', 'pharmacy', 'doctor', 'clinic', 'admin'),
  status ENUM('active', 'inactive', 'pending_verification'),
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);

-- Authentification OAuth
CREATE TABLE oauth_tokens (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  provider VARCHAR(50), -- 'google', 'apple'
  provider_id VARCHAR(255),
  access_token TEXT,
  refresh_token TEXT,
  expires_at TIMESTAMP
);

-- Profils Professionnels
CREATE TABLE professional_profiles (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  business_name VARCHAR(255),
  business_type ENUM('pharmacy', 'doctor', 'clinic'),
  license_number VARCHAR(100),
  license_document_url TEXT,
  address VARCHAR(500),
  city VARCHAR(100),
  phone VARCHAR(20),
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  opening_hours JSON,
  verified_by_admin BOOLEAN DEFAULT FALSE,
  verified_at TIMESTAMP,
  created_at TIMESTAMP
);

-- Abonnements
CREATE TABLE subscriptions (
  id UUID PRIMARY KEY,
  professional_id UUID REFERENCES professional_profiles(id),
  plan_type ENUM('3_months', '6_months', '12_months'),
  price DECIMAL(10, 2),
  status ENUM('active', 'expired', 'cancelled'),
  start_date TIMESTAMP,
  end_date TIMESTAMP,
  auto_renew BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP
);

-- Commandes
CREATE TABLE orders (
  id UUID PRIMARY KEY,
  patient_id UUID REFERENCES users(id),
  pharmacy_id UUID REFERENCES professional_profiles(id),
  status ENUM('pending', 'confirmed', 'in_delivery', 'delivered', 'cancelled'),
  total_price DECIMAL(10, 2),
  delivery_type ENUM('pickup', 'delivery'),
  delivery_address VARCHAR(500),
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);

-- Articles de commande
CREATE TABLE order_items (
  id UUID PRIMARY KEY,
  order_id UUID REFERENCES orders(id),
  medicine_name VARCHAR(255),
  dosage VARCHAR(100),
  quantity INT,
  unit_price DECIMAL(10, 2),
  created_at TIMESTAMP
);

-- Missions de livraison
CREATE TABLE delivery_missions (
  id UUID PRIMARY KEY,
  order_id UUID REFERENCES orders(id),
  driver_id UUID REFERENCES users(id),
  status ENUM('accepted', 'pickup_in_progress', 'picked_up', 'in_delivery', 'delivered'),
  pickup_location VARCHAR(500),
  delivery_location VARCHAR(500),
  current_latitude DECIMAL(10, 8),
  current_longitude DECIMAL(11, 8),
  last_location_update TIMESTAMP,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);

-- Paiements
CREATE TABLE payments (
  id UUID PRIMARY KEY,
  order_id UUID REFERENCES orders(id),
  amount DECIMAL(10, 2),
  payment_method ENUM('wave', 'orange_money', 'free_money'),
  status ENUM('pending', 'completed', 'failed'),
  transaction_id VARCHAR(255),
  created_at TIMESTAMP
);

-- Notifications
CREATE TABLE notifications (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  type VARCHAR(50), -- 'order_status', 'delivery_tracking', 'subscription_expiry'
  title VARCHAR(255),
  message TEXT,
  read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP
);

-- Ordonnances
CREATE TABLE prescriptions (
  id UUID PRIMARY KEY,
  patient_id UUID REFERENCES users(id),
  doctor_id UUID REFERENCES users(id),
  file_url TEXT,
  status ENUM('pending', 'validated', 'rejected'),
  validated_by_pharmacist_id UUID REFERENCES users(id),
  created_at TIMESTAMP
);
```

## 3. Structure des APIs

### Authentification
- `POST /api/auth/register` - Inscription
- `POST /api/auth/login` - Connexion
- `POST /api/auth/oauth/google` - OAuth Google
- `POST /api/auth/oauth/apple` - OAuth Apple
- `POST /api/auth/refresh` - Renouveler le token
- `POST /api/auth/logout` - Déconnexion

### Utilisateurs
- `GET /api/users/profile` - Profil utilisateur
- `PUT /api/users/profile` - Mettre à jour le profil
- `GET /api/users/addresses` - Adresses sauvegardées
- `POST /api/users/addresses` - Ajouter une adresse

### Pharmacies & Professionnels
- `POST /api/professionals/register` - Inscription professionnel
- `GET /api/professionals/:id` - Détails professionnel
- `GET /api/professionals/nearby` - Pharmacies proches
- `POST /api/professionals/verify` - Upload documents (Pharmacien)

### Abonnements
- `GET /api/subscriptions/plans` - Plans disponibles
- `POST /api/subscriptions/create` - Créer abonnement
- `GET /api/subscriptions/status` - Statut abonnement
- `POST /api/subscriptions/renew` - Renouveler

### Commandes
- `POST /api/orders/create` - Créer commande
- `GET /api/orders` - Mes commandes
- `GET /api/orders/:id` - Détails commande
- `PUT /api/orders/:id/status` - Mettre à jour statut

### Livraison
- `GET /api/deliveries/missions` - Mes missions (Livreur)
- `PUT /api/deliveries/:id/status` - Mettre à jour statut mission
- `POST /api/deliveries/:id/location` - Envoyer position GPS

### Paiements
- `POST /api/payments/process` - Traiter paiement
- `GET /api/payments/status/:id` - Statut paiement
- `POST /api/payments/webhook` - Webhook Wave/Orange

### Ordonnances
- `POST /api/prescriptions/upload` - Upload ordonnance
- `GET /api/prescriptions` - Mes ordonnances
- `PUT /api/prescriptions/:id/validate` - Valider ordonnance

## 4. Flux de Données Temps Réel (WebSocket)

### Événements GPS
```javascript
// Client (Livreur)
socket.emit('location:update', {
  mission_id: 'xxx',
  latitude: 14.7167,
  longitude: -17.4674,
  timestamp: Date.now()
});

// Serveur broadcast au patient
socket.emit('delivery:tracking', {
  driver_location: { lat, lng },
  estimated_arrival: '5 mins'
});
```

### Notifications en Temps Réel
```javascript
// Commande confirmée
socket.emit('order:confirmed', { order_id, pharmacy_name });

// Livreur en route
socket.emit('delivery:started', { driver_name, eta });

// Livraison effectuée
socket.emit('delivery:completed', { order_id });
```

## 5. Sécurité & Respect du Secret Médical

### Séparation des Données
- **Livreur** : Voit uniquement l'adresse de livraison et le numéro de commande
- **Livreur** : N'a PAS accès au contenu médical de l'ordonnance
- **Patient** : Voit ses ordonnances, ses commandes, son suivi
- **Pharmacien** : Voit les ordonnances pour validation, les commandes
- **Admin** : Accès complet pour modération

### Authentification & Autorisation
- JWT tokens avec expiration 1 heure
- Refresh tokens avec expiration 30 jours
- Vérification des permissions à chaque requête API
- Chiffrement des données sensibles (ordonnances, paiements)

## 6. Intégrations Tierces

### Wave Payment API
```
POST https://api.wave.com/graphql
{
  mutation {
    sendMoney(input: {
      amount: 10000,
      currency: "XOF",
      recipientPhone: "+221771234567"
    })
  }
}
```

### Orange Money API
```
POST https://api.orange.com/payment/v1/transactions
{
  amount: 10000,
  currency: "XOF",
  msisdn: "+221771234567"
}
```

### Twilio SMS
```javascript
const message = await client.messages.create({
  body: 'Votre livreur est à 5 min de chez vous',
  from: '+1234567890',
  to: '+221771234567'
});
```

### Google Maps API
```javascript
// Directions API pour calculer l'ETA
const directions = await mapsClient.directions({
  origin: pickupLocation,
  destination: deliveryLocation
});
```

## 7. Déploiement & Infrastructure

### Services Requis
- **Backend** : Node.js sur Heroku/Railway/DigitalOcean
- **Base de données** : PostgreSQL hébergée
- **Stockage fichiers** : AWS S3 ou Cloudinary
- **Cache** : Redis pour les sessions
- **File d'attente** : Bull/RabbitMQ pour les notifications asynchrones

### Variables d'environnement
```
DATABASE_URL=postgresql://...
JWT_SECRET=xxxxx
WAVE_API_KEY=xxxxx
ORANGE_MONEY_API_KEY=xxxxx
TWILIO_ACCOUNT_SID=xxxxx
TWILIO_AUTH_TOKEN=xxxxx
GOOGLE_MAPS_API_KEY=xxxxx
```

## 8. Calendrier de Développement

| Phase | Durée | Tâches |
|-------|-------|--------|
| Backend Setup | 2-3 jours | DB, Auth, APIs de base |
| Paiement & SMS | 2 jours | Intégration Wave/Orange/Twilio |
| App Patient v2 | 3 jours | Live tracking, i18n, notifications |
| App Livreur | 3 jours | Missions, GPS, statuts |
| Dashboard Pro | 3 jours | Inscription, vérification, abonnement |
| Testing & Déploiement | 2 jours | Tests, optimisations, déploiement |

**Total estimé : 15-17 jours de développement**
