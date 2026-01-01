# Fadj Ma - Project TODO

## Phase 1: Setup & Branding
- [x] Generate custom app icon and logo
- [x] Update app.config.ts with app name and logo URL
- [x] Setup project structure and dependencies
- [x] Configure theme colors (green medical, white, blue trust)

## Phase 2: Mobile App - Patient Interface

### Navigation & Layout
- [x] Setup bottom tab navigation (Home, Search, Prescriptions, Orders, Profile)
- [x] Create ThemedView and ThemedText components with medical branding
- [x] Setup safe area handling for all screens

### Home Screen
- [x] Create search bar with autocomplete
- [x] Implement geolocation (get user location)
- [x] Display nearby pharmacies (list view)
- [x] Add quick filters (Distance, Price, Pharmacy hours)
- [ ] Show recent search history
- [ ] Display ongoing orders notifications

### Search Results Screen
- [x] Create search results list
- [x] Display pharmacies with medicine availability
- [x] Show distance, price, opening hours
- [x] Add pharmacy ratings and reviews
- [x] Implement filtering and sorting

### Pharmacy Detail Screen
- [x] Display pharmacy information (name, address, phone)
- [x] Show medicine stock and price
- [x] Display pharmacy ratings and reviews
- [x] Add "Add to Cart" button
- [x] Show delivery options (pickup/delivery)
- [x] Integrate map view

### Prescriptions Screen
- [x] Create prescription upload interface
- [ ] Implement photo capture from camera
- [ ] Add file upload (PDF, images)
- [x] Display uploaded prescriptions list
- [x] Show validation status from pharmacist

### Cart Screen
- [x] Display selected medicines
- [x] Show quantities and prices
- [x] Calculate total price
- [x] Add delivery mode selection (pickup/delivery)
- [x] Add delivery address input
- [x] Implement cart item management (add, remove, update quantity)

### Payment Screen
- [x] Display order summary
- [x] Implement payment method selection (Wave, Orange Money, Free Money)
- [ ] Integrate payment gateway
- [x] Show order confirmation number
- [ ] Send confirmation notification

### Orders Screen
- [x] Display list of orders (ongoing and history)
- [x] Show order status (pending, confirmed, in delivery, delivered)
- [x] Display order details (pharmacy, medicines, price, date)
- [ ] Implement real-time delivery tracking
- [x] Add order cancellation option
- [ ] Add order rating/review after delivery

### Profile Screen
- [x] Display user information (name, email, phone)
- [x] Manage saved addresses
- [x] Manage payment methods
- [x] Show order history
- [x] Notification settings
- [x] Logout functionality

### Settings Screen
- [x] Push notification toggle
- [x] Location permission toggle
- [x] Language selection
- [x] Dark/Light mode toggle
- [x] About app
- [x] Customer support link

### Search Screen
- [x] Create medicine search interface
- [x] Implement therapeutic class filtering
- [x] Display recent searches
- [x] Show available pharmacies for each medicine

### Medicine Detail Screen
- [x] Display medicine information
- [x] Show uses and side effects
- [x] List available pharmacies with prices
- [x] Add "Order" button

### Prescription Detail Screen
- [x] Display prescription file
- [x] Show prescribed medicines
- [x] Display doctor information
- [x] Add download/share options

### Order Detail Screen
- [x] Display order timeline
- [x] Show delivery tracking
- [x] Display order summary
- [x] Add call pharmacy button

### Live Tracking Screen
- [x] Display real-time driver location on map
- [x] Show ETA and distance
- [x] Implement call/message driver buttons
- [x] Display delivery status timeline

## Phase 3: Backend & Database

### Backend Services
- [x] Authentication service (JWT + OAuth)
- [x] Payment service (Wave, Orange Money, Free Money)
- [x] Notification service (SMS + Push)
- [x] Location service (Google Maps)
- [x] Subscription service (Plans management)
- [x] Delivery service (Mission tracking)
- [x] Prescription service (Upload & validation)

### API Routes
- [x] Auth routes (register, login, OAuth)
- [x] User routes (profile, addresses)
- [x] Order routes (create, list, update status)
- [x] Delivery routes (missions, tracking)
- [x] Payment routes (initiate, confirm)
- [x] Subscription routes (plans, status)
- [x] Prescription routes (upload, validate)
- [x] Professional routes (registration, verification)

### Database Schema (Planned)

