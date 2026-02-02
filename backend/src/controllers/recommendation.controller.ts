import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { UserModel } from '../models/User.model';
import CreditCard, { ICreditCard } from '../models/CreditCard.model';

interface SpendingData {
  groceries: number;
  rent: number;
  utilities: number;
  fuel: number;
  dining: number;
  travel: number;
  entertainment: number;
  online_general: number;
  offline_general?: number;
  [key: string]: number | undefined;
}

interface CategoryBreakdown {
  monthly_spend: number;
  annual_spend: number;
  reward_rate: number;
  raw_reward: number;
  capped_reward: number;
}

interface CardScore {
  card_id: string;
  card_name: string;
  bank_name: string;
  network: string;
  card_type: string;
  total_rewards: number;
  capped_total_rewards: number;
  fuel_surcharge_savings: number;
  annual_fee: number;
  joining_fee: number;
  net_annual_value: number;
  category_breakdown: { [key: string]: CategoryBreakdown };
  features: string[];
  best_for: string[];
  card_image_url?: string;
  credit_card_image?: string;
  apply_url: string;
  fee_waiver_eligible: boolean;
  lounge_access: any;
  insurance_benefits: any;
  exclusions: string[];
}

// Helper function to sum spending data values
function sumSpendingData(spendingData: SpendingData): number {
  return Object.values(spendingData).reduce((sum: number, val) => sum + (val || 0), 0);
}

export class RecommendationController {
  /**
   * Get the reward rate for a spending category, with fallback logic
   * If offline_general is not available in spending data, use online_general rate
   */
  private static getRewardRate(card: ICreditCard, category: string): number {
    const rewardMatrix = card.reward_matrix;

    // Direct category match - ensure it's a number (not accelerated_spend object)
    const rate = rewardMatrix[category];
    if (rate !== undefined && typeof rate === 'number') {
      return rate;
    }

    // Fallback: use online_general for any unmatched category
    return rewardMatrix.online_general || 0;
  }

  /**
   * Apply category caps to rewards
   */
  private static applyCategoryCap(
    categoryReward: number,
    category: string,
    card: ICreditCard
  ): number {
    const categoryCaps = card.reward_caps?.category_caps;

    if (!categoryCaps) return categoryReward;

    // Check if this category has a cap (handle both Map and object)
    let cap: number | undefined;
    if (categoryCaps instanceof Map) {
      cap = categoryCaps.get(category);
    } else {
      cap = (categoryCaps as any)[category];
    }

    if (cap !== undefined && cap > 0) {
      // Cap is monthly, convert to annual
      const annualCap = cap * 12;
      return Math.min(categoryReward, annualCap);
    }

    return categoryReward;
  }

  /**
   * Apply shared capping rules (e.g., combined cap for fuel + grocery)
   */
  private static applySharedCaps(
    categoryRewards: { [key: string]: number },
    card: ICreditCard
  ): { [key: string]: number } {
    const sharedRules = card.reward_caps?.shared_capping_rules || [];
    const cappedRewards = { ...categoryRewards };

    for (const rule of sharedRules) {
      const { categories, cap_amount } = rule;
      if (!categories || categories.length === 0 || !cap_amount) continue;

      // Sum rewards for all categories in this shared bucket
      let totalInBucket = 0;
      for (const cat of categories) {
        totalInBucket += cappedRewards[cat] || 0;
      }

      // If over cap, proportionally reduce each category
      const annualCap = cap_amount * 12;
      if (totalInBucket > annualCap && totalInBucket > 0) {
        const ratio = annualCap / totalInBucket;
        for (const cat of categories) {
          if (cappedRewards[cat]) {
            cappedRewards[cat] = cappedRewards[cat] * ratio;
          }
        }
      }
    }

    return cappedRewards;
  }

  /**
   * Apply overall monthly cap
   */
  private static applyOverallCap(totalRewards: number, card: ICreditCard): number {
    const overallCap = card.reward_caps?.overall_monthly_cap;

    // -1 means unlimited
    if (!overallCap || overallCap < 0) return totalRewards;

    const annualCap = overallCap * 12;
    return Math.min(totalRewards, annualCap);
  }

