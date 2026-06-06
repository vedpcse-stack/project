const VendorRepository = require('../repositories/VendorRepository');
const LogService = require('./LogService');

class VendorService {
  async createVendor(vendorData, adminId) {
    const { gstNumber, email } = vendorData;

    const existingGst = await VendorRepository.findByGstNumber(gstNumber);
    if (existingGst) {
      throw new Error('GST number is already registered');
    }

    const existingEmail = await VendorRepository.findByEmail(email);
    if (existingEmail) {
      throw new Error('Vendor email is already registered');
    }

    const vendor = await VendorRepository.create(vendorData);
    await LogService.log(adminId, 'VENDOR_CREATED', `Vendor profile created: ${vendor.name} (GST: ${gstNumber})`);
    return vendor;
  }

  async getVendors({ search, category, status, page = 1, limit = 10 }) {
    const filter = {};

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { gstNumber: { $regex: search, $options: 'i' } }
      ];
    }

    if (category) {
      filter.category = category;
    }

    if (status) {
      filter.status = status;
    }

    return VendorRepository.findWithPagination(filter, '', { createdAt: -1 }, parseInt(page), parseInt(limit));
  }

  async getVendorById(id) {
    const vendor = await VendorRepository.findById(id);
    if (!vendor) {
      throw new Error('Vendor not found');
    }
    return vendor;
  }

  async updateVendor(id, updateData, userId) {
    const vendor = await VendorRepository.update(id, updateData);
    if (!vendor) {
      throw new Error('Vendor not found');
    }
    await LogService.log(userId, 'VENDOR_UPDATED', `Vendor profile updated: ${vendor.name}`);
    return vendor;
  }

  async updateVendorStatus(id, status, userId) {
    const vendor = await VendorRepository.update(id, { status });
    if (!vendor) {
      throw new Error('Vendor not found');
    }
    await LogService.log(userId, 'VENDOR_STATUS_UPDATED', `Vendor ${vendor.name} status set to ${status}`);
    return vendor;
  }

  async deleteVendor(id, userId) {
    const vendor = await VendorRepository.findById(id);
    if (!vendor) {
      throw new Error('Vendor not found');
    }
    await VendorRepository.delete(id);
    await LogService.log(userId, 'VENDOR_DELETED', `Vendor ${vendor.name} deleted`);
    return { success: true };
  }
}

module.exports = new VendorService();
