const Portfolio = require('../models/Portfolio');
const User = require('../models/User');

// @desc    Get user's portfolio
// @route   GET /api/portfolio
// @access  Private
const getPortfolio = async (req, res) => {
  try {
    const portfolio = await Portfolio.find({ userId: req.user._id })
      .populate('stockId', 'companyName symbol currentPrice priceChange sector priceHistory')
      .sort({ createdAt: -1 });

    res.json(portfolio);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get portfolio summary for dashboard
// @route   GET /api/portfolio/summary
// @access  Private
const getPortfolioSummary = async (req, res) => {
  try {
    const portfolio = await Portfolio.find({ userId: req.user._id })
      .populate('stockId', 'companyName symbol currentPrice priceChange');

    const user = await User.findById(req.user._id);

    // Calculate totals from actual portfolio
    const totalInvestment = portfolio.reduce((acc, p) => acc + p.investedAmount, 0);
    const currentValue = portfolio.reduce((acc, p) => acc + p.currentValue, 0);
    const profitLoss = currentValue - totalInvestment;

    // Update user's financial fields
    user.totalInvestment = totalInvestment;
    user.currentPortfolioValue = currentValue;
    user.profitLoss = profitLoss;
    await user.save();

    // Portfolio distribution for pie chart
    const distribution = portfolio.map((p) => ({
      name: p.stockId.companyName,
      symbol: p.stockId.symbol,
      value: p.currentValue,
      investedAmount: p.investedAmount,
      profitLoss: p.profitLoss,
    }));

    // Simulated portfolio growth data (30 days)
    const growthData = [];
    const baseValue = totalInvestment * 0.92;
    for (let i = 0; i < 30; i++) {
      const variation = (Math.random() - 0.4) * (totalInvestment * 0.02);
      const dayValue = baseValue + (currentValue - baseValue) * (i / 29) + variation;
      growthData.push(Math.round(dayValue));
    }

    res.json({
      totalInvestment,
      currentValue,
      profitLoss,
      walletBalance: user.walletBalance,
      stockCount: portfolio.length,
      distribution,
      growthData,
      portfolio,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getPortfolio, getPortfolioSummary };
