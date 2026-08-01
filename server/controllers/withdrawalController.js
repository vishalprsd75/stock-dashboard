const Withdrawal = require('../models/Withdrawal');
const User = require('../models/User');

// @desc    Request withdrawal
// @route   POST /api/withdrawals
// @access  Private
const requestWithdrawal = async (req, res) => {
  try {
    const { amount } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({ message: 'Please enter a valid amount' });
    }

    const user = await User.findById(req.user._id);

    if (amount > user.walletBalance) {
      return res.status(400).json({
        message: `Insufficient balance. Your wallet balance is ₹${user.walletBalance.toLocaleString()}`,
      });
    }

    const withdrawal = await Withdrawal.create({
      userId: req.user._id,
      amount,
    });

    res.status(201).json(withdrawal);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user's withdrawal history
// @route   GET /api/withdrawals/my
// @access  Private
const getMyWithdrawals = async (req, res) => {
  try {
    const withdrawals = await Withdrawal.find({ userId: req.user._id }).sort({
      createdAt: -1,
    });
    res.json(withdrawals);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all withdrawal requests (Admin)
// @route   GET /api/withdrawals
// @access  Admin
const getAllWithdrawals = async (req, res) => {
  try {
    const { status } = req.query;
    let query = {};
    if (status) query.status = status;

    const withdrawals = await Withdrawal.find(query)
      .populate('userId', 'name email walletBalance')
      .sort({ createdAt: -1 });

    res.json(withdrawals);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Approve or Reject withdrawal (Admin)
// @route   PUT /api/withdrawals/:id
// @access  Admin
const processWithdrawal = async (req, res) => {
  try {
    const { status } = req.body;

    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Status must be approved or rejected' });
    }

    const withdrawal = await Withdrawal.findById(req.params.id);
    if (!withdrawal) {
      return res.status(404).json({ message: 'Withdrawal request not found' });
    }

    if (withdrawal.status !== 'pending') {
      return res.status(400).json({ message: 'This request has already been processed' });
    }

    withdrawal.status = status;
    withdrawal.processedAt = new Date();

    // If approved, deduct from wallet
    if (status === 'approved') {
      const user = await User.findById(withdrawal.userId);
      if (withdrawal.amount > user.walletBalance) {
        return res
          .status(400)
          .json({ message: 'User has insufficient balance now' });
      }
      user.walletBalance -= withdrawal.amount;
      await user.save();
    }

    await withdrawal.save();

    const populated = await withdrawal.populate('userId', 'name email walletBalance');
    res.json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  requestWithdrawal,
  getMyWithdrawals,
  getAllWithdrawals,
  processWithdrawal,
};
