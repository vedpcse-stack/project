const InvoiceService = require('../services/InvoiceService');
const path = require('path');
const fs = require('fs');

class InvoiceController {
  async generateInvoice(req, res, next) {
    try {
      const { poId } = req.body;
      const invoice = await InvoiceService.generateInvoiceFromPO(poId, req.user);
      res.status(201).json(invoice);
    } catch (error) {
      res.status(400);
      next(error);
    }
  }

  async getInvoices(req, res, next) {
    try {
      // Vendors can only see their own invoices, officers/managers see all
      const filter = {};
      if (req.user.role === 'Vendor') {
        filter.vendor = req.user.vendorProfile;
      }
      const invoices = await InvoiceService.getInvoices(filter);
      res.status(200).json(invoices);
    } catch (error) {
      next(error);
    }
  }

  async getInvoiceById(req, res, next) {
    try {
      const invoice = await InvoiceService.getInvoiceById(req.params.id);
      
      if (req.user.role === 'Vendor' && invoice.vendor.toString() !== req.user.vendorProfile.toString()) {
        return res.status(403).json({ message: 'Forbidden: Access denied' });
      }

      res.status(200).json(invoice);
    } catch (error) {
      res.status(404);
      next(error);
    }
  }

  async downloadInvoicePDF(req, res, next) {
    try {
      const invoice = await InvoiceService.getInvoiceById(req.params.id);

      if (req.user.role === 'Vendor' && invoice.vendor.toString() !== req.user.vendorProfile.toString()) {
        return res.status(403).json({ message: 'Forbidden: Access denied' });
      }

      if (!invoice.pdfUrl) {
        return res.status(404).json({ message: 'PDF not generated' });
      }

      const filePath = path.join(__dirname, '..', '..', 'public', invoice.pdfUrl);
      if (!fs.existsSync(filePath)) {
        return res.status(404).json({ message: 'PDF file not found' });
      }

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename=Invoice_${invoice.invoiceNumber}.pdf`);
      res.sendFile(filePath);
    } catch (error) {
      next(error);
    }
  }

  async emailInvoice(req, res, next) {
    try {
      const result = await InvoiceService.emailInvoice(req.params.id, req.user.id);
      res.status(200).json(result);
    } catch (error) {
      res.status(400);
      next(error);
    }
  }
}

module.exports = new InvoiceController();
