const mongoose = require('mongoose');

const stockSchema = new mongoose.Schema(
  {
    companyName: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
    },
    symbol: {
      type: String,
      required: [true, 'Stock symbol is required'],
      uppercase: true,
      unique: true,
      trim: true,
    },
    currentPrice: {
      type: Number,
      required: [true, 'Current price is required'],
      min: [0, 'Price cannot be negative'],
    },
    priceChange: {
      type: Number,
      default: 0,
    },
    priceHistory: {
      type: [Number],
      default: [],
    },
    sector: {
      type: String,
      default: 'Technology',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Stock', stockSchema);
