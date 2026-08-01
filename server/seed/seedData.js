const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const path = require('path');

// Load env
dotenv.config({ path: path.join(__dirname, '..', '.env') });

// Models
const User = require('../models/User');
const Stock = require('../models/Stock');
const Portfolio = require('../models/Portfolio');
const Notification = require('../models/Notification');
const Withdrawal = require('../models/Withdrawal');



const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected for seeding...');

    // Clear existing data
    await User.deleteMany({});
    await Stock.deleteMany({});
    await Portfolio.deleteMany({});
    await Notification.deleteMany({});
    await Withdrawal.deleteMany({});
    console.log('Cleared existing data');

    // ===== CREATE ADMIN =====
    const admin = await User.create({
      name: 'Admin',
      email: 'admin@gmail.com',
      password: 'admin123',
      role: 'admin',
      walletBalance: 100000,
    });
    console.log('✅ Admin created: admin@gmail.com / admin123');

    // ===== CREATE USERS =====
    const usersData = [
      { name: 'Rahul Sharma', email: 'rahul@gmail.com', walletBalance: 45000 },
      { name: 'Priya Patel', email: 'priya@gmail.com', walletBalance: 62000 },
      { name: 'Aman Gupta', email: 'aman@gmail.com', walletBalance: 38000 },
      { name: 'Sneha Reddy', email: 'sneha@gmail.com', walletBalance: 71000 },
      { name: 'Rohit Kumar', email: 'rohit@gmail.com', walletBalance: 53000 },
    ];

    const users = [];
    for (const u of usersData) {
      const user = await User.create({
        ...u,
        password: '123456',
        role: 'user',
      });
      users.push(user);
    }
    console.log('✅ 5 Users created (password: 123456)');

    // ===== CREATE STOCKS =====
    const stocksData = [
      {
        companyName: 'Tata Consultancy Services',
        symbol: 'TCS',
        currentPrice: 3842,
        priceChange: 1.24,
        sector: 'IT',
        priceHistory: [3800, 3810, 3795, 3820, 3835, 3842, 3810, 3825, 3830, 3842, 3830, 3825, 3810, 3805, 3815, 3820, 3815, 3800, 3790, 3795, 3805, 3815, 3825, 3830, 3840, 3850, 3845, 3840, 3835, 3842],
      },
      {
        companyName: 'Infosys',
        symbol: 'INFY',
        currentPrice: 1580,
        priceChange: -0.87,
        sector: 'IT',
        priceHistory: [1600, 1595, 1590, 1585, 1590, 1595, 1600, 1605, 1610, 1605, 1600, 1595, 1590, 1585, 1580, 1575, 1570, 1575, 1580, 1585, 1590, 1595, 1600, 1595, 1590, 1585, 1580, 1575, 1578, 1580],
      },
      {
        companyName: 'Reliance Industries',
        symbol: 'RELIANCE',
        currentPrice: 2456,
        priceChange: 2.15,
        sector: 'Energy',
        priceHistory: [2400, 2405, 2410, 2420, 2415, 2410, 2420, 2430, 2440, 2435, 2430, 2440, 2450, 2460, 2455, 2450, 2440, 2445, 2450, 2460, 2470, 2465, 2460, 2455, 2450, 2460, 2465, 2470, 2460, 2456],
      },
      {
        companyName: 'HDFC Bank',
        symbol: 'HDFCBANK',
        currentPrice: 1678,
        priceChange: 0.56,
        sector: 'Banking',
        priceHistory: [1650, 1655, 1660, 1665, 1670, 1665, 1660, 1665, 1670, 1675, 1670, 1665, 1660, 1655, 1660, 1665, 1670, 1675, 1680, 1675, 1670, 1665, 1660, 1665, 1670, 1675, 1680, 1675, 1670, 1678],
      },
      {
        companyName: 'ICICI Bank',
        symbol: 'ICICIBANK',
        currentPrice: 1245,
        priceChange: -1.32,
        sector: 'Banking',
        priceHistory: [1260, 1255, 1250, 1245, 1250, 1255, 1260, 1265, 1270, 1265, 1260, 1255, 1250, 1245, 1240, 1235, 1230, 1235, 1240, 1245, 1250, 1255, 1260, 1255, 1250, 1245, 1240, 1235, 1240, 1245],
      },
      {
        companyName: 'Tata Motors',
        symbol: 'TATAMOTORS',
        currentPrice: 945,
        priceChange: 3.21,
        sector: 'Automobile',
        priceHistory: [900, 905, 910, 915, 920, 915, 910, 915, 920, 925, 930, 925, 920, 915, 920, 925, 930, 935, 940, 935, 930, 925, 930, 935, 940, 945, 950, 945, 940, 945],
      },
      {
        companyName: 'Wipro',
        symbol: 'WIPRO',
        currentPrice: 462,
        priceChange: -0.45,
        sector: 'IT',
        priceHistory: [470, 468, 465, 462, 465, 468, 470, 472, 475, 472, 470, 468, 465, 462, 460, 458, 455, 458, 460, 462, 465, 468, 470, 468, 465, 462, 460, 458, 460, 462],
      },
    ];

    const stocks = [];
    for (const s of stocksData) {
      const stock = await Stock.create(s);
      stocks.push(stock);
    }
    console.log('✅ 7 Stocks created');

    // ===== CREATE PORTFOLIOS =====
    // Each user gets 3-4 stocks with realistic quantities
    const portfolioAssignments = [
      // Rahul
      { userIdx: 0, stockIdx: 0, quantity: 5, buyPrice: 3650 },
      { userIdx: 0, stockIdx: 2, quantity: 8, buyPrice: 2320 },
      { userIdx: 0, stockIdx: 4, quantity: 15, buyPrice: 1180 },
      { userIdx: 0, stockIdx: 6, quantity: 25, buyPrice: 440 },
      // Priya
      { userIdx: 1, stockIdx: 1, quantity: 12, buyPrice: 1520 },
      { userIdx: 1, stockIdx: 3, quantity: 10, buyPrice: 1590 },
      { userIdx: 1, stockIdx: 5, quantity: 20, buyPrice: 870 },
      // Aman
      { userIdx: 2, stockIdx: 0, quantity: 3, buyPrice: 3780 },
      { userIdx: 2, stockIdx: 2, quantity: 6, buyPrice: 2500 },
      { userIdx: 2, stockIdx: 3, quantity: 8, buyPrice: 1700 },
      { userIdx: 2, stockIdx: 5, quantity: 10, buyPrice: 920 },
      // Sneha
      { userIdx: 3, stockIdx: 1, quantity: 15, buyPrice: 1490 },
      { userIdx: 3, stockIdx: 4, quantity: 20, buyPrice: 1200 },
      { userIdx: 3, stockIdx: 6, quantity: 30, buyPrice: 475 },
      // Rohit
      { userIdx: 4, stockIdx: 0, quantity: 4, buyPrice: 3700 },
      { userIdx: 4, stockIdx: 2, quantity: 10, buyPrice: 2380 },
      { userIdx: 4, stockIdx: 5, quantity: 15, buyPrice: 900 },
      { userIdx: 4, stockIdx: 6, quantity: 20, buyPrice: 450 },
    ];

    for (const pa of portfolioAssignments) {
      const stock = stocks[pa.stockIdx];
      await Portfolio.create({
        userId: users[pa.userIdx]._id,
        stockId: stock._id,
        quantity: pa.quantity,
        buyPrice: pa.buyPrice,
        currentPrice: stock.currentPrice,
      });
    }

    // Update user financial summaries
    for (const user of users) {
      const portfolio = await Portfolio.find({ userId: user._id });
      user.totalInvestment = portfolio.reduce((acc, p) => acc + p.investedAmount, 0);
      user.currentPortfolioValue = portfolio.reduce((acc, p) => acc + p.currentValue, 0);
      user.profitLoss = user.currentPortfolioValue - user.totalInvestment;
      await user.save();
    }
    console.log('✅ Portfolio entries created');

    // ===== CREATE NOTIFICATIONS =====
    const notificationsData = [
      {
        title: 'Welcome to StockFolio!',
        message:
          'Welcome to your stock portfolio tracker. Start tracking your investments today!',
        targetUser: null,
      },
      {
        title: 'Market Update',
        message:
          'The Indian market showed strong performance today. Nifty50 closed at 24,150 (+1.2%).',
        targetUser: null,
      },
      {
        title: 'Portfolio Alert',
        message:
          'Your Reliance Industries stock has gained 2.15% today. Great performance!',
        targetUser: users[0]._id,
      },
      {
        title: 'New Feature: Withdrawal',
        message:
          'You can now withdraw your virtual balance from the wallet. Try it out!',
        targetUser: null,
      },
      {
        title: 'Stock Price Alert',
        message:
          'Tata Motors has surged 3.21% today. Consider reviewing your portfolio allocation.',
        targetUser: users[1]._id,
      },
    ];

    for (const n of notificationsData) {
      await Notification.create({
        ...n,
        createdByAdmin: admin._id,
      });
    }
    console.log('✅ Notifications created');

    console.log('\n🎉 Seed completed successfully!\n');
    console.log('Demo Accounts:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Admin:  admin@gmail.com  /  admin123');
    console.log('User:   rahul@gmail.com  /  123456');
    console.log('User:   priya@gmail.com  /  123456');
    console.log('User:   aman@gmail.com   /  123456');
    console.log('User:   sneha@gmail.com  /  123456');
    console.log('User:   rohit@gmail.com  /  123456');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed Error:', error.message);
    process.exit(1);
  }
};

seedData();
