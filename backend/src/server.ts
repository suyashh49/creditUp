import express, { Application } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectPostgres } from './config/postgres';
import { connectMongoDB } from './config/mongodb';
import authRoutes from './routes/auth.routes';
import userRoutes from './routes/user.routes';
import cardRoutes from './routes/card.routes';
import recommendationRoutes from './routes/recommendation.routes';
import eligibilityRoutes from './routes/eligibility.routes';
import { errorHandler } from './middleware/errorHandler';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const app: Application = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'CreditUp API is running' });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);
app.use('/api/cards', cardRoutes);
app.use('/api/recommend', recommendationRoutes);
app.use('/api/eligibility', eligibilityRoutes);

// Error handling middleware
app.use(errorHandler);

// Initialize databases and start server
const startServer = async () => {
  try {
    await connectPostgres();
    await connectMongoDB();
    
    app.listen(PORT, () => {
      console.log(`🚀 Server is running on port ${PORT}`);
      console.log(`📊 Environment: ${process.env.NODE_ENV}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

export default app;