### Database Schema
- [ ] Create Users table (id, name, email, phone, address, created_at)
- [ ] Create Pharmacies table (id, name, address, phone, hours, rating, license_verified)
- [ ] Create Medicines table (id, name, dosage, form, therapeutic_class, dpm_id)
- [ ] Create Pharmacy_Stock table (id, pharmacy_id, medicine_id, quantity, price)
- [ ] Create Orders table (id, user_id, pharmacy_id, status, total_price, created_at)
- [ ] Create Order_Items table (id, order_id, medicine_id, quantity, price)
- [ ] Create Prescriptions table (id, user_id, file_url, validation_status)
- [ ] Create Payments table (id, order_id, method, amount, status, transaction_id)
- [ ] Create Reviews table (id, order_id, user_id, rating, comment)

### Authentication
- [ ] Implement user registration
- [ ] Implement user login
- [ ] Setup JWT token authentication
- [ ] Implement password reset
- [ ] Setup phone number verification (SMS)

### API Endpoints - Users
- [ ] POST /api/auth/register
- [ ] POST /api/auth/login
- [ ] POST /api/auth/logout
- [ ] GET /api/users/:id
- [ ] PUT /api/users/:id
- [ ] POST /api/users/:id/addresses
- [ ] GET /api/users/:id/addresses
- [ ] PUT /api/users/:id/addresses/:addressId
- [ ] DELETE /api/users/:id/addresses/:addressId

### API Endpoints - Medicines
- [ ] GET /api/medicines (search with autocomplete)
- [ ] GET /api/medicines/:id
- [ ] GET /api/medicines/search?q=paracetamol

### API Endpoints - Pharmacies
- [ ] GET /api/pharmacies (list nearby with filters)
- [ ] GET /api/pharmacies/:id
- [ ] GET /api/pharmacies/:id/stock
- [ ] GET /api/pharmacies/:id/reviews
- [ ] POST /api/pharmacies/:id/reviews

### API Endpoints - Orders
- [ ] POST /api/orders (create order)
- [ ] GET /api/orders/:id
- [ ] GET /api/users/:userId/orders
- [ ] PUT /api/orders/:id (update status)
- [ ] DELETE /api/orders/:id (cancel order)
- [ ] GET /api/orders/:id/tracking

### API Endpoints - Prescriptions
- [ ] POST /api/prescriptions (upload)
- [ ] GET /api/users/:userId/prescriptions
- [ ] GET /api/prescriptions/:id
- [ ] DELETE /api/prescriptions/:id
- [ ] PUT /api/prescriptions/:id/validate (pharmacist only)

### API Endpoints - Payments
- [ ] POST /api/payments/initiate
- [ ] POST /api/payments/confirm
- [ ] GET /api/payments/:id
- [ ] GET /api/orders/:orderId/payment

## Phase 4: Delivery Driver App
- [x] Create missions screen with available deliveries
- [x] Implement mission acceptance
- [x] Create GPS tracking screen
- [x] Implement real-time location updates (WebSocket)
- [x] Create delivery status update interface
- [x] Add communication features (call/SMS)
- [x] Implement earnings tracking

## Phase 5: Professional Dashboard
- [x] Create subscription management page
- [x] Implement subscription plans (3/6/12 months)
- [ ] Create order management interface
- [ ] Implement stock management
- [ ] Add analytics and reports
- [ ] Create document verification interface
- [ ] Implement auto-renewal system

## Phase 6: WebSocket & Real-time Features
- [x] Create WebSocket service (socket.io)
- [x] Implement delivery location tracking
- [x] Create live tracking screen for patients
- [x] Create GPS tracking screen for drivers
- [x] Implement real-time status updates
- [x] Create chat/messaging system
- [x] Add notification system
- [ ] Deploy WebSocket server to production
- [ ] Implement connection pooling
- [ ] Add monitoring and logging

## Phase 7: Payment Integration (In Progress)
- [x] Create payment integration screen
- [x] Implement Wave payment method
- [x] Implement Orange Money payment method
- [x] Implement Free Money payment method
- [ ] Setup payment webhook handlers
- [ ] Implement payment confirmation flow
- [ ] Add transaction history
- [ ] Implement refund system

## Phase 8: Third-party Integrations (Planned)

### Google Maps Integration
- [ ] Setup Google Maps API key
- [ ] Display map on home screen
- [ ] Show pharmacy locations on map
- [ ] Calculate distance between user and pharmacies
- [ ] Implement map markers and info windows

