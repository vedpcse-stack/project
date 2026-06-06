const ActivityLogRepository = require('../repositories/ActivityLogRepository');

class LogService {
  async log(userId, action, details) {
    try {
      await ActivityLogRepository.create({
        user: userId || null,
        action,
        details: typeof details === 'object' ? JSON.stringify(details) : details,
        timestamp: new Date()
      });
    } catch (error) {
      console.error(`Failed to write activity log: ${error.message}`);
    }
  }

  async getLogs() {
    return ActivityLogRepository.findRecent(100);
  }
}

module.exports = new LogService();
