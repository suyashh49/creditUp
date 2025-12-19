import mongoose from 'mongoose';
import dotenv from 'dotenv';
import CreditCard from '../models/CreditCard.model.ts';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const sampleCards = [
  {
    card_name: 'SBI Cashback Credit Card',
    bank_name: 'State Bank of India',
    card_type: 'entry',
    min_income: 25000,
    min_credit_score: 650,
    fees: {
      joining: 999,
      annual: 999,
      waiver_spend: 200000
    },
    reward_matrix: {
      online_general: 0.05,
      offline_general: 0.01,
      groceries: 0.01,
      rent: 0.00,
      utilities: 0.00,
      fuel: 0.01,
      dining: 0.01,
      travel: 0.01,
      entertainment: 0.01
    },
    features: [
      '5% cashback on online spends (Amazon, Flipkart, etc.)',
      '1% cashback on offline spends',
      'Annual fee waiver on ₹2 lakh spend',
      'Zero joining fee via referral'
    ],
    welcome_bonus: 500,
    milestone_benefits: [],
    apply_url: 'https://www.sbicard.com/en/personal/credit-cards/shopping/sbi-cashback-credit-card.page',
    best_for: ['online_shopping', 'e-commerce'],
    is_active: true
  },
  {
    card_name: 'HDFC Millennia Credit Card',
    bank_name: 'HDFC Bank',
    card_type: 'entry',
    min_income: 25000,
    min_credit_score: 700,
    fees: {
      joining: 1000,
      annual: 1000,
      waiver_spend: 100000
    },
    reward_matrix: {
      online_general: 0.05,
      offline_general: 0.01,
      groceries: 0.01,
      rent: 0.00,
      utilities: 0.00,
      fuel: 0.01,
      dining: 0.025,
      travel: 0.025,
      entertainment: 0.025
    },
    features: [
      '5% CashPoints on Amazon, Flipkart, Swiggy, Zomato',
      '2.5% CashPoints on PayTM, Uber',
      '1% on other spends',
      '₹1,000 worth vouchers'
    ],
    welcome_bonus: 1000,
    milestone_benefits: [
      {
        spend_amount: 100000,
        benefit_value: 1000,
        description: '₹1,000 cashback on ₹1 lakh spend'
      }
    ],
    apply_url: 'https://www.hdfcbank.com/personal/pay/cards/credit-cards/millennia-credit-card',
    best_for: ['dining', 'travel', 'online_shopping'],
    is_active: true
  },
  {
    card_name: 'Axis Ace Credit Card',
    bank_name: 'Axis Bank',
    card_type: 'entry',
    min_income: 20000,
    min_credit_score: 650,
    fees: {
      joining: 499,
      annual: 499,
      waiver_spend: 200000
    },
    reward_matrix: {
      online_general: 0.02,
      offline_general: 0.005,
      groceries: 0.02,
      rent: 0.00,
      utilities: 0.05,
      fuel: 0.01,
      dining: 0.02,
      travel: 0.01,
      entertainment: 0.02
    },
    features: [
      '5% cashback on bill payments (electricity, mobile, etc.)',
      '4% cashback on Swiggy, Zomato',
      '2% cashback on online shopping',
      'No cashback capping'
    ],
    welcome_bonus: 500,
    milestone_benefits: [],
    apply_url: 'https://www.axisbank.com/retail/cards/credit-card/axis-bank-ace-credit-card',
    best_for: ['utilities', 'bill_payments', 'food_delivery'],
    is_active: true
  },
  {
    card_name: 'ICICI Amazon Pay Credit Card',
    bank_name: 'ICICI Bank',
    card_type: 'entry',
    min_income: 20000,
    min_credit_score: 700,
    fees: {
      joining: 0,
      annual: 0,
      waiver_spend: 0
    },
    reward_matrix: {
      online_general: 0.01,
      offline_general: 0.005,
      groceries: 0.02,
      rent: 0.00,
      utilities: 0.01,
      fuel: 0.01,
      dining: 0.02,
      travel: 0.02,
      entertainment: 0.01
    },
    features: [
      '5% cashback on Amazon for Prime members (2% for non-Prime)',
      '2% cashback on dining, travel, and groceries',
      '1% on other categories',
      'Zero joining and annual fees'
    ],
    welcome_bonus: 0,
    milestone_benefits: [],
    apply_url: 'https://www.icicibank.com/personal-banking/cards/credit-card/amazon-pay-credit-card',
    best_for: ['amazon_shopping', 'online_shopping'],
    is_active: true
  },
  {
    card_name: 'IndusInd Bank Platinum Aura Edge Credit Card',
    bank_name: 'IndusInd Bank',
    card_type: 'mid-tier',
    min_income: 35000,
    min_credit_score: 700,
    fees: {
      joining: 999,
      annual: 999,
      waiver_spend: 200000
    },
    reward_matrix: {
      online_general: 0.015,
      offline_general: 0.015,
      groceries: 0.015,
      rent: 0.00,
      utilities: 0.015,
      fuel: 0.025,
      dining: 0.015,
      travel: 0.015,
      entertainment: 0.015
    },
    features: [
      '2 reward points per ₹100 on all spends',
      'Fuel surcharge waiver',
      'Complimentary airport lounge access (4 times per year)',
      'Zero foreign currency markup'
    ],
    welcome_bonus: 2000,
    milestone_benefits: [
      {
        spend_amount: 150000,
        benefit_value: 1500,
        description: 'Bonus reward points on ₹1.5 lakh spend'
      }
    ],
    apply_url: 'https://www.indusind.com/in/en/personal/cards/credit-card/platinum-aura-edge-credit-card.html',
    best_for: ['fuel', 'all_rounder', 'travel'],
    is_active: true
  },
  {
    card_name: 'Standard Chartered Smart Credit Card',
    bank_name: 'Standard Chartered',
    card_type: 'entry',
    min_income: 25000,
    min_credit_score: 650,
    fees: {
      joining: 0,
      annual: 999,
      waiver_spend: 90000
    },
    reward_matrix: {
      online_general: 0.04,
      offline_general: 0.01,
      groceries: 0.04,
      rent: 0.00,
      utilities: 0.01,
      fuel: 0.01,
      dining: 0.04,
      travel: 0.04,
      entertainment: 0.04
    },
    features: [
      '5X rewards on top 2 spending categories',
      '1X rewards on other categories',
      'Flexible reward redemption',
      'Low annual fee waiver threshold'
    ],
    welcome_bonus: 1000,
    milestone_benefits: [],
    apply_url: 'https://www.sc.com/in/credit-cards/smart-credit-card/',
    best_for: ['flexible_rewards', 'dining', 'entertainment'],
    is_active: true
  },
  {
    card_name: 'HDFC MoneyBack+ Credit Card',
    bank_name: 'HDFC Bank',
    card_type: 'entry',
    min_income: 20000,
    min_credit_score: 650,
    fees: {
      joining: 500,
      annual: 500,
      waiver_spend: 50000
    },
    reward_matrix: {
      online_general: 0.02,
      offline_general: 0.01,
      groceries: 0.02,
      rent: 0.00,
      utilities: 0.02,
      fuel: 0.01,
      dining: 0.02,
      travel: 0.02,
      entertainment: 0.02
    },
    features: [
      '2 reward points per ₹150 spent',
      'Low income requirement',
      'Easy fee waiver on ₹50k spend',
      'Good for beginners'
    ],
    welcome_bonus: 500,
    milestone_benefits: [],
    apply_url: 'https://www.hdfcbank.com/personal/pay/cards/credit-cards/moneyback-plus-credit-card',
    best_for: ['first_card', 'low_income'],
    is_active: true
  },
  {
    card_name: 'Kotak Mahindra League Platinum Credit Card',
    bank_name: 'Kotak Mahindra Bank',
    card_type: 'entry',
    min_income: 25000,
    min_credit_score: 700,
    fees: {
      joining: 0,
      annual: 500,
      waiver_spend: 100000
    },
    reward_matrix: {
      online_general: 0.015,
      offline_general: 0.01,
      groceries: 0.015,
      rent: 0.00,
      utilities: 0.015,
      fuel: 0.02,
      dining: 0.015,
      travel: 0.015,
      entertainment: 0.015
    },
    features: [
      'Fuel surcharge waiver up to ₹250 per month',
      '1% value back on all transactions',
      'Zero liability on lost card',
      'Complimentary lounge access'
    ],
    welcome_bonus: 500,
    milestone_benefits: [],
    apply_url: 'https://www.kotak.com/en/personal-banking/cards/credit-cards/league-platinum-credit-card.html',
    best_for: ['fuel', 'general_purpose'],
    is_active: true
  },
  {
    card_name: 'YES Bank Prosperity Rewards Plus Credit Card',
    bank_name: 'YES Bank',
    card_type: 'entry',
    min_income: 25000,
    min_credit_score: 700,
    fees: {
      joining: 499,
      annual: 499,
      waiver_spend: 100000
    },
    reward_matrix: {
      online_general: 0.02,
      offline_general: 0.015,
      groceries: 0.02,
      rent: 0.00,
      utilities: 0.02,
      fuel: 0.025,
      dining: 0.03,
      travel: 0.02,
      entertainment: 0.02
    },
    features: [
      '6 reward points per ₹200 on dining',
      '4 reward points per ₹200 on groceries',
      'Fuel surcharge waiver',
      'BookMyShow vouchers'
    ],
    welcome_bonus: 2000,
    milestone_benefits: [],
    apply_url: 'https://www.yesbank.in/personal-banking/yes-individual/cards/credit-cards',
    best_for: ['dining', 'groceries'],
    is_active: true
  },
  {
    card_name: 'AU Bank LIT Credit Card',
    bank_name: 'AU Small Finance Bank',
    card_type: 'entry',
    min_income: 25000,
    min_credit_score: 650,
    fees: {
      joining: 499,
      annual: 499,
      waiver_spend: 200000
    },
    reward_matrix: {
      online_general: 0.015,
      offline_general: 0.015,
      groceries: 0.015,
      rent: 0.00,
      utilities: 0.015,
      fuel: 0.015,
      dining: 0.015,
      travel: 0.015,
      entertainment: 0.015
    },
    features: [
      '1 cashpoint = ₹1 on all spends',
      'Simple and straightforward rewards',
      'No category restrictions',
      'Easy redemption'
    ],
    welcome_bonus: 1000,
    milestone_benefits: [],
    apply_url: 'https://www.aubank.in/credit-card/lit-credit-card',
    best_for: ['simple_rewards', 'all_rounder'],
    is_active: true
  }
];

const seedDatabase = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI;
    
    if (!mongoUri) {
      throw new Error('MONGODB_URI is not defined');
    }

    await mongoose.connect(mongoUri);
    console.log('✅ Connected to MongoDB');

    // Clear existing cards
    await CreditCard.deleteMany({});
    console.log('🗑️  Cleared existing cards');

    // Insert sample cards
    await CreditCard.insertMany(sampleCards);
    console.log(`✅ Inserted ${sampleCards.length} credit cards`);

    console.log('\n📊 Seeding complete!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding error:', error);
    process.exit(1);
  }
};

seedDatabase();

