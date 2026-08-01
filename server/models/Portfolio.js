const mongoose = require('mongoose');

const portfolioSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    stockId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Stock',
      required: true,
    },
    quantity: {
      type: Number,
      required: [true, 'Quantity is required'],
      min: [1, 'Quantity must be at least 1'],
    },
    buyPrice: {
      type: Number,
      required: [true, 'Buy price is required'],
      min: [0, 'Buy price cannot be negative'],
    },
    currentPrice: {
      type: Number,
      required: true,
      min: [0, 'Current price cannot be negative'],
    },
    investedAmount: {
      type: Number,
      default: 0,
    },
    currentValue: {
      type: Number,
      default: 0,
    },
    profitLoss: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Calculate derived fields before saving
portfolioSchema.pre('save', function () {
  this.investedAmount = this.quantity * this.buyPrice;
  this.currentValue = this.quantity * this.currentPrice;
  this.profitLoss = this.currentValue - this.investedAmount;
});

module.exports = mongoose.model('Portfolio', portfolioSchema);
