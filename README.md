# CreditUp - Smart Credit Card Recommendation Platform

A comprehensive platform that helps users find the best credit card based on their spending patterns using AI-powered recommendations.

## 🚀 Project Overview

CreditUp is a full-stack application consisting of:

- **Backend API** (Node.js + TypeScript + Express)
- **Mobile App** (React Native + Expo)
- **Databases** (PostgreSQL for user data, MongoDB for card data)

### Key Features

✅ **Multi-Authentication System**
- Email/Password authentication
- Mobile OTP verification
- Google OAuth integration

✅ **Eligibility Assessment**
- Age, income, and employment verification
- Credit score checking guidance
- Personalized eligibility criteria

✅ **Spending Profiler**
- Detailed category-wise spending analysis
- Monthly and annual spending calculations
- Smart category detection

✅ **AI-Powered Recommendations**
- Analyzes user spending patterns
- Calculates net annual value for each card
- Considers fees, rewards, and milestones
- Ranks cards by best value match

✅ **Card Comparison**
- Side-by-side comparison of multiple cards
- Detailed reward breakdowns
- Feature comparisons

✅ **Additional Features**
- Credit score booster tips
- Card manager (coming soon)
- Reports & analytics (coming soon)

## 📁 Project Structure

```
creditUp/
├── backend/                 # Node.js API
│   ├── src/
│   │   ├── config/         # Database connections
│   │   ├── controllers/    # Business logic
│   │   ├── middleware/     # Auth & error handling
│   │   ├── models/         # Data models
│   │   ├── routes/         # API endpoints
│   │   ├── scripts/        # Utility scripts (seeding)
│   │   ├── utils/          # Helper functions
│   │   └── server.ts       # Entry point
│   ├── package.json
│   ├── tsconfig.json
│   └── .env.example
│
├── CreditUpApp/            # React Native Mobile App
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── hooks/          # Custom React hooks
│   │   ├── navigation/     # Navigation setup
│   │   ├── screens/        # All app screens
│   │   └── store/          # Redux + RTK Query
│   ├── assets/             # Images and icons
│   ├── App.tsx             # Root component
│   ├── package.json
│   └── tailwind.config.js
│
└── Reference Codes/        # UI/UX reference designs
```

## 🛠️ Technology Stack

### Backend
- **Runtime**: Node.js v18+
- **Framework**: Express.js
- **Language**: TypeScript
- **Databases**: 
  - PostgreSQL (NeonDB) - User data
  - MongoDB Atlas - Credit card data
- **Authentication**: JWT + bcrypt
- **OTP**: Custom implementation

### Frontend
- **Framework**: React Native (Expo)
- **Language**: TypeScript
- **State Management**: Redux Toolkit
- **API Client**: RTK Query
- **Navigation**: React Navigation v7
- **Styling**: NativeWind (Tailwind CSS)
- **Icons**: Material Icons

## 📦 Installation Guide

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Git
- Expo CLI: `npm install -g @expo/cli`

### Backend Setup

1. **Navigate to backend directory**

```bash
cd backend
```

2. **Install dependencies**

```bash
npm install
```

3. **Create environment file**

```bash
cp .env.example .env
```

4. **Configure .env file**

Edit `.env` with your credentials:

```env
PORT=5000
NODE_ENV=development

# NeonDB PostgreSQL
POSTGRES_HOST=your-neondb-host.neon.tech
POSTGRES_PORT=5432
POSTGRES_DB=creditup
POSTGRES_USER=your-username
POSTGRES_PASSWORD=your-password

# MongoDB Atlas
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/creditup

# JWT
JWT_SECRET=your-super-secret-key-change-this
JWT_EXPIRES_IN=7d

# SMS API (optional)
SMS_API_KEY=your-sms-api-key
```

5. **Seed the database with sample credit cards**

```bash
npm run build
node dist/scripts/seedCards.js
```

6. **Start the development server**

```bash
npm run dev
```

The backend API will be running on `http://localhost:5000`

### Frontend Setup

1. **Navigate to app directory**

```bash
cd CreditUpApp
```

2. **Install dependencies**

```bash
npm install
```

3. **Configure API endpoint**

Edit `src/store/services/apiSlice.ts`:

```typescript
// For local development
const API_BASE_URL = 'http://localhost:5000/api';

// For production
const API_BASE_URL = 'https://your-api.com/api';
```

**Note for Android Emulator**: Use `http://10.0.2.2:5000/api`
**Note for iOS Simulator**: Use `http://localhost:5000/api`

4. **Start the app**

```bash
npm start
```

5. **Run on device/emulator**

- Press `a` for Android
- Press `i` for iOS
- Scan QR code with Expo Go app

## 🗄️ Database Setup

### PostgreSQL (NeonDB)

1. Sign up at https://neon.tech
2. Create a new project
3. Copy connection string
4. Tables will be created automatically on first run

### MongoDB Atlas

