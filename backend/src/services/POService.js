const PORepository = require('../repositories/PORepository');
const QuotationRepository = require('../repositories/QuotationRepository');
const RFQRepository = require('../repositories/RFQRepository');
const VendorRepository = require('../repositories/VendorRepository');
const ApprovalRepository = require('../repositories/ApprovalRepository');
const UserRepository = require('../repositories/UserRepository');
const PDFService = require('../utils/PDFService');
const NotificationService = require('./NotificationService');
const LogService = require('./LogService');

class POService {
  async generatePOFromQuotation(quotationId, userId) {
    // 1. Verify quotation exists
    const quotation = await QuotationRepository.findById(quotationId);
    if (!quotation) {
      throw new Error('Quotation not found');
    }

    // 2. Verify RFQ exists
    const rfq = await RFQRepository.findById(quotation.rfq);
    if (!rfq) {
      throw new Error('RFQ not found');
    }

    // 3. Verify vendor exists
    const vendor = await VendorRepository.findById(quotation.vendor);
    if (!vendor) {
      throw new Error('Vendor not found');
    }

    // 4. Verify quotation is Approved
    const approval = await ApprovalRepository.findOne({ quotation: quotationId, status: 'Approved' });
    if (!approval) {
      throw new Error('Quotation is not approved yet. Approval from manager is required.');
    }

    // 5. Check if PO already exists for this quotation
    const existingPO = await PORepository.findOne({ quotation: quotationId });
    if (existingPO) {
      throw new Error('Purchase Order has already been generated for this quotation');
    }

    // 6. Auto-generate sequential PO Number: PO-YYYYMMDD-XXXX
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const prefix = `PO-${dateStr}-`;
    const lastPo = await PORepository.findLastPO();
    let nextNum = 1;
    if (lastPo && lastPo.poNumber.startsWith(prefix)) {
      const parts = lastPo.poNumber.split('-');
      const lastNum = parseInt(parts[parts.length - 1], 10);
      if (!isNaN(lastNum)) {
        nextNum = lastNum + 1;
      }
    }
    const poNumber = `${prefix}${String(nextNum).padStart(4, '0')}`;

    // 7. Create draft PO
    let po = await PORepository.create({
      poNumber,
      rfq: rfq._id,
      quotation: quotation._id,
      vendor: vendor._id,
      grandTotal: quotation.price,
      status: 'Sent', // Auto transition to Sent
      createdBy: userId
    });

    // 8. Generate PDF
    try {
      const pdfUrl = await PDFService.generatePOPDF(po, rfq, vendor);
      po.pdfUrl = pdfUrl;
      po = await po.save();
    } catch (pdfError) {
      console.error(`Failed to generate PO PDF: ${pdfError.message}`);
    }

    await LogService.log(userId, 'PO_GENERATED', `Generated Purchase Order ${poNumber} for Quotation ${quotationId}`);

    // 9. Notify Vendor User
    const vendorUser = await UserRepository.findOne({ vendorProfile: vendor._id });
    if (vendorUser) {
      await NotificationService.notify(
        vendorUser._id,
        'New Purchase Order Received',
        `You have received a Purchase Order: ${poNumber}. Please review it and download the PDF.`,
        'Invoice' // Category matching PO/Billing
      );
    }

    return po;
  }

  async getPOs(filter = {}) {
    return PORepository.find(filter, 'rfq vendor createdBy', { createdAt: -1 });
  }

  async getPOById(id) {
    const po = await PORepository.findById(id, 'rfq vendor createdBy');
    if (!po) {
      throw new Error('Purchase Order not found');
    }
    return po;
  }

  async updatePOStatus(id, status, userId) {
    const po = await PORepository.update(id, { status });
    if (!po) {
      throw new Error('Purchase Order not found');
    }
    await LogService.log(userId, 'PO_STATUS_UPDATED', `Purchase Order ${po.poNumber} status set to ${status}`);
    return po;
  }
}

module.exports = new POService();
