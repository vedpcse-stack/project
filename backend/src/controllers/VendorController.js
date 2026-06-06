const VendorService = require('../services/VendorService');

class VendorController {
  async getVendors(req, res, next) {
    try {
      const { search, category, status, page, limit } = req.query;
      const data = await VendorService.getVendors({ search, category, status, page, limit });
      res.status(200).json(data);
    } catch (error) {
      next(error);
    }
  }

  async getVendorById(req, res, next) {
    try {
      const vendor = await VendorService.getVendorById(req.params.id);
      res.status(200).json(vendor);
    } catch (error) {
      res.status(404);
      next(error);
    }
  }

  async createVendor(req, res, next) {
    try {
      const vendor = await VendorService.createVendor(req.body, req.user.id);
      res.status(201).json(vendor);
    } catch (error) {
      res.status(400);
      next(error);
    }
  }

  async updateVendor(req, res, next) {
    try {
      const vendor = await VendorService.updateVendor(req.params.id, req.body, req.user.id);
      res.status(200).json(vendor);
    } catch (error) {
      res.status(400);
      next(error);
    }
  }

  async updateVendorStatus(req, res, next) {
    try {
      const { status } = req.body;
      const vendor = await VendorService.updateVendorStatus(req.params.id, status, req.user.id);
      res.status(200).json(vendor);
    } catch (error) {
      res.status(400);
      next(error);
    }
  }

  async deleteVendor(req, res, next) {
    try {
      const result = await VendorService.deleteVendor(req.params.id, req.user.id);
      res.status(200).json(result);
    } catch (error) {
      res.status(400);
      next(error);
    }
  }
}

module.exports = new VendorController();
