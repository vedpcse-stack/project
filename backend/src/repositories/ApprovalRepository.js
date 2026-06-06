const BaseRepository = require('./BaseRepository');
const Approval = require('../models/Approval');

class ApprovalRepository extends BaseRepository {
  constructor() {
    super(Approval);
  }

  async findPending() {
    return this.model.find({ status: 'Pending' }).populate('quotation rfq manager');
  }
}

module.exports = new ApprovalRepository();
