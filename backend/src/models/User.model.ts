import pool from '../config/postgres';

export interface User {
  id?: number;
  full_name: string;
  email: string;
  password_hash?: string;
  mobile_number?: string;
  is_mobile_verified?: boolean;
  is_email_verified?: boolean;
  auth_provider?: 'email' | 'google' | 'mobile';
  google_id?: string;
  profile_picture?: string;
  created_at?: Date;
  updated_at?: Date;
}

export interface UserProfile {
  profile_id?: number;
  user_id: number;
  monthly_salary?: number;
  employment_type?: string;
  credit_score?: number;
  age?: number;
  spending_data?: any;
  is_eligible?: boolean;
  eligibility_checked_at?: Date;
  created_at?: Date;
  updated_at?: Date;
}

export class UserModel {
  static async create(user: User): Promise<User> {
    const query = `
      INSERT INTO users (full_name, email, password_hash, mobile_number, auth_provider, google_id)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `;

    const values = [
      user.full_name,
      user.email,
      user.password_hash,
      user.mobile_number,
      user.auth_provider || 'email',
      user.google_id
    ];

    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async findByEmail(email: string): Promise<User | null> {
    const query = 'SELECT * FROM users WHERE email = $1';
    const result = await pool.query(query, [email]);
    return result.rows[0] || null;
  }

  static async findByMobile(mobile: string): Promise<User | null> {
    const query = 'SELECT * FROM users WHERE mobile_number = $1';
    const result = await pool.query(query, [mobile]);
    return result.rows[0] || null;
  }

  static async findById(id: number): Promise<User | null> {
    const query = 'SELECT * FROM users WHERE id = $1';
    const result = await pool.query(query, [id]);
    return result.rows[0] || null;
  }

  static async findByGoogleId(googleId: string): Promise<User | null> {
    const query = 'SELECT * FROM users WHERE google_id = $1';
    const result = await pool.query(query, [googleId]);
    return result.rows[0] || null;
  }

  static async updateGoogleId(userId: number, googleId: string): Promise<void> {
    const query = 'UPDATE users SET google_id = $1, auth_provider = \'google\' WHERE id = $2';
    await pool.query(query, [googleId, userId]);
  }

  static async updateMobileVerification(id: number): Promise<void> {
    const query = 'UPDATE users SET is_mobile_verified = true WHERE id = $1';
    await pool.query(query, [id]);
  }

  static async updateProfile(userId: number, profile: Partial<UserProfile>): Promise<UserProfile> {
    // Check if profile exists
    const checkQuery = 'SELECT * FROM user_profiles WHERE user_id = $1';
    const existing = await pool.query(checkQuery, [userId]);

    if (existing.rows.length > 0) {
      // Update existing profile
      const updateQuery = `
        UPDATE user_profiles 
        SET monthly_salary = COALESCE($2, monthly_salary),
            employment_type = COALESCE($3, employment_type),
            credit_score = COALESCE($4, credit_score),
            age = COALESCE($5, age),
            spending_data = COALESCE($6, spending_data),
            is_eligible = COALESCE($7, is_eligible),
            eligibility_checked_at = COALESCE($8, eligibility_checked_at),
            updated_at = CURRENT_TIMESTAMP
        WHERE user_id = $1
        RETURNING *
      `;

      const result = await pool.query(updateQuery, [
        userId,
        profile.monthly_salary,
        profile.employment_type,
        profile.credit_score,
        profile.age,
        profile.spending_data ? JSON.stringify(profile.spending_data) : null,
        profile.is_eligible,
        profile.eligibility_checked_at
      ]);

      return result.rows[0];
    } else {
      // Create new profile
      const insertQuery = `
        INSERT INTO user_profiles (
          user_id, monthly_salary, employment_type, credit_score, age, 
          spending_data, is_eligible, eligibility_checked_at
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        RETURNING *
      `;

      const result = await pool.query(insertQuery, [
        userId,
        profile.monthly_salary,
        profile.employment_type,
        profile.credit_score,
        profile.age,
        profile.spending_data ? JSON.stringify(profile.spending_data) : null,
        profile.is_eligible,
        profile.eligibility_checked_at
      ]);

      return result.rows[0];
    }
  }

  static async getProfile(userId: number): Promise<UserProfile | null> {
    const query = 'SELECT * FROM user_profiles WHERE user_id = $1';
    const result = await pool.query(query, [userId]);

    if (result.rows[0]) {
      const profile = result.rows[0];
      // Parse spending_data if it's a string
      if (profile.spending_data && typeof profile.spending_data === 'string') {
        try {
          profile.spending_data = JSON.parse(profile.spending_data);
        } catch (e) {
          console.error('Error parsing spending_data:', e);
          profile.spending_data = null;
        }
      }
      return profile;
    }

    return null;
  }
}

