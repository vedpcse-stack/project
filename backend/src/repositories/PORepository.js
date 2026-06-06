const BaseRepository = require('./BaseRepository');
const PurchaseOrder = require('../models/PurchaseOrder');

class PORepository extends BaseRepository {
  constructor() {
    super(PurchaseOrder);
  }

  async findLastPO() {
    return this.model.findOne().sort({ createdAt: -1 });
  }
}

module.exports = new PORepository();
