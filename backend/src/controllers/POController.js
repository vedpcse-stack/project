const POService = require('../services/POService');
const path = require('path');
const fs = require('fs');

class POController {
  async generatePO(req, res, next) {
    try {
      const { quotationId } = req.body;
      const po = await POService.generatePOFromQuotation(quotationId, req.user.id);
      res.status(201).json(po);
    } catch (error) {
      res.status(400);
      next(error);
    }
  }

  async getPOs(req, res, next) {
    try {
      // Vendors can only see their own POs, procurement can see all
      const filter = {};
      if (req.user.role === 'Vendor') {
        filter.vendor = req.user.vendorProfile;
      }
      const pos = await POService.getPOs(filter);
      res.status(200).json(pos);
    } catch (error) {
      next(error);
    }
  }

  async getPOById(req, res, next) {
    try {
      const po = await POService.getPOById(req.params.id);
      
      // Authorization check for Vendors
      if (req.user.role === 'Vendor' && po.vendor.toString() !== req.user.vendorProfile.toString()) {
        return res.status(403).json({ message: 'Forbidden: Access denied' });
      }
      
      res.status(200).json(po);
    } catch (error) {
      res.status(404);
      next(error);
    }
  }

  async downloadPOPDF(req, res, next) {
    try {
      const po = await POService.getPOById(req.params.id);
      
      if (req.user.role === 'Vendor' && po.vendor.toString() !== req.user.vendorProfile.toString()) {
        return res.status(403).json({ message: 'Forbidden: Access denied' });
      }

      if (!po.pdfUrl) {
        return res.status(404).json({ message: 'PDF file not generated yet' });
      }

      const filePath = path.join(__dirname, '..', '..', 'public', po.pdfUrl);
      if (!fs.existsSync(filePath)) {
        return res.status(404).json({ message: 'PDF file not found on server' });
      }

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename=PO_${po.poNumber}.pdf`);
      res.sendFile(filePath);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new POController();