### Additional Integrations
- [ ] Setup SMS provider (Twilio)
- [ ] Send order confirmation SMS
- [ ] Send delivery notifications
- [ ] Setup Firebase Cloud Messaging (FCM)
- [ ] Send push notifications

### SMS Gateway Integration
- [ ] Setup SMS provider (Twilio or local Senegal provider)
- [ ] Send order confirmation SMS
- [ ] Send delivery notifications
- [ ] Send pharmacy alerts for new orders
- [ ] Send OTP for phone verification

### Push Notifications
- [ ] Setup Firebase Cloud Messaging (FCM)
- [ ] Send order status notifications
- [ ] Send pharmacy alerts
- [ ] Send promotional notifications
- [ ] Implement notification preferences

## Phase 9: Pharmacy Dashboard (Web Interface) (Planned)

### Dashboard Layout
- [ ] Create responsive dashboard layout
- [ ] Setup authentication for pharmacy users
- [ ] Create sidebar navigation

### Stock Management
- [ ] Create stock import interface (CSV/Excel)
- [ ] Implement manual stock entry
- [ ] Display current inventory
- [ ] Add stock update functionality
- [ ] Show low stock alerts

### Order Management
- [ ] Display incoming orders
- [ ] Show order details
- [ ] Implement order confirmation button
- [ ] Add order status update
- [ ] Show delivery tracking

### Statistics & Analytics
- [ ] Display most requested medicines
- [ ] Show sales by time period
- [ ] Display customer reviews
- [ ] Show pharmacy performance metrics

### Prescription Management
- [ ] Display uploaded prescriptions
- [ ] Implement validation button
- [ ] Add notes/comments
- [ ] Show validation status

## Phase 10: Admin Dashboard (Back-office) (Planned)

### Admin Layout
- [ ] Create admin dashboard layout
- [ ] Setup admin authentication
- [ ] Create admin navigation

### Pharmacy Management
- [ ] Display list of pharmacies
- [ ] Implement pharmacy verification
- [ ] Add license validation
- [ ] Show pharmacy statistics

### Medicines Database
- [ ] Display medicines list
- [ ] Add new medicines
- [ ] Edit medicine information
- [ ] Import DPM Senegal database
- [ ] Manage therapeutic classes

### Transaction Management
- [ ] Display all transactions
- [ ] Show commission calculations
- [ ] Generate financial reports
- [ ] Implement payment settlement

### User Management
- [ ] Display users list
- [ ] Show user activity
- [ ] Implement user blocking/suspension
- [ ] View user complaints

### Support & Ticketing
- [ ] Display support tickets
- [ ] Implement ticket assignment
- [ ] Add ticket resolution tracking
- [ ] Show support statistics

## Phase 11: Testing & Quality Assurance

### Mobile App Testing
- [ ] Test search functionality
- [ ] Test geolocation accuracy
- [ ] Test payment flows
- [ ] Test order creation and tracking
- [ ] Test prescription upload
- [ ] Test notifications
- [ ] Test offline functionality
- [ ] Performance testing
- [ ] Security testing (data encryption, API security)

### Backend Testing
- [ ] Unit tests for API endpoints
- [ ] Integration tests
- [ ] Database tests
- [ ] Authentication tests
- [ ] Payment integration tests

### User Acceptance Testing
- [ ] Test with pharmacy staff
- [ ] Test with patients
- [ ] Gather feedback
- [ ] Fix issues and bugs

## Phase 12: Deployment & Publication

### Mobile App Publication
- [ ] Prepare app for iOS App Store
- [ ] Prepare app for Google Play Store
- [ ] Create app store listings
- [ ] Submit apps for review
- [ ] Monitor app store reviews

### Backend Deployment
- [ ] Setup production database
- [ ] Deploy API to production server
- [ ] Setup SSL/TLS certificates
- [ ] Configure domain names
- [ ] Setup monitoring and logging

### Documentation
- [ ] Write API documentation
- [ ] Create deployment guide
- [ ] Write user manual for pharmacy dashboard
- [ ] Write admin guide
- [ ] Create troubleshooting guide

### Training
- [ ] Train pharmacy staff on dashboard
- [ ] Train admin staff
- [ ] Create video tutorials
- [ ] Setup support system

## Phase 13: Post-Launch

- [ ] Monitor app performance
- [ ] Fix bugs reported by users
- [ ] Implement feature requests
- [ ] Optimize based on user feedback
- [ ] Plan for scaling
- [ ] Expand to other cities
