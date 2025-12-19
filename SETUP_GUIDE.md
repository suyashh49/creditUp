# CreditUp Complete Setup Guide

This guide will walk you through setting up the entire CreditUp platform from scratch.

## ⏱️ Estimated Time: 30-45 minutes

---

## Step 1: Clone or Navigate to Project

```bash
cd /Users/suyash.bhagat/creditUp
```

---

## Step 2: Backend Setup (15-20 minutes)

### 2.1 Install Backend Dependencies

```bash
cd backend
npm install
```

### 2.2 Setup PostgreSQL (NeonDB)

1. Go to https://neon.tech
2. Sign up / Login
3. Click "Create Project"
4. Name it "CreditUp"
5. Copy the connection string

### 2.3 Setup MongoDB Atlas

1. Go to https://www.mongodb.com/cloud/atlas
2. Sign up / Login
3. Create a free M0 cluster
4. Create a database user (username & password)
5. Network Access → Add IP Address → Allow from Anywhere (0.0.0.0/0)
6. Connect → Connect your application → Copy connection string
7. Replace `<password>` in the string with your password

### 2.4 Create .env File

```bash
# Create .env file in backend directory
touch .env
```

Add the following content (replace with your actual values):

```env
PORT=5000
NODE_ENV=development

# PostgreSQL (NeonDB)
POSTGRES_HOST=your-project.neon.tech
POSTGRES_PORT=5432
POSTGRES_DB=creditup
POSTGRES_USER=your-username
POSTGRES_PASSWORD=your-password

# MongoDB Atlas
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/creditup

# JWT Secret (generate a random string)
JWT_SECRET=your-very-secure-random-secret-key-min-32-chars
JWT_EXPIRES_IN=7d

# Firebase (Optional - for production OTP)
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_CLIENT_EMAIL=your-email
FIREBASE_PRIVATE_KEY=your-key

# SMS API (Optional)
SMS_API_KEY=your-sms-api-key
```

### 2.5 Build and Seed Database

```bash
# Build TypeScript
npm run build

# Seed MongoDB with sample credit cards
node dist/scripts/seedCards.js
```

You should see:
```
✅ Connected to MongoDB
🗑️  Cleared existing cards
✅ Inserted 10 credit cards
📊 Seeding complete!
```

### 2.6 Start Backend Server

```bash
npm run dev
```

You should see:
```
✅ PostgreSQL connected successfully
✅ Database tables created/verified
✅ MongoDB connected successfully
🚀 Server is running on port 5000
📊 Environment: development
```

**Keep this terminal open!**

### 2.7 Test Backend (New Terminal)

Open a new terminal and test:

```bash
curl http://localhost:5000/health
```

Expected response:
```json
{"status":"OK","message":"CreditUp API is running"}
```

---

## Step 3: Frontend Setup (10-15 minutes)

### 3.1 Install Frontend Dependencies

Open a **new terminal** (keep backend running):

```bash
cd /Users/suyash.bhagat/creditUp/CreditUpApp
npm install
```

### 3.2 Configure API Endpoint

Edit `src/store/services/apiSlice.ts`:

```typescript
// Line 5: Update API_BASE_URL
const API_BASE_URL = 'http://localhost:5000/api';

// For Android Emulator, use:
// const API_BASE_URL = 'http://10.0.2.2:5000/api';

// For physical device on same network, use your computer's IP:
// const API_BASE_URL = 'http://192.168.1.XXX:5000/api';
```

### 3.3 Start Expo Development Server

```bash
npm start
```

You should see a QR code and menu.

### 3.4 Run on Device

**Option A: Physical Device**
1. Install "Expo Go" app from App Store / Play Store
2. Scan the QR code
3. App will load

**Option B: Android Emulator**
1. Open Android Studio
2. Start an emulator
3. In Expo terminal, press `a`

**Option C: iOS Simulator (Mac only)**
1. In Expo terminal, press `i`

---

## Step 4: Test the Complete Flow

### 4.1 Register a New User

