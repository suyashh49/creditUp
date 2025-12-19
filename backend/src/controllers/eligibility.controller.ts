import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { UserModel } from '../models/User.model';

export class EligibilityController {
  // Check eligibility for credit card
  static async checkEligibility(req: AuthRequest, res: Response) {
    try {
      const userId = req.userId!;
      const { age, monthly_salary, employment_type, credit_score } = req.body;

      // Validation
      if (!age || !monthly_salary || !employment_type) {
        return res.status(400).json({
          success: false,
          message: 'Please provide all required fields'
        });
      }

      // Basic eligibility criteria
      const MIN_AGE = 21;
      const MAX_AGE = 60;
      const MIN_INCOME = 15000; // ₹15,000 per month
      const MIN_CREDIT_SCORE = 650;

      let is_eligible = true;
      let reasons = [];
      let suggestions = [];

      // Age check
      if (age < MIN_AGE) {
        is_eligible = false;
        reasons.push(`You must be at least ${MIN_AGE} years old`);
        suggestions.push(`Apply again when you turn ${MIN_AGE}`);
      } else if (age > MAX_AGE) {
        is_eligible = false;
        reasons.push(`Maximum age limit is ${MAX_AGE} years`);
      }

      // Income check
      if (monthly_salary < MIN_INCOME) {
        is_eligible = false;
        reasons.push(`Minimum monthly income required is ₹${MIN_INCOME.toLocaleString()}`);
        suggestions.push('Consider secured credit cards or FD-backed cards');
        suggestions.push('Focus on increasing your income');
      }

      // Credit score check (if provided)
      if (credit_score !== undefined && credit_score !== null) {
        if (credit_score < MIN_CREDIT_SCORE) {
          is_eligible = false;
          reasons.push(`Credit score is below the minimum requirement of ${MIN_CREDIT_SCORE}`);
          suggestions.push('Improve your credit score by paying bills on time');
          suggestions.push('Consider becoming an authorized user on someone else\'s card');
          suggestions.push('Apply for a secured credit card to build credit history');
        }
      } else {
        // No credit score provided - suggest checking
        suggestions.push('Check your credit score using your PAN card');
      }

      // Calculate recommended recheck date
      let recheck_date = null;
      if (!is_eligible) {
        const date = new Date();
        date.setMonth(date.getMonth() + 3); // 3 months from now
        recheck_date = date.toISOString();
      }

      // Save eligibility data to profile
      await UserModel.updateProfile(userId, {
        age,
        monthly_salary,
        employment_type,
        credit_score,
        is_eligible,
        eligibility_checked_at: new Date()
      });

      res.json({
        success: true,
        data: {
          is_eligible,
          reasons: reasons.length > 0 ? reasons : undefined,
          suggestions: suggestions.length > 0 ? suggestions : undefined,
          recheck_date,
          eligibility_criteria: {
            min_age: MIN_AGE,
            max_age: MAX_AGE,
            min_income: MIN_INCOME,
            min_credit_score: MIN_CREDIT_SCORE
          }
        }
      });
    } catch (error: any) {
      console.error('Check eligibility error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to check eligibility'
      });
    }
  }

  // Get credit score info (placeholder for PAN-based score check)
  static async getCreditScoreInfo(req: AuthRequest, res: Response) {
    try {
      // This would integrate with CIBIL/Experian API in production
      // For MVP, return instructional response

      res.json({
        success: true,
        message: 'Credit score check information',
        data: {
          methods: [
            {
              name: 'Google Pay',
              description: 'Check your CIBIL score for free in Google Pay app',
              free: true
            },
            {
              name: 'OneScore App',
              description: 'Free credit score monitoring app',
              free: true
            },
            {
              name: 'CIBIL Website',
              description: 'Official CIBIL website - ₹550 for detailed report',
              free: false,
              url: 'https://www.cibil.com'
            }
          ],
          required_documents: ['PAN Card', 'Aadhaar Card (for verification)']
        }
      });
    } catch (error: any) {
      console.error('Get credit score info error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to get credit score info'
      });
    }
  }
}

