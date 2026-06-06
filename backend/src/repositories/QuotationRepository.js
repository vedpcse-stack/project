const BaseRepository = require('./BaseRepository');
const Quotation = require('../models/Quotation');

class QuotationRepository extends BaseRepository {
  constructor() {
    super(Quotation);
  }

  async findByRfqAndVendor(rfqId, vendorId) {
    return this.model.findOne({ rfq: rfqId, vendor: vendorId });
  }

  async findByRfq(rfqId, populate = 'vendor') {
    return this.model.find({ rfq: rfqId }).populate(populate);
  }
}

module.exports = new QuotationRepository();
