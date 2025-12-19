import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

import { Pool } from 'pg';
//console.log('POSTGRES_HOST from env:', process.env.POSTGRES_HOST);
const pool = new Pool({
  host: process.env.POSTGRES_HOST,
  port: parseInt(process.env.POSTGRES_PORT || '5432'),
  database: process.env.POSTGRES_DB,
  user: process.env.POSTGRES_USER,
  password: process.env.POSTGRES_PASSWORD,
  ssl: {
    rejectUnauthorized: false
  }
});

export const connectPostgres = async () => {
  try {
    const client = await pool.connect();
    console.log('✅ PostgreSQL connected successfully');
    
    // Create tables if they don't exist
    await createTables();
    
    client.release();
  } catch (error) {
    console.error('❌ PostgreSQL connection error:', error);
    throw error;
  }
};

const createTables = async () => {
  const createUsersTable = `
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      full_name VARCHAR(100),
      email VARCHAR(100) UNIQUE NOT NULL,
      password_hash VARCHAR(255),
      mobile_number VARCHAR(15) UNIQUE,
      is_mobile_verified BOOLEAN DEFAULT FALSE,
      is_email_verified BOOLEAN DEFAULT FALSE,
      auth_provider VARCHAR(20) DEFAULT 'email',
      google_id VARCHAR(255),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `;

  const createProfilesTable = `
    CREATE TABLE IF NOT EXISTS user_profiles (
      profile_id SERIAL PRIMARY KEY,
      user_id INT REFERENCES users(id) ON DELETE CASCADE,
      monthly_salary NUMERIC(10,2),
      employment_type VARCHAR(20),
      credit_score INT,
      age INT,
      spending_data JSONB,
      is_eligible BOOLEAN DEFAULT FALSE,
      eligibility_checked_at TIMESTAMP,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `;

  const createOTPTable = `
    CREATE TABLE IF NOT EXISTS otp_verifications (
      id SERIAL PRIMARY KEY,
      mobile_number VARCHAR(15) NOT NULL,
      otp_code VARCHAR(6) NOT NULL,
      is_verified BOOLEAN DEFAULT FALSE,
      expires_at TIMESTAMP NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `;

  try {
    await pool.query(createUsersTable);
    await pool.query(createProfilesTable);
    await pool.query(createOTPTable);
    console.log('✅ Database tables created/verified');
  } catch (error) {
    console.error('❌ Error creating tables:', error);
    throw error;
  }
};

export default pool;

