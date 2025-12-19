import { Router } from 'express';
import { RecommendationController } from '../controllers/recommendation.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

router.post('/calculate', RecommendationController.calculateRecommendations);
router.post('/compare', RecommendationController.compareCards);

export default router;

