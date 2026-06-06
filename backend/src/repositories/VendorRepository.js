const BaseRepository = require('./BaseRepository');
const Vendor = require('../models/Vendor');

class VendorRepository extends BaseRepository {
  constructor() {
    super(Vendor);
  }

  async findByGstNumber(gstNumber) {
    return this.model.findOne({ gstNumber });
  }

  async findByEmail(email) {
    return this.model.findOne({ email });
  }
}

module.exports = new VendorRepository();
