# 🚀 CreditUp - Quick Start Guide

Get up and running in 10 minutes!

---

## Prerequisites Check

- [ ] Node.js v18+ installed (`node --version`)
- [ ] npm installed (`npm --version`)
- [ ] Code editor (VS Code recommended)
- [ ] Terminal access

---

## Step 1: Backend (5 minutes)

### 1.1 Install Dependencies
```bash
cd backend
npm install
```

### 1.2 Setup Environment
```bash
# Create .env file
cp .env.example .env
```

**Edit .env file with your credentials:**

**NeonDB** (Free PostgreSQL): https://neon.tech
```env
POSTGRES_HOST=your-project.neon.tech
POSTGRES_USER=your-username
POSTGRES_PASSWORD=your-password
POSTGRES_DB=creditup
```

**MongoDB Atlas** (Free): https://mongodb.com/cloud/atlas
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/creditup
```

**JWT Secret** (Any random string):
```env
JWT_SECRET=my-super-secret-key-change-this-in-production-min-32-chars
```

### 1.3 Seed Database
```bash
npm run build
node dist/scripts/seedCards.js
```

### 1.4 Start Server
```bash
npm run dev
```

✅ **Backend running at http://localhost:5000**

---

## Step 2: Frontend (5 minutes)

Open a **NEW terminal** (keep backend running)

### 2.1 Install Dependencies
```bash
cd CreditUpApp
npm install
```

### 2.2 Configure API
Edit `src/store/services/apiSlice.ts` line 5:

```typescript
const API_BASE_URL = 'http://localhost:5000/api';

// For Android Emulator:
// const API_BASE_URL = 'http://10.0.2.2:5000/api';
```

### 2.3 Start App
```bash
npm start
```

### 2.4 Run on Device
- **Press 'a'** for Android Emulator
- **Press 'i'** for iOS Simulator (Mac only)
- **Scan QR** with Expo Go app on physical device

✅ **App is running!**

---

## Step 3: Test It Out! (2 minutes)

### Create Account
1. Click "Get Started"
2. Register with:
   - Name: Test User
   - Email: test@test.com
   - Mobile: 9876543210
   - Password: test123

### Check Eligibility
- Age: 25
- Salary: 50000
- Employment: Salaried - Private Sector
- Credit Score: 750

### Add Spending
- Groceries: 5000
- Rent: 20000
- Online Shopping: 8000
- (Add more as needed)

### View Recommendations
✨ See personalized card suggestions!

---

## 🎉 Success!

You now have CreditUp running locally!

---

## Common Issues

### "Cannot connect to server"
- Check if backend is running (Terminal 1)
- Verify API_BASE_URL is correct
- For Android Emulator: Use `http://10.0.2.2:5000/api`

### "Database connection failed"
- Check .env credentials
- Ensure internet connection
- Verify MongoDB Atlas IP whitelist (allow all: 0.0.0.0/0)

### "Port 5000 in use"
```bash
lsof -ti:5000 | xargs kill -9
npm run dev
```

### "Module not found"
```bash
rm -rf node_modules
npm install
```

---

## Next Steps

- Read [SETUP_GUIDE.md](SETUP_GUIDE.md) for detailed instructions
- Read [README.md](README.md) for full documentation
- Read [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md) for technical details

---

## Need Help?

Check the troubleshooting sections in:
- `SETUP_GUIDE.md` - Detailed setup
- `backend/README.md` - Backend docs
- `CreditUpApp/README.md` - Frontend docs

---

**Happy Coding! 🚀**

