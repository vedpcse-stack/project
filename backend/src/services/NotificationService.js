const NotificationRepository = require('../repositories/NotificationRepository');
const { sendRealtimeNotification } = require('../sockets/notificationSocket');

class NotificationService {
  constructor() {
    this.io = null;
  }

  setIO(io) {
    this.io = io;
  }

  async notify(userId, title, message, type = 'System') {
    try {
      const notification = await NotificationRepository.create({
        recipient: userId,
        title,
        message,
        type
      });

      if (this.io) {
        sendRealtimeNotification(this.io, userId, notification);
      }

      return notification;
    } catch (error) {
      console.error(`Failed to create notification: ${error.message}`);
    }
  }

  async notifyMultiple(userIds, title, message, type = 'System') {
    const results = [];
    for (const userId of userIds) {
      const notif = await this.notify(userId, title, message, type);
      if (notif) results.push(notif);
    }
    return results;
  }

  async getUserNotifications(userId) {
    return NotificationRepository.findByRecipient(userId);
  }

  async markAsRead(userId) {
    await NotificationRepository.markAllAsRead(userId);
    return { success: true };
  }
}

module.exports = new NotificationService();
