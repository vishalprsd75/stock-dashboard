const Notification = require('../models/Notification');

// @desc    Get notifications for current user
// @route   GET /api/notifications
// @access  Private
const getUserNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({
      $or: [
        { targetUser: null },         // Broadcast notifications
        { targetUser: req.user._id }, // Direct notifications
      ],
    })
      .populate('createdByAdmin', 'name')
      .sort({ createdAt: -1 });

    // Add isRead field for current user
    const withReadStatus = notifications.map((n) => ({
      ...n.toObject(),
      isRead: n.readBy.some((id) => id.toString() === req.user._id.toString()),
    }));

    res.json(withReadStatus);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all notifications (Admin)
// @route   GET /api/notifications/all
// @access  Admin
const getAllNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find()
      .populate('createdByAdmin', 'name')
      .populate('targetUser', 'name email')
      .sort({ createdAt: -1 });

    res.json(notifications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create notification (Admin)
// @route   POST /api/notifications
// @access  Admin
const createNotification = async (req, res) => {
  try {
    const { title, message, targetUser } = req.body;

    if (!title || !message) {
      return res.status(400).json({ message: 'Title and message are required' });
    }

    const notification = await Notification.create({
      title,
      message,
      targetUser: targetUser || null,
      createdByAdmin: req.user._id,
    });

    const populated = await notification.populate('createdByAdmin', 'name');
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update notification (Admin)
// @route   PUT /api/notifications/:id
// @access  Admin
const updateNotification = async (req, res) => {
  try {
    const notification = await Notification.findById(req.params.id);
    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }

    const { title, message, targetUser } = req.body;
    if (title) notification.title = title;
    if (message) notification.message = message;
    if (targetUser !== undefined) notification.targetUser = targetUser || null;

    const updated = await notification.save();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete notification (Admin)
// @route   DELETE /api/notifications/:id
// @access  Admin
const deleteNotification = async (req, res) => {
  try {
    const notification = await Notification.findById(req.params.id);
    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }

    await Notification.findByIdAndDelete(req.params.id);
    res.json({ message: 'Notification deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Mark notification as read
// @route   PUT /api/notifications/:id/read
// @access  Private
const markAsRead = async (req, res) => {
  try {
    const notification = await Notification.findById(req.params.id);
    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }

    if (!notification.readBy.includes(req.user._id)) {
      notification.readBy.push(req.user._id);
      await notification.save();
    }

    res.json({ message: 'Marked as read' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getUserNotifications,
  getAllNotifications,
  createNotification,
  updateNotification,
  deleteNotification,
  markAsRead,
};
