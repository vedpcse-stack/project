const BaseRepository = require('./BaseRepository');
const Invoice = require('../models/Invoice');

class InvoiceRepository extends BaseRepository {
  constructor() {
    super(Invoice);
  }

  async findLastInvoice() {
    return this.model.findOne().sort({ createdAt: -1 });
  }
}

module.exports = new InvoiceRepository();
