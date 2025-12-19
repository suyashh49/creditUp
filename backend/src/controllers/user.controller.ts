import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { UserModel } from '../models/User.model';

export class UserController {
  // Get user profile
  static async getProfile(req: AuthRequest, res: Response) {
    try {
      const userId = req.userId!;

      const user = await UserModel.findById(userId);
      const profile = await UserModel.getProfile(userId);

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      res.json({
        success: true,
        data: {
          user: {
            id: user.id,
            full_name: user.full_name,
            email: user.email,
            mobile_number: user.mobile_number,
            is_mobile_verified: user.is_mobile_verified
          },
          profile
        }
      });
    } catch (error: any) {
      console.error('Get profile error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to get profile'
      });
    }
  }

  // Update user profile
  static async updateProfile(req: AuthRequest, res: Response) {
    try {
      const userId = req.userId!;
      const profileData = req.body;

      const profile = await UserModel.updateProfile(userId, profileData);

      res.json({
        success: true,
        message: 'Profile updated successfully',
        data: { profile }
      });
    } catch (error: any) {
      console.error('Update profile error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to update profile'
      });
    }
  }

  // Save spending data
  static async saveSpendingData(req: AuthRequest, res: Response) {
    try {
      const userId = req.userId!;
      const { spending_data } = req.body;

      if (!spending_data) {
        return res.status(400).json({
          success: false,
          message: 'Spending data is required'
        });
      }

      const profile = await UserModel.updateProfile(userId, { spending_data });

      res.json({
        success: true,
        message: 'Spending data saved successfully',
        data: { profile }
      });
    } catch (error: any) {
      console.error('Save spending data error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to save spending data'
      });
    }
  }
}

