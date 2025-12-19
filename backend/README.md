# CreditUp Backend API

Backend API for the CreditUp platform - Your personal credit card recommendation engine.

## Tech Stack

- **Runtime**: Node.js + TypeScript
- **Framework**: Express.js
- **Databases**: 
  - PostgreSQL (NeonDB) - User data
  - MongoDB Atlas - Credit card data
- **Authentication**: JWT + bcrypt
- **OTP**: Custom implementation (integrate with SMS gateway)

## Setup Instructions

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Environment Configuration

Create a `.env` file in the backend directory:

```bash
cp .env.example .env
```

Update the `.env` file with your actual credentials:

- **NeonDB**: Sign up at https://neon.tech
- **MongoDB Atlas**: Sign up at https://www.mongodb.com/cloud/atlas
- **JWT_SECRET**: Generate a secure random string

### 3. Database Setup

The PostgreSQL tables will be created automatically when you start the server.

To seed the MongoDB with sample credit cards:

```bash
npm run seed
```

### 4. Run the Server

Development mode:
```bash
npm run dev
```

Production build:
```bash
npm run build
npm start
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register with email/password
- `POST /api/auth/login` - Login with email/password
- `POST /api/auth/send-otp` - Send OTP to mobile
- `POST /api/auth/verify-otp` - Verify OTP and login/register
- `POST /api/auth/google` - Google OAuth login

### User Profile
- `GET /api/user/profile` - Get user profile (requires auth)
- `PUT /api/user/profile` - Update profile (requires auth)
- `POST /api/user/spending` - Save spending data (requires auth)

### Eligibility
- `POST /api/eligibility/check` - Check credit card eligibility (requires auth)
- `GET /api/eligibility/credit-score-info` - Get credit score checking info

### Recommendations
- `POST /api/recommend/calculate` - Get card recommendations (requires auth)
- `POST /api/recommend/compare` - Compare multiple cards (requires auth)

### Cards
- `GET /api/cards` - Get all cards (with filters)
- `GET /api/cards/banks` - Get list of banks
- `GET /api/cards/:id` - Get specific card details
- `POST /api/cards` - Create card (admin)
- `PUT /api/cards/:id` - Update card (admin)

## Project Structure

```
backend/
├── src/
│   ├── config/          # Database configurations
│   ├── controllers/     # Request handlers
│   ├── middleware/      # Auth & error handling
│   ├── models/          # Database models
│   ├── routes/          # API routes
│   ├── scripts/         # Utility scripts (seeding)
│   ├── utils/           # Helper functions
│   └── server.ts        # Entry point
├── .env.example
├── package.json
└── tsconfig.json
```

## Key Features

1. **Multi-Auth Support**: Email/Password, Mobile OTP, Google OAuth
2. **Eligibility Check**: Validates age, income, and credit score
3. **Smart Recommendations**: Calculates best cards based on spending patterns
4. **Card Comparison**: Side-by-side comparison of multiple cards
5. **Secure**: JWT authentication, password hashing, SQL injection prevention

## Development Notes

- Server runs on port 5000 by default
- All authenticated routes require `Authorization: Bearer <token>` header
- OTP expires in 10 minutes
- JWT tokens expire in 7 days
- In development mode, OTP is returned in API response for testing

## Production Deployment

### Recommended Platforms (Free Tier)
- **Render** (https://render.com)
- **Railway** (https://railway.app)
- **Fly.io** (https://fly.io)

### Deployment Steps
1. Push code to GitHub
2. Connect repository to hosting platform
3. Set environment variables
4. Deploy

## Future Enhancements

- [ ] Integrate with actual SMS gateway (Twilio, MSG91)
- [ ] Add rate limiting and API throttling
- [ ] Implement caching (Redis)
- [ ] Add comprehensive logging (Winston)
- [ ] Credit score API integration (CIBIL/Experian)
- [ ] Card application tracking
- [ ] Push notifications
- [ ] Analytics and insights

## Support

For issues and questions, please open an issue on GitHub.