  /**
   * Calculate fuel surcharge savings
   */
  private static calculateFuelSurchargeSavings(
    monthlyFuelSpend: number,
    card: ICreditCard
  ): number {
    const fuelWaiver = card.fees?.fuel_surcharge_waiver;

    if (!fuelWaiver?.enabled) return 0;

    // Typical fuel surcharge is ~1% of transaction amount
    const typicalSurchargeRate = 0.01;
    const monthlySurcharge = monthlyFuelSpend * typicalSurchargeRate;

    // Apply monthly waiver cap
    const maxWaiver = fuelWaiver.max_waiver_per_month || 0;
    const monthlyWaiver = maxWaiver > 0
      ? Math.min(monthlySurcharge, maxWaiver)
      : monthlySurcharge;

    return monthlyWaiver * 12;
  }

  /**
   * Parse min_income string to number for comparison
   */
  private static parseMinIncome(minIncome: string): number {
    if (!minIncome || minIncome === 'NA') return 0;

    // Remove commas and parse
    const cleaned = minIncome.replace(/,/g, '').replace(/[^0-9]/g, '');
    return parseInt(cleaned) || 0;
  }

  /**
   * Calculate card recommendations based on spending
   */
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
      const userAnnualIncome = userIncome * 12;
      const userCreditScore = profile.credit_score || 650;

      // Fetch all active cards
      const allCards = await CreditCard.find({ is_active: true });

      // Filter cards based on user's income and credit score
      const eligibleCards = allCards.filter(card => {
        const minIncomeRequired = RecommendationController.parseMinIncome(card.min_income);
        return minIncomeRequired <= userAnnualIncome &&
          card.min_credit_score <= userCreditScore;
      });

      if (eligibleCards.length === 0) {
        return res.json({
          success: true,
          message: 'No cards match your criteria at the moment',
          data: {
            recommendations: [],
            total_cards_analyzed: allCards.length,
            total_monthly_spend: sumSpendingData(spendingData),
            total_annual_spend: sumSpendingData(spendingData) * 12
          }
        });
      }

      // Calculate value for each card
      const recommendations: CardScore[] = eligibleCards.map(card => {
        const categoryBreakdown: { [key: string]: CategoryBreakdown } = {};
        const rawCategoryRewards: { [key: string]: number } = {};

        // Calculate rewards for each spending category
        Object.keys(spendingData).forEach(category => {
          const monthlySpend = spendingData[category] || 0;
          if (monthlySpend === 0) return;

          const annualSpend = monthlySpend * 12;
          const rewardRate = RecommendationController.getRewardRate(card, category);
          const rawReward = annualSpend * rewardRate;

          // Apply individual category cap
          const cappedReward = RecommendationController.applyCategoryCap(
            rawReward,
            category,
            card
          );

          rawCategoryRewards[category] = cappedReward;

          categoryBreakdown[category] = {
            monthly_spend: monthlySpend,
            annual_spend: annualSpend,
            reward_rate: rewardRate,
            raw_reward: rawReward,
            capped_reward: cappedReward
          };
        });

        // Apply shared capping rules
        const sharedCappedRewards = RecommendationController.applySharedCaps(
          rawCategoryRewards,
          card
        );

        // Update breakdown with shared-capped values
        Object.keys(sharedCappedRewards).forEach(category => {
          if (categoryBreakdown[category]) {
            categoryBreakdown[category].capped_reward = sharedCappedRewards[category];
          }
        });

        // Sum up total rewards
        let totalRewards = Object.values(sharedCappedRewards).reduce((a, b) => a + b, 0);

        // Apply overall cap
        const cappedTotalRewards = RecommendationController.applyOverallCap(totalRewards, card);

        // Add welcome bonus (now in reward_matrix.welcome_bonus)
        const welcomeBonus = card.reward_matrix?.welcome_bonus || 0;
        totalRewards = cappedTotalRewards + welcomeBonus;

        // Calculate fuel surcharge savings
        const fuelSurchargeSavings = RecommendationController.calculateFuelSurchargeSavings(
          spendingData.fuel || 0,
          card
        );

        // Calculate net annual fee (considering waiver)
        const totalAnnualSpend = sumSpendingData(spendingData) * 12;
        let netAnnualFee = card.fees?.annual || 0;
        const feeWaiverEligible = (card.fees?.waiver_spend || 0) > 0 &&
          totalAnnualSpend >= (card.fees?.waiver_spend || 0);

        if (feeWaiverEligible) {
          netAnnualFee = 0;
        }

        // Calculate net annual value
        const netValue = totalRewards + fuelSurchargeSavings - netAnnualFee;

        return {
          card_id: card._id.toString(),
          card_name: card.card_name,
          bank_name: card.bank_name,
          network: card.network || 'NA',
          card_type: card.card_type,
          total_rewards: Math.round(totalRewards),
          capped_total_rewards: Math.round(cappedTotalRewards),
          fuel_surcharge_savings: Math.round(fuelSurchargeSavings),
          annual_fee: card.fees?.annual || 0,
          joining_fee: card.fees?.joining || 0,
          net_annual_value: Math.round(netValue),
          category_breakdown: categoryBreakdown,
          features: card.features || [],
          best_for: card.best_for || [],
          card_image_url: card.credit_card_image,
          credit_card_image: card.credit_card_image,
          apply_url: card.apply_url,
          fee_waiver_eligible: feeWaiverEligible,
          lounge_access: card.lounge_access,
          insurance_benefits: card.insurance_benefits,
          exclusions: card.exclusions || []
        };
      });

