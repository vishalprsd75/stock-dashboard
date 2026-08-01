const express = require('express');
const router = express.Router();
const {
  getUserNotifications,
  getAllNotifications,
  createNotification,
  updateNotification,
  deleteNotification,
  markAsRead,
} = require('../controllers/notificationController');
const { protect, adminOnly } = require('../middleware/auth');

// User routes
router.get('/', protect, getUserNotifications);
router.put('/:id/read', protect, markAsRead);

// Admin routes
router.get('/all', protect, adminOnly, getAllNotifications);
router.post('/', protect, adminOnly, createNotification);
router.put('/:id', protect, adminOnly, updateNotification);
router.delete('/:id', protect, adminOnly, deleteNotification);

module.exports = router;
