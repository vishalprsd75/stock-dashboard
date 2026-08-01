const express = require('express');
const router = express.Router();
const {
  requestWithdrawal,
  getMyWithdrawals,
  getAllWithdrawals,
  processWithdrawal,
} = require('../controllers/withdrawalController');
const { protect, adminOnly } = require('../middleware/auth');

// User routes
router.post('/', protect, requestWithdrawal);
router.get('/my', protect, getMyWithdrawals);

// Admin routes
router.get('/', protect, adminOnly, getAllWithdrawals);
router.put('/:id', protect, adminOnly, processWithdrawal);

module.exports = router;
