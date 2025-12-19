import { Router } from 'express';
import { CardController } from '../controllers/card.controller';

const router = Router();

router.get('/', CardController.getAllCards);
router.get('/banks', CardController.getBanks);
router.get('/:id', CardController.getCardById);

// Admin routes (add authentication middleware in production)
router.post('/', CardController.createCard);
router.put('/:id', CardController.updateCard);

export default router;