1. Open the app
2. Click "Get Started"
3. Fill in registration form:
   - Name: Test User
   - Email: test@example.com
   - Mobile: 9876543210
   - Password: test123
4. Click "Create Account"

### 4.2 Check Eligibility

1. Enter details:
   - Age: 25
   - Monthly Salary: 50000
   - Employment: Salaried - Private Sector
   - Credit Score: 750 (optional)
2. Click "Check Eligibility"
3. You should see "Eligible" message

### 4.3 Create Spending Profile

1. Enter monthly spending:
   - Groceries: 5000
   - Rent: 20000
   - Utilities: 2000
   - Fuel: 3000
   - Dining: 4000
   - Online Shopping: 8000
2. Click "Save & Continue"

### 4.4 View Recommendations

1. You should see personalized card recommendations
2. Cards are ranked by net annual value
3. Click on a card to see details

### 4.5 Compare Cards

1. Long press on a card to enter selection mode
2. Select 2-3 cards
3. Click "Compare X Cards"
4. View side-by-side comparison

---

## Step 5: Verify Everything Works

### Backend Checklist

- [ ] Backend server running without errors
- [ ] Health endpoint responds
- [ ] PostgreSQL connected
- [ ] MongoDB connected
- [ ] 10 credit cards seeded

### Frontend Checklist

- [ ] App loads successfully
- [ ] Registration works
- [ ] Login works
- [ ] Eligibility check works
- [ ] Spending profiler works
- [ ] Recommendations load
- [ ] Card details display
- [ ] Comparison works

---

## Common Issues & Solutions

### Issue: "Cannot connect to server"

**Solution:**
- Check if backend is running
- Verify API_BASE_URL is correct
- For Android Emulator, use `http://10.0.2.2:5000/api`
- For physical device, use your computer's local IP

### Issue: "Database connection failed"

**Solution:**
- Verify .env credentials
- Check internet connection
- Ensure NeonDB/MongoDB Atlas are accessible
- Check IP whitelist in MongoDB Atlas

### Issue: "Metro bundler errors"

**Solution:**
```bash
npm start -- --clear
```

### Issue: "Module not found"

**Solution:**
```bash
rm -rf node_modules
npm install
```

### Issue: "Port 5000 already in use"

**Solution:**
```bash
# Find and kill process
lsof -ti:5000 | xargs kill -9

# Or use a different port
PORT=5001 npm run dev
```

---

## Development Tips

### Hot Reload

Both backend and frontend support hot reload:
- **Backend**: Automatically restarts on file changes (nodemon)
- **Frontend**: Automatically refreshes on save (Expo)

### Debugging

**Backend:**
```bash
# View logs in terminal where backend is running
```

**Frontend:**
```bash
# In Expo, press 'd' for developer menu
# Press 'j' to open Chrome DevTools
```

### Database Management

**View PostgreSQL data:**
```bash
# Connect using any PostgreSQL client with NeonDB credentials
```

**View MongoDB data:**
```bash
# Use MongoDB Compass or Atlas web interface
```

---

## Next Steps

1. **Customize Cards**: Add more credit cards via the seeding script
2. **Update UI**: Modify screens in `CreditUpApp/src/screens/`
3. **Add Features**: Extend functionality as needed
4. **Deploy**: Follow deployment guide in README.md

---

## Getting Help

If you encounter issues:

1. Check the error message carefully
2. Look in the troubleshooting section above
3. Check backend terminal for API errors
4. Check frontend terminal for build errors
5. Verify all environment variables are set correctly

---

## Success!

If you've reached here and everything works, congratulations! 🎉

You now have a fully functional credit card recommendation platform.

### What You've Built:

- ✅ RESTful API with authentication
- ✅ Smart recommendation engine
- ✅ Beautiful mobile app
- ✅ Complete user flow from signup to recommendations
- ✅ Card comparison feature
- ✅ Production-ready architecture

### Ready for:

- User testing
- Feature additions
- Production deployment
- App store submission

Happy coding! 🚀

