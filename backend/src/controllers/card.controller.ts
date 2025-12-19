import { Request, Response } from 'express';
import CreditCard from '../models/CreditCard.model';

export class CardController {
  // Get all cards
  static async getAllCards(req: Request, res: Response) {
    try {
      const { 
        bank_name, 
        card_type, 
        min_income, 
        max_income,
        min_credit_score 
      } = req.query;

      let query: any = { is_active: true };

      if (bank_name) {
        query.bank_name = bank_name;
      }

      if (card_type) {
        query.card_type = card_type;
      }

      if (min_income) {
        query.min_income = { $gte: parseInt(min_income as string) };
      }

      if (max_income) {
        query.min_income = { ...query.min_income, $lte: parseInt(max_income as string) };
      }

      if (min_credit_score) {
        query.min_credit_score = { $lte: parseInt(min_credit_score as string) };
      }

      const cards = await CreditCard.find(query)
        .select('-__v')
        .sort({ bank_name: 1, card_name: 1 });

      res.json({
        success: true,
        data: {
          cards,
          count: cards.length
        }
      });
    } catch (error: any) {
      console.error('Get all cards error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to fetch cards'
      });
    }
  }

  // Get card by ID
  static async getCardById(req: Request, res: Response) {
    try {
      const { id } = req.params;

      const card = await CreditCard.findById(id);

      if (!card) {
        return res.status(404).json({
          success: false,
          message: 'Card not found'
        });
      }

      res.json({
        success: true,
        data: { card }
      });
    } catch (error: any) {
      console.error('Get card by ID error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to fetch card'
      });
    }
  }

  // Get banks list
  static async getBanks(req: Request, res: Response) {
    try {
      const banks = await CreditCard.distinct('bank_name', { is_active: true });

      res.json({
        success: true,
        data: { banks }
      });
    } catch (error: any) {
      console.error('Get banks error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to fetch banks'
      });
    }
  }

  // Admin: Create card (for seeding data)
  static async createCard(req: Request, res: Response) {
    try {
      const cardData = req.body;

      const card = await CreditCard.create(cardData);

      res.status(201).json({
        success: true,
        message: 'Card created successfully',
        data: { card }
      });
    } catch (error: any) {
      console.error('Create card error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to create card'
      });
    }
  }

  // Admin: Update card
  static async updateCard(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const updates = req.body;

      const card = await CreditCard.findByIdAndUpdate(
        id,
        { $set: updates },
        { new: true, runValidators: true }
      );

      if (!card) {
        return res.status(404).json({
          success: false,
          message: 'Card not found'
        });
      }

      res.json({
        success: true,
        message: 'Card updated successfully',
        data: { card }
      });
    } catch (error: any) {
      console.error('Update card error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to update card'
      });
    }
  }
}