      // Sort by net annual value (highest first)
      recommendations.sort((a, b) => b.net_annual_value - a.net_annual_value);

      // Get top 5 recommendations
      const topRecommendations = recommendations.slice(0, 5);

      res.json({
        success: true,
        message: 'Recommendations calculated successfully',
        data: {
          recommendations: topRecommendations,
          total_cards_analyzed: allCards.length,
          eligible_cards_count: eligibleCards.length,
          total_monthly_spend: sumSpendingData(spendingData),
          total_annual_spend: sumSpendingData(spendingData) * 12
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

  /**
   * Compare specific cards
   */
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
      const totalAnnualSpend = sumSpendingData(spendingData) * 12;

      const comparison = cards.map(card => {
        const categoryBreakdown: { [key: string]: CategoryBreakdown } = {};
        const rawCategoryRewards: { [key: string]: number } = {};

        // Calculate rewards for each category
        Object.keys(spendingData).forEach(category => {
          const monthlySpend = spendingData[category] || 0;
          if (monthlySpend === 0) return;

          const annualSpend = monthlySpend * 12;
          const rewardRate = RecommendationController.getRewardRate(card, category);
          const rawReward = annualSpend * rewardRate;
          const cappedReward = RecommendationController.applyCategoryCap(rawReward, category, card);

          rawCategoryRewards[category] = cappedReward;
          categoryBreakdown[category] = {
            monthly_spend: monthlySpend,
            annual_spend: annualSpend,
            reward_rate: rewardRate,
            raw_reward: rawReward,
            capped_reward: cappedReward
          };
        });

        // Apply shared and overall caps
        const sharedCappedRewards = RecommendationController.applySharedCaps(rawCategoryRewards, card);
        let totalRewards = Object.values(sharedCappedRewards).reduce((a, b) => a + b, 0);
        totalRewards = RecommendationController.applyOverallCap(totalRewards, card);

        // Add welcome bonus from reward_matrix
        totalRewards += card.reward_matrix?.welcome_bonus || 0;

        // Fuel surcharge savings
        const fuelSavings = RecommendationController.calculateFuelSurchargeSavings(
          spendingData.fuel || 0,
          card
        );

        // Net fee calculation
        let netAnnualFee = card.fees?.annual || 0;
        if ((card.fees?.waiver_spend || 0) > 0 && totalAnnualSpend >= (card.fees?.waiver_spend || 0)) {
          netAnnualFee = 0;
        }

        return {
          card_id: card._id.toString(),
          card_name: card.card_name,
          bank_name: card.bank_name,
          network: card.network || 'NA',
          card_type: card.card_type,
          total_rewards: Math.round(totalRewards),
          fuel_surcharge_savings: Math.round(fuelSavings),
          annual_fee: card.fees?.annual || 0,
          joining_fee: card.fees?.joining || 0,
          net_value: Math.round(totalRewards + fuelSavings - netAnnualFee),
          reward_matrix: card.reward_matrix,
          reward_caps: card.reward_caps,
          category_breakdown: categoryBreakdown,
          features: card.features || [],
          min_income: card.min_income,
          min_credit_score: card.min_credit_score,
          best_for: card.best_for || [],
          apply_url: card.apply_url,
          lounge_access: card.lounge_access,
          insurance_benefits: card.insurance_benefits,
          exclusions: card.exclusions || [],
          fees: card.fees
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

