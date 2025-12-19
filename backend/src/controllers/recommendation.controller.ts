import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { UserModel } from '../models/User.model';
import CreditCard from '../models/CreditCard.model';

interface SpendingData {
  groceries: number;
  rent: number;
  utilities: number;
  fuel: number;
  dining: number;
  travel: number;
  entertainment: number;
  online_general: number;
  offline_general: number;
  [key: string]: number;
}

export class RecommendationController {
  // Calculate card recommendations based on spending
  static async calculateRecommendations(req: AuthRequest, res: Response) {
    try {
      const userId = req.userId!;

      // Get user profile
      const profile = await UserModel.getProfile(userId);

      if (!profile || !profile.spending_data) {
        return res.status(400).json({
          success: false,
          message: 'Please complete your spending profile first'
        });
      }

      if (!profile.is_eligible) {
        return res.status(400).json({
          success: false,
          message: 'You are not currently eligible for credit cards. Please check eligibility first.'
        });
      }

      const spendingData: SpendingData = profile.spending_data;
      const userIncome = profile.monthly_salary || 0;
      const userCreditScore = profile.credit_score || 650;

      // Fetch all active cards that match user's criteria
      const eligibleCards = await CreditCard.find({
        is_active: true,
        min_income: { $lte: userIncome },
        min_credit_score: { $lte: userCreditScore }
      });

      if (eligibleCards.length === 0) {
        return res.json({
          success: true,
          message: 'No cards match your criteria at the moment',
          data: {
            recommendations: [],
            total_monthly_spend: Object.values(spendingData).reduce((a, b) => a + b, 0)
          }
        });
      }

      // Calculate value for each card
      const recommendations = eligibleCards.map(card => {
        let totalRewards = 0;
        let categoryBreakdown: any = {};

        // Calculate rewards for each spending category
        Object.keys(spendingData).forEach(category => {
          const monthlySpend = spendingData[category] || 0;
          const annualSpend = monthlySpend * 12;
          const rewardRate = card.reward_matrix[category] || card.reward_matrix.offline_general || 0;
          const categoryReward = annualSpend * rewardRate;

          totalRewards += categoryReward;
          
          if (monthlySpend > 0) {
            categoryBreakdown[category] = {
              monthly_spend: monthlySpend,
              annual_spend: annualSpend,
              reward_rate: rewardRate,
              annual_reward: categoryReward
            };
          }
        });

        // Add welcome bonus
        totalRewards += card.welcome_bonus;

        // Add milestone benefits (simplified)
        const totalAnnualSpend = Object.values(spendingData).reduce((a, b) => a + b, 0) * 12;
        card.milestone_benefits.forEach(milestone => {
          if (totalAnnualSpend >= milestone.spend_amount) {
            totalRewards += milestone.benefit_value;
          }
        });

        // Calculate net annual value
        let netAnnualFee = card.fees.annual;
        if (card.fees.waiver_spend > 0 && totalAnnualSpend >= card.fees.waiver_spend) {
          netAnnualFee = 0;
        }

        const netValue = totalRewards - netAnnualFee;

        return {
          card_id: card._id,
          card_name: card.card_name,
          bank_name: card.bank_name,
          card_type: card.card_type,
          total_rewards: Math.round(totalRewards),
          annual_fee: card.fees.annual,
          joining_fee: card.fees.joining,
          net_annual_value: Math.round(netValue),
          category_breakdown: categoryBreakdown,
          features: card.features,
          best_for: card.best_for,
          card_image_url: card.card_image_url,
          apply_url: card.apply_url,
          fee_waiver_eligible: card.fees.waiver_spend > 0 && totalAnnualSpend >= card.fees.waiver_spend
        };
      });

      // Sort by net annual value
      recommendations.sort((a, b) => b.net_annual_value - a.net_annual_value);

      // Get top 5 recommendations
      const topRecommendations = recommendations.slice(0, 5);

      res.json({
        success: true,
        message: 'Recommendations calculated successfully',
        data: {
          recommendations: topRecommendations,
          total_cards_analyzed: eligibleCards.length,
          total_monthly_spend: Object.values(spendingData).reduce((a, b) => a + b, 0),
          total_annual_spend: Object.values(spendingData).reduce((a, b) => a + b, 0) * 12
        }
      });
    } catch (error: any) {
      console.error('Calculate recommendations error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to calculate recommendations'
      });
    }
  }

  // Compare specific cards
  static async compareCards(req: AuthRequest, res: Response) {
    try {
      const { card_ids } = req.body;

      if (!card_ids || !Array.isArray(card_ids) || card_ids.length < 2) {
        return res.status(400).json({
          success: false,
          message: 'Please provide at least 2 card IDs to compare'
        });
      }

      const userId = req.userId!;
      const profile = await UserModel.getProfile(userId);

      if (!profile || !profile.spending_data) {
        return res.status(400).json({
          success: false,
          message: 'Please complete your spending profile first'
        });
      }

      const cards = await CreditCard.find({
        _id: { $in: card_ids }
      });

      if (cards.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'No cards found with provided IDs'
        });
      }

      const spendingData: SpendingData = profile.spending_data;
      const totalAnnualSpend = Object.values(spendingData).reduce((a, b) => a + b, 0) * 12;

      const comparison = cards.map(card => {
        let totalRewards = 0;

        Object.keys(spendingData).forEach(category => {
          const annualSpend = (spendingData[category] || 0) * 12;
          const rewardRate = card.reward_matrix[category] || card.reward_matrix.offline_general || 0;
          totalRewards += annualSpend * rewardRate;
        });

        totalRewards += card.welcome_bonus;

        let netAnnualFee = card.fees.annual;
        if (card.fees.waiver_spend > 0 && totalAnnualSpend >= card.fees.waiver_spend) {
          netAnnualFee = 0;
        }

        return {
          card_id: card._id,
          card_name: card.card_name,
          bank_name: card.bank_name,
          total_rewards: Math.round(totalRewards),
          annual_fee: card.fees.annual,
          joining_fee: card.fees.joining,
          net_value: Math.round(totalRewards - netAnnualFee),
          reward_matrix: card.reward_matrix,
          features: card.features,
          min_income: card.min_income,
          min_credit_score: card.min_credit_score,
          best_for: card.best_for,
          apply_url: card.apply_url
        };
      });

      res.json({
        success: true,
        data: {
          comparison,
          user_annual_spend: totalAnnualSpend
        }
      });
    } catch (error: any) {
      console.error('Compare cards error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to compare cards'
      });
    }
  }
}

