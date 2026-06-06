const QuotationRepository = require('../repositories/QuotationRepository');
const RFQRepository = require('../repositories/RFQRepository');
const User = require('../models/User');
const NotificationService = require('./NotificationService');
const LogService = require('./LogService');

class QuotationService {
  async submitQuotation(quoteData, user) {
    const { rfqId, price, deliveryTime, notes } = quoteData;

    if (user.role !== 'Vendor' || !user.vendorProfile) {
      throw new Error('Only registered vendors can submit quotations');
    }

    const rfq = await RFQRepository.findById(rfqId);
    if (!rfq) {
      throw new Error('RFQ not found');
    }

    if (rfq.status !== 'Open') {
      throw new Error('RFQ is not open for bidding');
    }

    if (new Date(rfq.deadline) < new Date()) {
      throw new Error('RFQ deadline has passed');
    }

    // Check if vendor already has a quotation for this RFQ
    let quotation = await QuotationRepository.findByRfqAndVendor(rfqId, user.vendorProfile);

    if (quotation) {
      // Archive current to history
      quotation.history.push({
        price: quotation.price,
        deliveryTime: quotation.deliveryTime,
        notes: quotation.notes,
        updatedAt: quotation.updatedAt
      });

      // Update fields
      quotation.price = price;
      quotation.deliveryTime = deliveryTime;
      quotation.notes = notes;
      quotation = await quotation.save();

      await LogService.log(user.id, 'QUOTATION_UPDATED', `Quotation updated for RFQ "${rfq.title}" by vendor.`);
    } else {
      // Create new quotation
      quotation = await QuotationRepository.create({
        rfq: rfqId,
        vendor: user.vendorProfile,
        price,
        deliveryTime,
        notes
      });

      await LogService.log(user.id, 'QUOTATION_SUBMITTED', `New quotation submitted for RFQ "${rfq.title}"`);
    }

    // Notify Procurement Officers
    try {
      const procurementOfficers = await User.find({ role: 'Procurement Officer', isActive: true });
      const officerIds = procurementOfficers.map(o => o._id);
      if (officerIds.length > 0) {
        await NotificationService.notifyMultiple(
          officerIds,
          'Quotation Submitted',
          `Vendor has submitted a quotation for RFQ: "${rfq.title}"`,
          'RFQ'
        );
      }
    } catch (e) {
      console.error('Failed to notify procurement officers: ', e.message);
    }

    return quotation;
  }

  async getQuotationById(id) {
    const quote = await QuotationRepository.findById(id, 'rfq vendor');
    if (!quote) {
      throw new Error('Quotation not found');
    }
    return quote;
  }

  async getQuotationsForRFQ(rfqId) {
    return QuotationRepository.findByRfq(rfqId);
  }

  async getQuotationsForVendor(vendorId) {
    return QuotationRepository.find({ vendor: vendorId }, 'rfq');
  }

  async getComparisonMatrix(rfqId) {
    const rfq = await RFQRepository.findById(rfqId);
    if (!rfq) {
      throw new Error('RFQ not found');
    }

    const quotations = await QuotationRepository.findByRfq(rfqId, 'vendor');
    if (quotations.length === 0) {
      return { rfq, quotations: [], lowestPrice: 0, fastestDelivery: 0 };
    }

    // Find lowest price and fastest delivery
    let lowestPrice = Infinity;
    let fastestDelivery = Infinity;

    quotations.forEach((q) => {
      if (q.price < lowestPrice) lowestPrice = q.price;
      if (q.deliveryTime < fastestDelivery) fastestDelivery = q.deliveryTime;
    });

    // Structure response mapping comparison metadata
    const comparedQuotations = quotations.map((q) => {
      const isLowestPrice = q.price === lowestPrice;
      const isFastestDelivery = q.deliveryTime === fastestDelivery;
      return {
        _id: q._id,
        vendor: q.vendor,
        price: q.price,
        deliveryTime: q.deliveryTime,
        notes: q.notes,
        isLowestPrice,
        isFastestDelivery,
        historyCount: q.history.length
      };
    });

    return {
      rfq,
      quotations: comparedQuotations,
      lowestPrice,
      fastestDelivery
    };
  }
}

module.exports = new QuotationService();
