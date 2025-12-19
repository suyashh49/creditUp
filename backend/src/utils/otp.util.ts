import pool from '../config/postgres';

export const generateOTP = (): string => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

export const storeOTP = async (mobileNumber: string, otp: string): Promise<void> => {
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

  const query = `
    INSERT INTO otp_verifications (mobile_number, otp_code, expires_at)
    VALUES ($1, $2, $3)
  `;

  await pool.query(query, [mobileNumber, otp, expiresAt]);
};

export const verifyOTP = async (mobileNumber: string, otp: string): Promise<boolean> => {
  const query = `
    SELECT * FROM otp_verifications 
    WHERE mobile_number = $1 
    AND otp_code = $2 
    AND is_verified = false 
    AND expires_at > NOW()
    ORDER BY created_at DESC
    LIMIT 1
  `;

  const result = await pool.query(query, [mobileNumber, otp]);

  if (result.rows.length === 0) {
    return false;
  }

  // Mark OTP as verified
  const updateQuery = `
    UPDATE otp_verifications 
    SET is_verified = true 
    WHERE id = $1
  `;

  await pool.query(updateQuery, [result.rows[0].id]);

  return true;
};

// Mock SMS sending function (replace with actual SMS API)
export const sendOTP = async (mobileNumber: string, otp: string): Promise<boolean> => {
  try {
    console.log(`📱 Sending OTP ${otp} to ${mobileNumber}`);
    // In production, integrate with SMS gateway like Twilio, MSG91, etc.
    // await smsGateway.send(mobileNumber, `Your CreditUp OTP is: ${otp}`);
    return true;
  } catch (error) {
    console.error('Error sending OTP:', error);
    return false;
  }
};

