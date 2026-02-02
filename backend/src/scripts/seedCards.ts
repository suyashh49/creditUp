import mongoose from 'mongoose';
import dotenv from 'dotenv';
import CreditCard from '../models/CreditCard.model';
import path from 'path';
import fs from 'fs';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

/**
 * Seed credit cards from JSON file
 * 
 * Usage: 
 *   npx ts-node src/scripts/seedCards.ts                    # Uses default sample data
 *   npx ts-node src/scripts/seedCards.ts --file <path>      # Uses JSON file
 * 
 * Example:
 *   npx ts-node src/scripts/seedCards.ts --file "../Cards Scraped Data/credit_cards.txt"
 */

const seedDatabase = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI;

    if (!mongoUri) {
      throw new Error('MONGODB_URI is not defined in .env file');
    }

    // Parse command line arguments
    const args = process.argv.slice(2);
    const fileIndex = args.indexOf('--file');
    let cardsData: any[] = [];

    if (fileIndex !== -1 && args[fileIndex + 1]) {
      // Load from file
      const filePath = path.resolve(process.cwd(), args[fileIndex + 1]);
      console.log(`📂 Loading cards from: ${filePath}`);

      if (!fs.existsSync(filePath)) {
        throw new Error(`File not found: ${filePath}`);
      }

      const fileContent = fs.readFileSync(filePath, 'utf-8');
      cardsData = JSON.parse(fileContent);
      console.log(`📊 Found ${cardsData.length} cards in file`);
    } else {
      // Use sample data for testing
      console.log('📊 Using sample data (no --file argument provided)');
      cardsData = getSampleCards();
    }

    // Connect to MongoDB
    await mongoose.connect(mongoUri);
    console.log('✅ Connected to MongoDB');

    // Clear existing cards
    await CreditCard.deleteMany({});
    console.log('🗑️  Cleared existing cards');

    // Insert cards directly without validation
    await CreditCard.insertMany(cardsData);
    console.log(`✅ Inserted ${cardsData.length} credit cards`);

    // Show summary by bank
    const bankSummary = cardsData.reduce((acc: any, card: any) => {
      acc[card.bank_name] = (acc[card.bank_name] || 0) + 1;
      return acc;
    }, {});

    console.log('\n📊 Cards by Bank:');
    Object.entries(bankSummary)
      .sort((a: any, b: any) => b[1] - a[1])
      .forEach(([bank, count]) => {
        console.log(`   ${bank}: ${count}`);
      });

    console.log('\n✅ Seeding complete!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding error:', error);
    process.exit(1);
  }
};

// Sample cards for testing (new schema format)
function getSampleCards() {
  return [
    {
      card_name: 'Sample Test Card',
      bank_name: 'Test Bank',
      network: 'Visa',
      card_type: 'Entry',
      is_active: true,
      fees: {
        joining: 500,
        annual: 500,
        waiver_spend: 100000,
        late_payment_summary: 'Rs 100 for <500, Rs 500 for 500-5k',
        cash_withdrawal_limit: 0.025,
        forex_markup: 0.035,
        fuel_surcharge_waiver: {
          enabled: true,
          max_waiver_per_month: 250,
          threshold_text: 'Transactions between Rs 400-5000'
        }
      },
      reward_conversion: {
        points_name: 'Reward Points',
        points_per_100_spent: 2,
        monetary_value_per_point: 0.25,
        redemption_partners: ['Amazon', 'Flipkart']
      },
      reward_matrix: {
        online_general: 0.01,
        offline_general: 0.005,
        dining: 0.02,
        fuel: 0.01,
        travel: 0.02,
        utilities: 0.01,
        groceries: 0.01,
        rent: 0,
        entertainment: 0.02,
        welcome_bonus: 500,
        accelerated_spend: null
      },
      reward_caps: {
        overall_monthly_cap: -1,
        category_caps: {},
        shared_capping_rules: []
      },
      lounge_access: {
        domestic: { visits_per_year: 4, program: 'Visa' },
        international: { visits_per_year: 0, program: 'NA' }
      },
      insurance_benefits: {
        air_accident_cover: 'NA',
        travel_medical_cover: 'NA',
        lost_card_liability: 'NA'
      },
      exclusions: ['Rent', 'Wallet Load'],
      features: ['5% cashback on online spends', '1% on offline'],
      min_income: '25000',
      min_credit_score: 650,
      apply_url: 'https://example.com/apply',
      credit_card_image: 'NA',
      best_for: ['Online Shopping', 'Dining']
    }
  ];
}

seedDatabase();

