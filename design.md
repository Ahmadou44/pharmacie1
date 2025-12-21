# Design - Fadj Ma

## Vue d'ensemble

Fadj Ma est une marketplace de mise en relation entre pharmacies et patients à Dakar. L'application mobile est conçue pour les patients, avec une interface propre, rassurante et facile à utiliser sur une seule main en orientation portrait.

## Palette de couleurs

- **Vert médical** : #2ECC71 (couleur primaire, actions principales)
- **Blanc** : #FFFFFF (fond principal)
- **Bleu confiance** : #3498DB (accents secondaires, informations)
- **Gris clair** : #ECF0F1 (surfaces secondaires)
- **Gris foncé** : #34495E (texte principal)
- **Gris moyen** : #95A5A6 (texte secondaire)
- **Rouge** : #E74C3C (alertes, erreurs)

## Typographie

- **Titre principal** : 32pt, poids bold, hauteur de ligne 40pt
- **Sous-titre** : 20pt, poids bold
- **Corps de texte** : 16pt, hauteur de ligne 24pt
- **Petit texte** : 14pt, hauteur de ligne 20pt
- **Caption** : 12pt, hauteur de ligne 16pt

## Espacement

Grille de 8pt :
- Petit espacement : 8pt
- Moyen espacement : 16pt
- Grand espacement : 24pt
- Très grand espacement : 32pt

## Coins arrondis

- Boutons : 12pt
- Cartes : 16pt
- Feuilles modales : 20pt

## Liste des écrans

### 1. Écran d'accueil (Home)
**Contenu principal :**
- Barre de recherche avec autocomplétion (recherche de médicaments)
- Filtres rapides : Distance, Prix, Pharmacies de garde
- Liste des pharmacies proches (carte ou liste)
- Historique de recherches récentes
- Notifications de commandes en cours

**Fonctionnalités :**
- Recherche intelligente avec suggestions
- Géolocalisation automatique
- Affichage des pharmacies sur une carte ou en liste
- Accès rapide aux commandes en cours

### 2. Écran de résultats de recherche (Search Results)
**Contenu principal :**
- Liste des pharmacies avec disponibilité du médicament
- Affichage par proximité (distance)
- Prix comparatif
- Horaires d'ouverture et statut (ouvert/fermé/garde)
- Évaluation et avis des pharmacies

**Fonctionnalités :**
- Filtrage par distance, prix, horaires
- Tri par proximité, prix, évaluation
- Accès direct à la fiche pharmacie

### 3. Écran détail pharmacie (Pharmacy Detail)
**Contenu principal :**
- Nom et logo de la pharmacie
- Adresse et distance
- Numéro de téléphone et horaires
- Stock du médicament recherché
- Prix
- Évaluation et avis clients
- Bouton "Ajouter au panier" ou "Retirer en officine"

**Fonctionnalités :**
- Affichage sur la carte
- Appel direct à la pharmacie
- Accès aux avis clients
- Sélection du mode de livraison

### 4. Écran gestion des ordonnances (Prescriptions)
**Contenu principal :**
- Galerie de photos/documents d'ordonnances
- Bouton d'upload
- Liste des ordonnances téléchargées
- Statut de validation par le pharmacien

**Fonctionnalités :**
- Capture photo de l'ordonnance
- Upload de fichiers (PDF, images)
- Suppression d'ordonnances
- Notification de validation

### 5. Écran panier (Cart)
**Contenu principal :**
- Liste des médicaments sélectionnés
- Quantité et prix unitaire
- Total du panier
- Mode de livraison : "Retrait en officine" ou "Livraison à domicile"
- Adresse de livraison (si applicable)
- Bouton de validation

**Fonctionnalités :**
- Modification des quantités
- Suppression d'articles
- Calcul automatique du total
- Sélection du mode de livraison

### 6. Écran paiement (Payment)
**Contenu principal :**
- Résumé de la commande
- Choix du mode de paiement : Wave, Orange Money, Free Money
- Confirmation du paiement
- Numéro de commande

**Fonctionnalités :**
- Intégration des passerelles de paiement
- Validation du paiement
- Génération du numéro de commande
- Notification de confirmation

