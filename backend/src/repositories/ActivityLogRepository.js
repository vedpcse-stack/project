const BaseRepository = require('./BaseRepository');
const ActivityLog = require('../models/ActivityLog');

class ActivityLogRepository extends BaseRepository {
  constructor() {
    super(ActivityLog);
  }

  async findRecent(limit = 50) {
    return this.model.find().populate('user', 'name email role').sort({ timestamp: -1 }).limit(limit);
  }
}

module.exports = new ActivityLogRepository();
