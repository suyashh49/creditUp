import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { UserModel } from '../models/User.model';
import { generateToken } from '../utils/jwt.util';
import { generateOTP, storeOTP, verifyOTP, sendOTP } from '../utils/otp.util';
import { OAuth2Client } from 'google-auth-library';

const googleClient = new OAuth2Client(process.env.GOOGLE_WEB_CLIENT_ID);

export class AuthController {
  // Register with email and password
  static async register(req: Request, res: Response) {
    try {
      const { full_name, email, password, mobile_number } = req.body;

      // Validate required fields
      if (!full_name || !email || !password) {
        return res.status(400).json({
          success: false,
          message: 'Please provide all required fields'
        });
      }

      // Check if user already exists
      const existingUser = await UserModel.findByEmail(email);
      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: 'User with this email already exists'
        });
      }

      // Check mobile number if provided
      if (mobile_number) {
        const existingMobile = await UserModel.findByMobile(mobile_number);
        if (existingMobile) {
          return res.status(400).json({
            success: false,
            message: 'User with this mobile number already exists'
          });
        }
      }

      // Hash password
      const password_hash = await bcrypt.hash(password, 10);

      // Create user
      const user = await UserModel.create({
        full_name,
        email,
        password_hash,
        mobile_number,
        auth_provider: 'email'
      });

      // Generate token
      const token = generateToken(user.id!, user.email);

      res.status(201).json({
        success: true,
        message: 'User registered successfully',
        data: {
          user: {
            id: user.id,
            full_name: user.full_name,
            email: user.email,
            mobile_number: user.mobile_number,
            is_mobile_verified: user.is_mobile_verified
          },
          token
        }
      });
    } catch (error: any) {
      console.error('Register error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Registration failed'
      });
    }
  }

  // Login with email and password
  static async login(req: Request, res: Response) {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({
          success: false,
          message: 'Please provide email and password'
        });
      }

      // Find user
      const user = await UserModel.findByEmail(email);
      if (!user || !user.password_hash) {
        return res.status(401).json({
          success: false,
          message: 'Invalid credentials'
        });
      }

      // Verify password
      const isPasswordValid = await bcrypt.compare(password, user.password_hash);
      if (!isPasswordValid) {
        return res.status(401).json({
          success: false,
          message: 'Incorrect Password, Please try again'
        });
      }

      // Generate token
      const token = generateToken(user.id!, user.email);

      // Fetch user profile to check onboarding status
      const profile = await UserModel.getProfile(user.id!);

      // Determine onboarding completion status
      const hasCompletedEligibility = profile?.is_eligible !== null && profile?.is_eligible !== undefined;
      const hasCompletedSpending = profile?.spending_data !== null && profile?.spending_data !== undefined && Object.keys(profile.spending_data).length > 0;

      res.json({
        success: true,
        message: 'Login successful',
        data: {
          user: {
            id: user.id,
            full_name: user.full_name,
            email: user.email,
            mobile_number: user.mobile_number,
            is_mobile_verified: user.is_mobile_verified
          },
          profile: profile ? {
            monthly_salary: profile.monthly_salary,
            employment_type: profile.employment_type,
            credit_score: profile.credit_score,
            age: profile.age,
            is_eligible: profile.is_eligible,
            spending_data: profile.spending_data
          } : null,
          onboarding: {
            hasCompletedEligibility,
            hasCompletedSpending
          },
          token
        }
      });
    } catch (error: any) {
      console.error('Login error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Login failed'
      });
    }
  }

  // Send OTP for mobile verification or login
  static async sendOTP(req: Request, res: Response) {
    try {
      const { mobile_number } = req.body;

      if (!mobile_number) {
        return res.status(400).json({
          success: false,
          message: 'Please provide mobile number'
        });
      }

      // Generate OTP
      const otp = generateOTP();

      // Store OTP in database
      await storeOTP(mobile_number, otp);

      // Send OTP via SMS
      await sendOTP(mobile_number, otp);

      res.json({
        success: true,
        message: 'OTP sent successfully',
        // For development only - remove in production
        ...(process.env.NODE_ENV === 'development' && { otp })
      });
    } catch (error: any) {
      console.error('Send OTP error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to send OTP'
      });
    }
  }

  // Verify OTP and login/register
  static async verifyOTP(req: Request, res: Response) {
    try {
      const { mobile_number, otp, full_name, email } = req.body;

      if (!mobile_number || !otp) {
        return res.status(400).json({
          success: false,
          message: 'Please provide mobile number and OTP'
        });
      }

      // Verify OTP
      const isValid = await verifyOTP(mobile_number, otp);

      if (!isValid) {
        return res.status(400).json({
          success: false,
          message: 'Invalid or expired OTP'
        });
      }

      // Check if user exists
      let user = await UserModel.findByMobile(mobile_number);

      if (!user) {
        // Register new user if full_name and email provided
        if (!full_name || !email) {
          return res.status(400).json({
            success: false,
            message: 'Please provide full name and email for registration'
          });
        }

        user = await UserModel.create({
          full_name,
          email,
          mobile_number,
          auth_provider: 'mobile'
        });
      }

      // Mark mobile as verified
      await UserModel.updateMobileVerification(user.id!);

      // Generate token
      const token = generateToken(user.id!, user.email);

      // Fetch user profile to check onboarding status
      const profile = await UserModel.getProfile(user.id!);

      // Determine onboarding completion status
      const hasCompletedEligibility = profile?.is_eligible !== null && profile?.is_eligible !== undefined;
      const hasCompletedSpending = profile?.spending_data !== null && profile?.spending_data !== undefined && Object.keys(profile.spending_data).length > 0;

      res.json({
        success: true,
        message: 'OTP verified successfully',
        data: {
          user: {
            id: user.id,
            full_name: user.full_name,
            email: user.email,
            mobile_number: user.mobile_number,
            is_mobile_verified: true
          },
          profile: profile ? {
            monthly_salary: profile.monthly_salary,
            employment_type: profile.employment_type,
            credit_score: profile.credit_score,
            age: profile.age,
            is_eligible: profile.is_eligible,
            spending_data: profile.spending_data
          } : null,
          onboarding: {
            hasCompletedEligibility,
            hasCompletedSpending
          },
          token
        }
      });
    } catch (error: any) {
      console.error('Verify OTP error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'OTP verification failed'
      });
    }
  }

  // Google OAuth — Verify ID token and check if user exists
  static async googleAuth(req: Request, res: Response) {
    try {
      const { id_token } = req.body;

      if (!id_token) {
        return res.status(400).json({
          success: false,
          message: 'Google ID token is required'
        });
      }

      // Verify the Google ID token
      let ticket;
      try {
        ticket = await googleClient.verifyIdToken({
          idToken: id_token,
          audience: process.env.GOOGLE_WEB_CLIENT_ID,
        });
      } catch (verifyError) {
        console.error('Google token verification failed:', verifyError);
        return res.status(401).json({
          success: false,
          message: 'Invalid Google token'
        });
      }

      const payload = ticket.getPayload();
      if (!payload) {
        return res.status(401).json({
          success: false,
          message: 'Unable to extract user info from Google token'
        });
      }

      const { sub: google_id, email, name: full_name, picture: profile_picture } = payload;

      if (!email) {
        return res.status(400).json({
          success: false,
          message: 'Google account does not have an email address'
        });
      }

      // Check if user exists by google_id first, then by email
      let user = await UserModel.findByGoogleId(google_id);

      if (!user) {
        // Check by email (existing user who registered via email/mobile)
        user = await UserModel.findByEmail(email);
      }

      if (user) {
        // Existing user — link google_id if not already linked
        if (!user.google_id) {
          await UserModel.updateGoogleId(user.id!, google_id);
        }

        // Generate token
        const token = generateToken(user.id!, user.email);

        // Fetch user profile to check onboarding status
        const profile = await UserModel.getProfile(user.id!);

        const hasCompletedEligibility = profile?.is_eligible !== null && profile?.is_eligible !== undefined;
        const hasCompletedSpending = profile?.spending_data !== null && profile?.spending_data !== undefined && Object.keys(profile.spending_data).length > 0;

        return res.json({
          success: true,
          message: 'Google authentication successful',
          data: {
            isNewUser: false,
            user: {
              id: user.id,
              full_name: user.full_name,
              email: user.email,
              mobile_number: user.mobile_number,
              is_mobile_verified: user.is_mobile_verified
            },
            profile: profile ? {
              monthly_salary: profile.monthly_salary,
              employment_type: profile.employment_type,
              credit_score: profile.credit_score,
              age: profile.age,
              is_eligible: profile.is_eligible,
              spending_data: profile.spending_data
            } : null,
            onboarding: {
              hasCompletedEligibility,
              hasCompletedSpending
            },
            token
          }
        });
      }

      // New user — return Google data so frontend navigates to Register screen
      return res.json({
        success: true,
        message: 'New user, please complete registration',
        data: {
          isNewUser: true,
          google_data: {
            google_id,
            email,
            full_name: full_name || '',
            profile_picture: profile_picture || ''
          }
        }
      });
    } catch (error: any) {
      console.error('Google auth error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Google authentication failed'
      });
    }
  }

  // Complete Google registration — create user with Google data + mobile number
  static async completeGoogleProfile(req: Request, res: Response) {
    try {
      const { google_id, email, full_name, mobile_number } = req.body;

      if (!google_id || !email || !full_name || !mobile_number) {
        return res.status(400).json({
          success: false,
          message: 'Please provide all required fields (google_id, email, full_name, mobile_number)'
        });
      }

      // Check if user already exists (safety check)
      const existingUser = await UserModel.findByEmail(email);
      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: 'User with this email already exists'
        });
      }

      // Check if mobile number is already taken
      const existingMobile = await UserModel.findByMobile(mobile_number);
      if (existingMobile) {
        return res.status(400).json({
          success: false,
          message: 'User with this mobile number already exists'
        });
      }

      // Create user (no password for Google users)
      const user = await UserModel.create({
        full_name,
        email,
        mobile_number,
        google_id,
        auth_provider: 'google'
      });

      // Generate token
      const token = generateToken(user.id!, user.email);

      res.status(201).json({
        success: true,
        message: 'Google registration successful',
        data: {
          user: {
            id: user.id,
            full_name: user.full_name,
            email: user.email,
            mobile_number: user.mobile_number,
            is_mobile_verified: false
          },
          token
        }
      });
    } catch (error: any) {
      console.error('Complete Google profile error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to complete Google registration'
      });
    }
  }
}

