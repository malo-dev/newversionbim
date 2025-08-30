# BIM App - Application de Paiement Mobile

BIM App est une application mobile moderne de paiement et de gestion financière développée avec React Native et Expo. Elle offre une interface utilisateur élégante avec un design glassmorphism et des fonctionnalités complètes de portefeuille numérique.

## 🚀 Fonctionnalités

### 🔐 Authentification
- Inscription et connexion sécurisées
- Authentification biométrique (empreinte digitale, Face ID)
- Authentification à deux facteurs (2FA)
- Gestion de code PIN
- Écran d'onboarding interactif

### 💰 Portefeuille Digital
- Gestion du solde BIM
- Historique des transactions
- Rechargement de compte (bureau ou à distance)
- Transferts d'argent entre utilisateurs
- Paiements QR code

### 🏢 Réseau d'Entreprises
- Découverte d'entreprises partenaires
- Recherche et filtrage par catégories
- Profils détaillés des entreprises
- Catalogue de produits et services
- Système d'évaluation et commentaires

### 📱 QR Code
- Scanner QR pour paiements
- Générateur de QR codes personnalisés
- Partage de liens de paiement
- Paiements fixes ou flexibles

### 📊 Suivi et Analytics
- Statistiques de dépenses
- Suivi de carburant
- Analytics détaillées
- Rapports personnalisés

### 💎 Abonnements Premium
- Plans Basic, Premium et Premium Annuel
- Fonctionnalités avancées
- Cashback et récompenses
- Support prioritaire

## 🛠️ Technologies Utilisées

- **React Native** - Framework mobile cross-platform
- **Expo** - Plateforme de développement
- **TypeScript** - Typage statique
- **React Navigation** - Navigation entre écrans
- **React Hook Form** - Gestion des formulaires
- **Yup** - Validation de schémas
- **Expo Linear Gradient** - Dégradés
- **Expo Blur** - Effets de flou
- **React Native SVG** - Graphiques vectoriels
- **Expo Camera** - Accès à la caméra
- **React Native QRCode SVG** - Génération de QR codes

## 📦 Installation

### Prérequis
- Node.js (version 18 ou supérieure)
- npm ou yarn
- Expo CLI
- Expo Go app sur votre téléphone (pour les tests)

### Étapes d'installation

1. **Cloner le repository**
   ```bash
   git clone <repository-url>
   cd bimapp
   ```

2. **Installer les dépendances**
   ```bash
   npm install
   # ou
   yarn install
   ```

3. **Démarrer le serveur de développement**
   ```bash
   npm start
   # ou
   yarn start
   ```

4. **Lancer sur un appareil**
   - Scannez le QR code avec l'app Expo Go
   - Ou utilisez un émulateur Android/iOS

## 🏗️ Structure du Projet

```
bimapp/
├── src/
│   ├── components/          # Composants réutilisables
│   │   ├── common/         # Composants de base
│   │   ├── forms/          # Composants de formulaires
│   │   └── index.ts        # Exports centralisés
│   ├── constants/          # Constantes et thème
│   │   └── theme.ts        # Configuration du thème
│   ├── hooks/              # Hooks personnalisés
│   │   ├── useAuth.ts      # Authentification
│   │   ├── useWallet.ts    # Portefeuille
│   │   ├── usePayment.ts   # Paiements
│   │   └── index.ts        # Exports centralisés
│   ├── navigation/         # Configuration de navigation
│   │   ├── AppNavigator.tsx
│   │   ├── AuthNavigator.tsx
│   │   ├── MainNavigator.tsx
│   │   └── index.ts
│   ├── screens/            # Écrans de l'application
│   │   ├── auth/           # Écrans d'authentification
│   │   ├── main/           # Écrans principaux
│   │   └── index.ts
│   ├── services/           # Services et API
│   │   ├── authService.ts
│   │   ├── dataService.ts
│   │   └── storageService.ts
│   ├── types/              # Types TypeScript
│   │   └── index.ts
│   └── utils/              # Utilitaires
│       └── index.ts
├── App.tsx                 # Point d'entrée principal
├── package.json            # Dépendances
└── README.md              # Documentation
```

## 🎨 Design System

L'application utilise un design system cohérent avec :

- **Glassmorphism** : Effets de verre avec transparence et flou
- **Dégradés** : Couleurs vibrantes et modernes
- **Typographie** : Hiérarchie claire et lisible
- **Espacement** : Système d'espacement cohérent
- **Couleurs** : Palette de couleurs harmonieuse

## 🔧 Configuration

### Variables d'environnement
Créez un fichier `.env` à la racine du projet :

```env
API_BASE_URL=https://api.bimapp.com
API_KEY=your_api_key_here
ENVIRONMENT=development
```

### Personnalisation du thème
Modifiez le fichier `src/constants/theme.ts` pour personnaliser :
- Couleurs
- Typographie
- Espacement
- Bordures
- Ombres

## 📱 Fonctionnalités par Écran

### Authentification
- **Onboarding** : Introduction à l'application
- **Connexion** : Authentification utilisateur
- **Inscription** : Création de compte

### Principal
- **Accueil** : Vue d'ensemble du compte
- **Réseau** : Découverte d'entreprises
- **Catégories** : Navigation par secteurs
- **Portefeuille** : Gestion financière
- **Profil** : Paramètres utilisateur

### Fonctionnalités Avancées
- **Scanner QR** : Paiements par QR code
- **Générateur QR** : Création de codes de paiement
- **Détails Entreprise** : Informations complètes
- **Détails Produit** : Fiches produits
- **Abonnements** : Gestion Premium
- **Suivi Carburant** : Analytics de consommation

## 🧪 Tests

```bash
# Lancer les tests
npm test

# Tests avec couverture
npm run test:coverage

# Tests en mode watch
npm run test:watch
```

## 🚀 Déploiement

### Build de production
```bash
# Android
npm run build:android

# iOS
npm run build:ios

# Web
npm run build:web
```

### Publication sur les stores
```bash
# Soumettre à Google Play
eas submit --platform android

# Soumettre à App Store
eas submit --platform ios
```

## 🤝 Contribution

1. Fork le projet
2. Créez une branche feature (`git checkout -b feature/AmazingFeature`)
3. Committez vos changements (`git commit -m 'Add some AmazingFeature'`)
4. Push vers la branche (`git push origin feature/AmazingFeature`)
5. Ouvrez une Pull Request

## 📄 Licence

Ce projet est sous licence MIT. Voir le fichier `LICENSE` pour plus de détails.

## 📞 Support

Pour toute question ou support :
- Email : support@bimapp.com
- Documentation : [docs.bimapp.com](https://docs.bimapp.com)
- Issues : [GitHub Issues](https://github.com/bimapp/issues)

## 🔄 Changelog

### Version 1.0.0
- ✨ Première version de l'application
- 🔐 Système d'authentification complet
- 💰 Portefeuille digital fonctionnel
- 🏢 Réseau d'entreprises partenaires
- 📱 Paiements QR code
- 📊 Analytics et suivi
- 💎 Système d'abonnements

---

**BIM App** - Votre portefeuille numérique nouvelle génération 🚀