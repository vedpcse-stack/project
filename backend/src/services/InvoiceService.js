const InvoiceRepository = require('../repositories/InvoiceRepository');
const PORepository = require('../repositories/PORepository');
const RFQRepository = require('../repositories/RFQRepository');
const VendorRepository = require('../repositories/VendorRepository');
const UserRepository = require('../repositories/UserRepository');
const PDFService = require('../utils/PDFService');
const EmailService = require('../utils/EmailService');
const NotificationService = require('./NotificationService');
const LogService = require('./LogService');
const path = require('path');

class InvoiceService {
  async generateInvoiceFromPO(poId, user) {
    if (user.role !== 'Vendor' || !user.vendorProfile) {
      throw new Error('Only vendors can generate invoices');
    }

    // 1. Fetch PO
    const po = await PORepository.findById(poId);
    if (!po) {
      throw new Error('Purchase Order not found');
    }

    // 2. Validate vendor ownership
    if (po.vendor.toString() !== user.vendorProfile.toString()) {
      throw new Error('You are not authorized to bill for this Purchase Order');
    }

    // 3. Check if invoice already exists
    const existingInvoice = await InvoiceRepository.findOne({ purchaseOrder: poId });
    if (existingInvoice) {
      throw new Error('An invoice has already been generated for this Purchase Order');
    }

    // 4. Fetch RFQ & Vendor for product list and PDF generation
    const rfq = await RFQRepository.findById(po.rfq);
    const vendor = await VendorRepository.findById(po.vendor);

    // 5. Calculate 18% GST Tax structure
    const grandTotal = po.grandTotal;
    const subtotal = grandTotal / 1.18;
    const tax = grandTotal - subtotal;

    // Distribute subtotal across product items to populate details
    const totalQuantity = rfq.productItems.reduce((acc, item) => acc + item.quantity, 0);
    const pricePerUnit = subtotal / totalQuantity;

    const products = rfq.productItems.map((item) => {
      const itemPrice = Math.round(pricePerUnit * 100) / 100;
      return {
        name: item.name,
        quantity: item.quantity,
        price: itemPrice,
        total: Math.round(itemPrice * item.quantity * 100) / 100
      };
    });

    // Adjust last product to match subtotal precisely (rounding correction)
    const currentSum = products.reduce((acc, p) => acc + p.total, 0);
    const difference = subtotal - currentSum;
    if (products.length > 0 && Math.abs(difference) > 0.01) {
      products[products.length - 1].total += difference;
      products[products.length - 1].price = products[products.length - 1].total / products[products.length - 1].quantity;
    }

    // 6. Auto-generate sequential Invoice Number: INV-YYYYMMDD-XXXX
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const prefix = `INV-${dateStr}-`;
    const lastInvoice = await InvoiceRepository.findLastInvoice();
    let nextNum = 1;
    if (lastInvoice && lastInvoice.invoiceNumber.startsWith(prefix)) {
      const parts = lastInvoice.invoiceNumber.split('-');
      const lastNum = parseInt(parts[parts.length - 1], 10);
      if (!isNaN(lastNum)) {
        nextNum = lastNum + 1;
      }
    }
    const invoiceNumber = `${prefix}${String(nextNum).padStart(4, '0')}`;

    // 7. Save Draft invoice
    let invoice = await InvoiceRepository.create({
      invoiceNumber,
      purchaseOrder: po._id,
      vendor: vendor._id,
      products,
      tax: Math.round(tax * 100) / 100,
      grandTotal,
      status: 'Unpaid'
    });

    // 8. Generate PDF
    try {
      const pdfUrl = await PDFService.generateInvoicePDF(invoice, po, vendor);
      invoice.pdfUrl = pdfUrl;
      invoice = await invoice.save();
    } catch (pdfError) {
      console.error(`Failed to generate Invoice PDF: ${pdfError.message}`);
    }

    await LogService.log(user.id, 'INVOICE_GENERATED', `Vendor generated Invoice ${invoiceNumber} for PO ${po.poNumber}`);

    // Update PO status to Completed
    await PORepository.update(po._id, { status: 'Completed' });

    // 9. Notify Procurement Officers
    const procurementOfficers = await UserRepository.find({ role: 'Procurement Officer', isActive: true });
    const officerIds = procurementOfficers.map(o => o._id);
    if (officerIds.length > 0) {
      await NotificationService.notifyMultiple(
        officerIds,
        'Invoice Submitted',
        `Vendor "${vendor.name}" has submitted Invoice ${invoiceNumber} for PO ${po.poNumber}`,
        'Invoice'
      );
    }

    return invoice;
  }

  async getInvoices(filter = {}) {
    return InvoiceRepository.find(filter, 'purchaseOrder vendor', { createdAt: -1 });
  }

  async getInvoiceById(id) {
    const invoice = await InvoiceRepository.findById(id, 'purchaseOrder vendor');
    if (!invoice) {
      throw new Error('Invoice not found');
    }
    return invoice;
  }

  async updateInvoiceStatus(id, status, userId) {
    const invoice = await InvoiceRepository.update(id, { status });
    if (!invoice) {
      throw new Error('Invoice not found');
    }
    await LogService.log(userId, 'INVOICE_STATUS_UPDATED', `Invoice ${invoice.invoiceNumber} status set to ${status}`);
    return invoice;
  }

  async emailInvoice(id, userId) {
    const invoice = await this.getInvoiceById(id);
    const vendor = await VendorRepository.findById(invoice.vendor);
    
    // Find recipient (e.g. Procurement officer or system admin)
    const officers = await UserRepository.find({ role: 'Procurement Officer', isActive: true });
    if (officers.length === 0) {
      throw new Error('No active procurement officers found to email the invoice to');
    }

    const pdfPath = path.join(__dirname, '..', '..', 'public', invoice.pdfUrl);

    // Email to the first procurement officer
    const officer = officers[0];
    const emailResult = await EmailService.sendMail({
      to: officer.email,
      subject: `VendorBridge - Invoice Submission: ${invoice.invoiceNumber}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
          <h2 style="color: #6B46C1;">New Invoice Received</h2>
          <p>Hello ${officer.name},</p>
          <p>Vendor <strong>${vendor.name}</strong> has submitted invoice <strong>${invoice.invoiceNumber}</strong> amounting to <strong>INR ${invoice.grandTotal.toLocaleString()}</strong>.</p>
          <p>Please find the attached PDF containing the itemized tax breakdown.</p>
          <hr style="border: 0; border-top: 1px solid #eeeeee;" />
          <p style="font-size: 12px; color: #888888;">VendorBridge ERP Automated Invoicing Division</p>
        </div>
      `,
      attachments: [
        {
          filename: `Invoice_${invoice.invoiceNumber}.pdf`,
          path: pdfPath
        }
      ]
    });

    await LogService.log(userId, 'INVOICE_EMAILED', `Emailed Invoice ${invoice.invoiceNumber} to ${officer.email}`);
    return { success: true, message: `Invoice sent to ${officer.email}` };
  }
}

module.exports = new InvoiceService();
