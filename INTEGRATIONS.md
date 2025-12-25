# Intégrations APIs Tierces - Fadj Ma

Ce document décrit comment configurer et intégrer les APIs tierces pour Fadj Ma.

## 1. Paiement Mobile

### Wave API

**Documentation :** https://www.wave.com/en/business/api

**Configuration :**
```
WAVE_API_KEY=your_wave_api_key
WAVE_API_URL=https://api.sandbox.wave.com/graphql
```

**Étapes d'intégration :**
1. Créer un compte Wave Business
2. Accéder au dashboard Wave
3. Générer une clé API
4. Tester avec l'endpoint sandbox
5. Passer en production après validation

**Exemple d'appel :**
```javascript
const response = await axios.post(
  'https://api.sandbox.wave.com/graphql',
  {
    query: `
      mutation {
        transactionCreate(input: {
          amount: 10000
          currency: "XOF"
          description: "Commande Fadj Ma"
          phoneNumber: "+221771234567"
        }) {
          transaction {
            id
            status
          }
        }
      }
    `
  },
  {
    headers: {
      'Authorization': `Bearer ${WAVE_API_KEY}`,
      'Content-Type': 'application/json'
    }
  }
);
```

### Orange Money API

**Documentation :** https://developer.orange.com/apis/payment

**Configuration :**
```
ORANGE_MONEY_API_KEY=your_orange_money_api_key
ORANGE_MONEY_API_URL=https://api.orange.com/payment/v1/transactions
```

**Étapes d'intégration :**
1. Créer un compte Orange Developer
2. S'inscrire au programme Orange Money
3. Générer les credentials API
4. Configurer les webhooks pour les notifications

**Exemple d'appel :**
```javascript
const response = await axios.post(
  'https://api.orange.com/payment/v1/transactions',
  {
    amount: 10000,
    currency: 'XOF',
    description: 'Commande Fadj Ma',
    phoneNumber: '+221771234567',
    externalId: 'order_001'
  },
  {
    headers: {
      'Authorization': `Bearer ${ORANGE_MONEY_API_KEY}`,
      'Content-Type': 'application/json'
    }
  }
);
```

### Free Money API

**Configuration :**
```
FREE_MONEY_API_KEY=your_free_money_api_key
FREE_MONEY_API_URL=https://api.freemoney.com/transactions
```

## 2. SMS - Twilio

**Documentation :** https://www.twilio.com/docs

**Configuration :**
```
TWILIO_ACCOUNT_SID=your_account_sid
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_PHONE_NUMBER=+1234567890
```

**Étapes d'intégration :**
1. Créer un compte Twilio
2. Vérifier votre numéro de téléphone
3. Obtenir Account SID et Auth Token
4. Configurer un numéro Twilio pour envoyer des SMS

**Exemple d'utilisation :**
```javascript
import twilio from 'twilio';

const client = twilio(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN);

await client.messages.create({
  body: 'Votre livreur est à 5 min de chez vous',
  from: TWILIO_PHONE_NUMBER,
  to: '+221771234567'
});
```

## 3. Géolocalisation - Google Maps

**Documentation :** https://developers.google.com/maps

**Configuration :**
```
GOOGLE_MAPS_API_KEY=your_google_maps_api_key
```

**Étapes d'intégration :**
1. Créer un projet Google Cloud
2. Activer les APIs Maps (Directions, Geocoding, Distance Matrix)
3. Créer une clé API
4. Configurer les restrictions (IP, domaines)

**APIs utilisées :**

#### Directions API
```javascript
const response = await axios.get(
  'https://maps.googleapis.com/maps/api/directions/json',
  {
    params: {
      origin: '14.7167,-17.4674',
      destination: '14.7200,-17.4700',
      key: GOOGLE_MAPS_API_KEY,
      mode: 'driving'
    }
  }
);
```

#### Geocoding API
```javascript
const response = await axios.get(
  'https://maps.googleapis.com/maps/api/geocode/json',
  {
    params: {
      address: '123 Rue Test, Dakar',
      key: GOOGLE_MAPS_API_KEY
    }
  }
);
```

#### Distance Matrix API
```javascript
const response = await axios.get(
  'https://maps.googleapis.com/maps/api/distancematrix/json',
  {
    params: {
      origins: '14.7167,-17.4674',
      destinations: '14.7200,-17.4700',
      key: GOOGLE_MAPS_API_KEY,
      mode: 'driving'
    }
  }
);
```

## 4. Email - SMTP

**Configuration :**
```
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASSWORD=your_app_password
SMTP_FROM=noreply@fadjma.com
```

**Exemple d'utilisation :**
```javascript
import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: SMTP_HOST,
  port: SMTP_PORT,
  secure: false,
  auth: {
    user: SMTP_USER,
    pass: SMTP_PASSWORD
  }
});

await transporter.sendMail({
  from: SMTP_FROM,
  to: 'user@example.com',
  subject: 'Confirmation de commande',
  html: '<h1>Votre commande a été confirmée</h1>'
});
```

## 5. Base de données - PostgreSQL

**Configuration :**
```
DATABASE_URL=postgresql://user:password@localhost:5432/fadj_ma
```

**Installation locale :**
```bash
# macOS
brew install postgresql

# Ubuntu
sudo apt-get install postgresql postgresql-contrib

# Démarrer le service
sudo service postgresql start

# Créer une base de données
createdb fadj_ma
```

**Initialiser Prisma :**
```bash
cd server
npx prisma migrate dev --name init
npx prisma generate
```

## 6. Cache - Redis

**Configuration :**
```
REDIS_URL=redis://localhost:6379
```

**Installation locale :**
```bash
# macOS
brew install redis

# Ubuntu
sudo apt-get install redis-server

# Démarrer le service
redis-server
```

## 7. Webhooks

### Wave Webhooks
```
POST /api/webhooks/wave
```

Événements :
- `transaction.completed` - Paiement réussi
- `transaction.failed` - Paiement échoué
- `transaction.pending` - Paiement en attente

### Orange Money Webhooks
```
POST /api/webhooks/orange-money
```

Événements :
- `payment.success` - Paiement réussi
- `payment.failed` - Paiement échoué

## 8. Checklist d'intégration

- [ ] Créer les comptes et obtenir les credentials
- [ ] Configurer les variables d'environnement
- [ ] Tester avec les endpoints sandbox
- [ ] Implémenter la gestion des erreurs
- [ ] Configurer les webhooks
- [ ] Tester les scénarios de paiement
- [ ] Passer en production
- [ ] Monitorer les transactions
- [ ] Configurer les alertes

## 9. Support et Documentation

- **Wave Support :** https://support.wave.com
- **Orange Developer :** https://developer.orange.com
- **Twilio Support :** https://support.twilio.com
- **Google Maps Support :** https://support.google.com/maps

## 10. Coûts estimés (par mois)

| Service | Usage | Coût |
|---------|-------|------|
| Wave | 1000 transactions | ~5,000 FCFA (2%) |
| Orange Money | 500 transactions | ~2,500 FCFA (2%) |
| Twilio | 1000 SMS | ~10,000 FCFA |
| Google Maps | 10,000 requêtes | ~5,000 FCFA |
| **Total** | | **~22,500 FCFA** |

*Note: Les coûts varient selon le volume et les tarifs actuels des fournisseurs*