### 7. Écran commandes (Orders)
**Contenu principal :**
- Liste des commandes en cours et historique
- Statut de chaque commande (en attente, confirmée, en livraison, livrée)
- Détails de la commande (pharmacie, médicaments, prix, date)
- Bouton de suivi en temps réel

**Fonctionnalités :**
- Suivi en temps réel de la livraison
- Annulation de commande (si possible)
- Accès aux détails de la commande
- Évaluation après livraison

### 8. Écran profil utilisateur (Profile)
**Contenu principal :**
- Informations personnelles (nom, email, téléphone)
- Adresses sauvegardées
- Moyens de paiement
- Historique des commandes
- Paramètres de notification
- Déconnexion

**Fonctionnalités :**
- Modification des informations
- Gestion des adresses
- Gestion des moyens de paiement
- Paramètres de confidentialité

### 9. Écran paramètres (Settings)
**Contenu principal :**
- Notifications push
- Localisation
- Langue
- Mode sombre/clair
- À propos de l'application
- Support client

**Fonctionnalités :**
- Activation/désactivation des notifications
- Gestion des permissions
- Changement de langue
- Accès au support

## Flux utilisateur principal

### Flux 1 : Recherche et commande
1. Patient ouvre l'app → Écran d'accueil
2. Patient tape "Paracétamol" dans la barre de recherche
3. App affiche les pharmacies proches avec le médicament en stock
4. Patient sélectionne une pharmacie → Écran détail pharmacie
5. Patient ajoute au panier → Écran panier
6. Patient sélectionne le mode de livraison
7. Patient procède au paiement → Écran paiement
8. Patient reçoit une notification de confirmation
9. Patient peut suivre sa commande → Écran commandes

### Flux 2 : Gestion des ordonnances
1. Patient accède à l'écran "Prescriptions"
2. Patient capture ou upload une ordonnance
3. Patient sélectionne un médicament de l'ordonnance
4. Patient cherche les pharmacies disponibles
5. Patient passe la commande
6. Pharmacien valide l'ordonnance
7. Patient reçoit une notification

### Flux 3 : Suivi de commande
1. Patient accède à l'écran "Orders"
2. Patient sélectionne une commande en cours
3. Patient voit le statut et le suivi en temps réel
4. Patient reçoit des notifications de mise à jour
5. Après livraison, patient peut évaluer la commande

## Considérations de conception

- **Accessibilité** : Icônes claires avec labels texte, contraste suffisant, tailles de texte lisibles
- **Une seule main** : Tous les boutons principaux dans le tiers inférieur de l'écran
- **Sécurité** : Ordonnances protégées, paiement sécurisé, données personnelles chiffrées
- **Performance** : Chargement rapide des listes, images optimisées, cache local
- **Offline** : Historique des commandes accessible hors ligne, synchronisation au reconnexion

## Composants réutilisables

- **PharmacyCard** : Affichage d'une pharmacie (nom, distance, prix, évaluation)
- **MedicineCard** : Affichage d'un médicament (nom, dosage, prix, stock)
- **OrderCard** : Affichage d'une commande (statut, date, montant)
- **Button** : Bouton primaire et secondaire
- **SearchBar** : Barre de recherche avec autocomplétion
- **FilterChip** : Filtres rapides
- **BottomSheet** : Feuille modale pour les détails
- **NotificationBanner** : Banneau de notification

## Navigation

- **Bottom Tab Navigation** : Home, Search, Prescriptions, Orders, Profile
- **Stack Navigation** : Détails pharmacie, Détails commande, Panier, Paiement
- **Modal Navigation** : Paramètres, À propos, Support

## Icônes (SF Symbols / Material Icons)

- Accueil : `house.fill`
- Recherche : `magnifyingglass`
- Ordonnances : `doc.text`
- Commandes : `bag.fill`
- Profil : `person.fill`
- Paramètres : `gearshape.fill`
- Panier : `cart.fill`
- Localisation : `location.fill`
- Téléphone : `phone.fill`
- Notification : `bell.fill`
- Évaluation : `star.fill`
- Fermer : `xmark`
- Retour : `chevron.left`
