const BaseRepository = require('./BaseRepository');
const Notification = require('../models/Notification');

class NotificationRepository extends BaseRepository {
  constructor() {
    super(Notification);
  }

  async findByRecipient(recipientId) {
    return this.model.find({ recipient: recipientId }).sort({ createdAt: -1 });
  }

  async markAllAsRead(recipientId) {
    return this.model.updateMany({ recipient: recipientId, isRead: false }, { isRead: true });
  }
}

module.exports = new NotificationRepository();
