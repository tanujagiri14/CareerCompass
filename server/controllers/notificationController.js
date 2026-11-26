const Notification = require('../models/Notification');
const Announcement = require('../models/Announcement');
const User = require('../models/User');

// @desc Get current user's notifications
// @route GET /api/notifications
exports.getNotifications = async (req, res, next) => {
  try {
    const { unreadOnly, limit = 20 } = req.query;
    const query = { userId: req.user._id };

    if (unreadOnly === 'true') {
      query.isRead = false;
    }

    const notifications = await Notification.find(query)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit));

    const unreadCount = await Notification.countDocuments({
      userId: req.user._id,
      isRead: false
    });

    res.status(200).json({
      success: true,
      unreadCount,
      notifications
    });
  } catch (error) {
    next(error);
  }
};

// @desc Mark a single notification as read
// @route PATCH /api/notifications/:id/read
exports.markAsRead = async (req, res, next) => {
  try {
    const notification = await Notification.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found.'
      });
    }

    notification.isRead = true;
    await notification.save();

    res.status(200).json({
      success: true,
      message: 'Notification marked as read.',
      notification
    });
  } catch (error) {
    next(error);
  }
};

// @desc Mark all notifications as read
// @route PATCH /api/notifications/read-all
exports.markAllAsRead = async (req, res, next) => {
  try {
    await Notification.updateMany(
      { userId: req.user._id, isRead: false },
      { $set: { isRead: true } }
    );

    res.status(200).json({
      success: true,
      message: 'All notifications marked as read.'
    });
  } catch (error) {
    next(error);
  }
};

// @desc Get public/target announcements
// @route GET /api/announcements
exports.getAnnouncements = async (req, res, next) => {
  try {
    const role = req.user ? req.user.role : 'all';
    const query = {
      targetAudience: { $in: ['all', role === 'admin' ? 'admins' : 'students'] }
    };

    const announcements = await Announcement.find(query)
      .populate('postedBy', 'name')
      .sort({ createdAt: -1 })
      .limit(10);

    res.status(200).json({
      success: true,
      count: announcements.length,
      announcements
    });
  } catch (error) {
    next(error);
  }
};

// @desc Create announcement (Admin only)
// @route POST /api/announcements
exports.createAnnouncement = async (req, res, next) => {
  try {
    const { title, content, targetAudience, priority, broadcastNotification } = req.body;

    if (!title || !content) {
      return res.status(400).json({
        success: false,
        message: 'Title and content are required for announcement.'
      });
    }

    const announcement = await Announcement.create({
      title,
      content,
      targetAudience: targetAudience || 'all',
      priority: priority || 'medium',
      postedBy: req.user._id
    });

    // If requested, broadcast notification to all students
    if (broadcastNotification) {
      const studentUsers = await User.find({ role: 'student', isActive: true }).select('_id');
      const notifications = studentUsers.map(u => ({
        userId: u._id,
        title: `📢 Announcement: ${title}`,
        message: content.length > 120 ? content.substring(0, 117) + '...' : content,
        type: priority === 'urgent' ? 'warning' : 'info',
        link: '/dashboard.html'
      }));

      if (notifications.length > 0) {
        await Notification.insertMany(notifications);
      }
    }

    res.status(201).json({
      success: true,
      message: 'Announcement published successfully!',
      announcement
    });
  } catch (error) {
    next(error);
  }
};

// @desc Delete announcement (Admin only)
// @route DELETE /api/announcements/:id
exports.deleteAnnouncement = async (req, res, next) => {
  try {
    const announcement = await Announcement.findByIdAndDelete(req.params.id);
    if (!announcement) {
      return res.status(404).json({
        success: false,
        message: 'Announcement not found.'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Announcement removed successfully.'
    });
  } catch (error) {
    next(error);
  }
};
