const Stock = require('../models/Stock');
const Portfolio = require('../models/Portfolio');

// @desc    Get all stocks
// @route   GET /api/stocks
// @access  Public
const getStocks = async (req, res) => {
  try {
    const stocks = await Stock.find().sort({ companyName: 1 });
    res.json(stocks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single stock
// @route   GET /api/stocks/:id
// @access  Public
const getStock = async (req, res) => {
  try {
    const stock = await Stock.findById(req.params.id);
    if (!stock) {
      return res.status(404).json({ message: 'Stock not found' });
    }
    res.json(stock);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create stock (Admin)
// @route   POST /api/stocks
// @access  Admin
const createStock = async (req, res) => {
  try {
    const { companyName, symbol, currentPrice, priceChange, graphData, sector } = req.body;

    if (!companyName || !symbol || !currentPrice) {
      return res.status(400).json({ message: 'Company name, symbol, and price are required' });
    }

    const existingStock = await Stock.findOne({ symbol: symbol.toUpperCase() });
    if (existingStock) {
      return res.status(400).json({ message: 'Stock with this symbol already exists' });
    }

    const stock = await Stock.create({
      companyName,
      symbol: symbol.toUpperCase(),
      currentPrice,
      priceChange: priceChange || 0,
      graphData: graphData || [],
      sector: sector || 'Technology',
    });

    res.status(201).json(stock);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update stock (Admin)
// @route   PUT /api/stocks/:id
// @access  Admin
const updateStock = async (req, res) => {
  try {
    const stock = await Stock.findById(req.params.id);
    if (!stock) {
      return res.status(404).json({ message: 'Stock not found' });
    }

    const { companyName, symbol, currentPrice, priceChange, graphData, sector } = req.body;

    if (companyName) stock.companyName = companyName;
    if (symbol) stock.symbol = symbol.toUpperCase();
    if (currentPrice !== undefined) stock.currentPrice = currentPrice;
    if (priceChange !== undefined) stock.priceChange = priceChange;
    if (graphData) stock.graphData = graphData;
    if (sector) stock.sector = sector;

    const updatedStock = await stock.save();

    // Update currentPrice in all portfolio entries for this stock
    await Portfolio.updateMany(
      { stockId: updatedStock._id },
      { currentPrice: updatedStock.currentPrice }
    );

    // Recalculate portfolio values
    const portfolios = await Portfolio.find({ stockId: updatedStock._id });
    for (const p of portfolios) {
      p.currentValue = p.quantity * updatedStock.currentPrice;
      p.profitLoss = p.currentValue - p.investedAmount;
      await p.save();
    }

    res.json(updatedStock);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete stock (Admin)
// @route   DELETE /api/stocks/:id
// @access  Admin
const deleteStock = async (req, res) => {
  try {
    const stock = await Stock.findById(req.params.id);
    if (!stock) {
      return res.status(404).json({ message: 'Stock not found' });
    }

    // Remove all portfolio entries for this stock
    await Portfolio.deleteMany({ stockId: stock._id });
    await Stock.findByIdAndDelete(req.params.id);

    res.json({ message: 'Stock and related portfolio entries deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getStocks, getStock, createStock, updateStock, deleteStock };
