const RFQService = require('../services/RFQService');

class RFQController {
  async getRFQs(req, res, next) {
    try {
      const { status, search, page, limit } = req.query;
      const data = await RFQService.getRFQs({ status, search, page, limit });
      res.status(200).json(data);
    } catch (error) {
      next(error);
    }
  }

  async getRFQById(req, res, next) {
    try {
      const rfq = await RFQService.getRFQById(req.params.id);
      res.status(200).json(rfq);
    } catch (error) {
      res.status(404);
      next(error);
    }
  }

  async createRFQ(req, res, next) {
    try {
      const rfq = await RFQService.createRFQ(req.body, req.user.id);
      res.status(201).json(rfq);
    } catch (error) {
      res.status(400);
      next(error);
    }
  }

  async updateRFQ(req, res, next) {
    try {
      const rfq = await RFQService.updateRFQ(req.params.id, req.body, req.user.id);
      res.status(200).json(rfq);
    } catch (error) {
      res.status(400);
      next(error);
    }
  }

  async deleteRFQ(req, res, next) {
    try {
      const result = await RFQService.deleteRFQ(req.params.id, req.user.id);
      res.status(200).json(result);
    } catch (error) {
      res.status(400);
      next(error);
    }
  }
}

module.exports = new RFQController();