1. Sign up at https://www.mongodb.com/cloud/atlas
2. Create a free cluster
3. Create a database user
4. Whitelist your IP (or use 0.0.0.0/0 for development)
5. Get connection string
6. Run the seed script to populate card data

## 🔑 API Endpoints

### Authentication
```
POST   /api/auth/register       - Register new user
POST   /api/auth/login          - Login with email/password
POST   /api/auth/send-otp       - Send OTP to mobile
POST   /api/auth/verify-otp     - Verify OTP
POST   /api/auth/google         - Google OAuth
```

### User Profile
```
GET    /api/user/profile        - Get user profile
PUT    /api/user/profile        - Update profile
POST   /api/user/spending       - Save spending data
```

### Eligibility
```
POST   /api/eligibility/check   - Check eligibility
GET    /api/eligibility/credit-score-info
```

### Recommendations
```
POST   /api/recommend/calculate - Get recommendations
POST   /api/recommend/compare   - Compare cards
```

### Cards
```
GET    /api/cards               - Get all cards
GET    /api/cards/:id           - Get card details
GET    /api/cards/banks         - Get list of banks
POST   /api/cards               - Create card (admin)
PUT    /api/cards/:id           - Update card (admin)
```

## 📱 App Flow

1. **Welcome Screen** → User lands on the app
2. **Authentication** → Register/Login
3. **Eligibility Check** → Age, income, employment, credit score
4. **Spending Profiler** → Category-wise monthly spending
5. **Recommendations** → Top card matches with value calculations
6. **Card Details** → Complete information about each card
7. **Comparison** → Compare multiple cards
8. **Profile** → Manage settings

## 🎨 Design System

### Colors
- **Primary**: `#46ec13` (Neon Green)
- **Background Dark**: `#131811`
- **Surface Dark**: `#1e2318`
- **Text Secondary**: `#a3b99d`
- **White**: `#ffffff`

### Typography
- **Headings**: Bold, 24-32px
- **Body**: Regular, 14-16px
- **Captions**: Regular, 12-14px

## 🚀 Deployment

### Backend (Render/Railway)

1. Push code to GitHub
2. Connect repository to Render/Railway
3. Set environment variables
4. Deploy

### Frontend (EAS Build)

1. Install EAS CLI: `npm install -g eas-cli`
2. Configure: `eas build:configure`
3. Build: `eas build --platform android --profile production`
4. Submit: `eas submit --platform android`

## 📊 Algorithm Logic

### Recommendation Engine

```typescript
For each eligible card:
  1. Calculate rewards per category:
     reward = spending[category] * card.rewardRate[category] * 12
  
  2. Add welcome bonus
  
  3. Add milestone benefits (if spending threshold met)
  
  4. Calculate net value:
     netValue = totalRewards - annualFee
     (Apply fee waiver if eligible)
  
  5. Sort by netValue (descending)
  
  6. Return top recommendations
```

### Eligibility Criteria

```typescript
isEligible = 
  age >= 21 && age <= 60 &&
  monthlyIncome >= 15000 &&
  creditScore >= 650 (if provided)
```

## 🧪 Testing

### Backend Tests

```bash
cd backend
npm test
```

### Frontend Tests

```bash
cd CreditUpApp
npm test
```

## 🐛 Troubleshooting

### Backend Issues

**Port already in use**
```bash
lsof -ti:5000 | xargs kill -9
```

**Database connection failed**
- Check .env credentials
- Verify network/firewall settings
- Ensure database is running

### Frontend Issues

**Metro bundler cache**
```bash
npm start -- --clear
```

**Module not found**
```bash
rm -rf node_modules
npm install
```

**Android build errors**
```bash
cd android && ./gradlew clean && cd ..
```

## 📈 Future Enhancements

- [ ] Credit score API integration (CIBIL/Experian)
- [ ] In-app card application tracking
- [ ] Push notifications for new offers
- [ ] Spending analytics dashboard
- [ ] Bill payment reminders
- [ ] Rewards redemption tracker
- [ ] Multi-language support
- [ ] Dark/Light theme toggle
- [ ] Referral program
- [ ] AI chatbot for queries

## 🤝 Contributing

1. Fork the repository
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📄 License

Proprietary - All rights reserved

## 👥 Team

- Development Team
- UI/UX Design Team
- Backend Infrastructure Team

## 📞 Support

For issues or questions:
- Email: support@creditup.com
- GitHub Issues: [Create an issue]
- Documentation: [Wiki]

## 🎯 MVP Checklist

- [x] Backend API with all endpoints
- [x] Database setup and models
- [x] Authentication system
- [x] Eligibility checker
- [x] Spending profiler
- [x] Recommendation engine
- [x] Card comparison
- [x] Mobile app with all screens
- [x] Redux state management
- [x] RTK Query integration
- [x] Beautiful UI/UX
- [ ] Production deployment
- [ ] App store submission
- [ ] User testing
- [ ] Marketing website

---

Built with ❤️ for First Jobbers

