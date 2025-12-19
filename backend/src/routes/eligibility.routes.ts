import { Router } from 'express';
import { EligibilityController } from '../controllers/eligibility.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

router.post('/check', EligibilityController.checkEligibility);
router.get('/credit-score-info', EligibilityController.getCreditScoreInfo);

export default router;

