const QuotationService = require('../services/QuotationService');

class QuotationController {
  async submitQuotation(req, res, next) {
    try {
      const quotation = await QuotationService.submitQuotation(req.body, req.user);
      res.status(201).json(quotation);
    } catch (error) {
      res.status(400);
      next(error);
    }
  }

  async getQuotationsForRFQ(req, res, next) {
    try {
      const quotations = await QuotationService.getQuotationsForRFQ(req.params.rfqId);
      res.status(200).json(quotations);
    } catch (error) {
      next(error);
    }
  }

  async getComparisonMatrix(req, res, next) {
    try {
      const comparison = await QuotationService.getComparisonMatrix(req.params.rfqId);
      res.status(200).json(comparison);
    } catch (error) {
      res.status(400);
      next(error);
    }
  }
}

module.exports = new QuotationController();
