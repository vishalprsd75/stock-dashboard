const express = require('express');
const router = express.Router();
const {
  getStocks,
  getStock,
  createStock,
  updateStock,
  deleteStock,
} = require('../controllers/stockController');
const { protect, adminOnly } = require('../middleware/auth');

router.get('/', protect, getStocks);
router.get('/:id', protect, getStock);
router.post('/', protect, adminOnly, createStock);
router.put('/:id', protect, adminOnly, updateStock);
router.delete('/:id', protect, adminOnly, deleteStock);

module.exports = router;
