const express = require('express');
const router = express.Router();
const {
  getNotifications,
  markAsRead,
  markAllAsRead,
  getAnnouncements,
  createAnnouncement,
  deleteAnnouncement
} = require('../controllers/notificationController');
const { protect, optionalProtect } = require('../middleware/auth');
const { requireRole } = require('../middleware/roles');

// Notification endpoints
router.get('/notifications', protect, getNotifications);
router.patch('/notifications/read-all', protect, markAllAsRead);
router.patch('/notifications/:id/read', protect, markAsRead);

// Announcement endpoints
router.get('/announcements', optionalProtect, getAnnouncements);
router.post('/announcements', protect, requireRole('admin'), createAnnouncement);
router.delete('/announcements/:id', protect, requireRole('admin'), deleteAnnouncement);

module.exports = router;
