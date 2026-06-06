const RFQRepository = require('../repositories/RFQRepository');
const User = require('../models/User');
const NotificationService = require('./NotificationService');
const LogService = require('./LogService');

class RFQService {
  async createRFQ(rfqData, userId) {
    const rfq = await RFQRepository.create({
      ...rfqData,
      createdBy: userId
    });

    await LogService.log(userId, 'RFQ_CREATED', `RFQ "${rfq.title}" created with status: ${rfq.status}`);

    if (rfq.status === 'Open' && rfq.assignedVendors && rfq.assignedVendors.length > 0) {
      await this.notifyAssignedVendors(rfq);
    }

    return rfq;
  }

  async getRFQs({ status, search, page = 1, limit = 10 }) {
    const filter = {};

    if (status) {
      filter.status = status;
    }

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    return RFQRepository.findWithPagination(
      filter,
      'assignedVendors createdBy',
      { createdAt: -1 },
      parseInt(page),
      parseInt(limit)
    );
  }

  async getRFQById(id) {
    const rfq = await RFQRepository.findById(id, 'assignedVendors createdBy');
    if (!rfq) {
      throw new Error('RFQ not found');
    }
    return rfq;
  }

  async updateRFQ(id, updateData, userId) {
    const oldRfq = await RFQRepository.findById(id);
    if (!oldRfq) {
      throw new Error('RFQ not found');
    }

    const rfq = await RFQRepository.update(id, updateData);
    await LogService.log(userId, 'RFQ_UPDATED', `RFQ "${rfq.title}" updated`);

    // If RFQ status transitioned from Draft to Open, notify vendors
    if (oldRfq.status === 'Draft' && rfq.status === 'Open' && rfq.assignedVendors && rfq.assignedVendors.length > 0) {
      await this.notifyAssignedVendors(rfq);
    }

    return rfq;
  }

  async deleteRFQ(id, userId) {
    const rfq = await RFQRepository.findById(id);
    if (!rfq) {
      throw new Error('RFQ not found');
    }

    await RFQRepository.delete(id);
    await LogService.log(userId, 'RFQ_DELETED', `RFQ "${rfq.title}" deleted`);
    return { success: true };
  }

  async notifyAssignedVendors(rfq) {
    try {
      // Find user records matching the vendor profiles
      const vendorUsers = await User.find({
        vendorProfile: { $in: rfq.assignedVendors },
        isActive: true
      });

      const userIds = vendorUsers.map(u => u._id);
      if (userIds.length > 0) {
        await NotificationService.notifyMultiple(
          userIds,
          'New RFQ Received',
          `You have been invited to submit a quote for RFQ: "${rfq.title}". Deadline is ${new Date(rfq.deadline).toLocaleDateString()}`,
          'RFQ'
        );
      }
    } catch (error) {
      console.error(`Failed to notify vendors for RFQ ${rfq._id}: ${error.message}`);
    }
  }
}

module.exports = new RFQService();
