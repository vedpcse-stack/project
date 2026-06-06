const ApprovalRepository = require('../repositories/ApprovalRepository');
const QuotationRepository = require('../repositories/QuotationRepository');
const UserRepository = require('../repositories/UserRepository');
const NotificationService = require('./NotificationService');
const LogService = require('./LogService');

class ApprovalService {
  async processApproval(approvalData, managerId, managerName) {
    const { quotationId, rfqId, status, remarks } = approvalData;

    // Check if quotation exists
    const quotation = await QuotationRepository.findById(quotationId, 'vendor');
    if (!quotation) {
      throw new Error('Quotation not found');
    }

    // Record approval decision
    const approval = await ApprovalRepository.create({
      quotation: quotationId,
      rfq: rfqId,
      manager: managerId,
      status,
      remarks,
      timestamp: new Date()
    });

    await LogService.log(
      managerId,
      'QUOTATION_APPROVAL_DECISION',
      `Quotation ${quotationId} ${status} by Manager ${managerName}. Remarks: ${remarks || 'None'}`
    );

    // Fetch vendor user to notify
    const vendorUser = await UserRepository.findOne({ vendorProfile: quotation.vendor });
    if (vendorUser) {
      await NotificationService.notify(
        vendorUser._id,
        `Quotation ${status}`,
        `Your quotation has been ${status.toLowerCase()} by the management. Remarks: ${remarks || 'None'}`,
        'Approval'
      );
    }

    // Notify procurement officers
    const procurementOfficers = await UserRepository.find({ role: 'Procurement Officer', isActive: true });
    const officerIds = procurementOfficers.map(o => o._id);
    if (officerIds.length > 0) {
      await NotificationService.notifyMultiple(
        officerIds,
        'Quotation Decision Received',
        `Quotation submitted by vendor has been ${status.toLowerCase()} by Manager ${managerName}.`,
        'Approval'
      );
    }

    return approval;
  }

  async getPendingApprovals() {
    return ApprovalRepository.findPending();
  }

  async getApprovalsByRFQ(rfqId) {
    return ApprovalRepository.find({ rfq: rfqId }, 'quotation manager');
  }
}

module.exports = new ApprovalService();
