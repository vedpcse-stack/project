const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

class PDFService {
  constructor() {
    this.outputDir = path.join(__dirname, '..', '..', 'public', 'uploads');
    if (!fs.existsSync(this.outputDir)) {
      fs.mkdirSync(this.outputDir, { recursive: true });
    }
  }

  async generatePOPDF(po, rfq, vendor) {
    return new Promise((resolve, reject) => {
      try {
        const fileName = `PO_${po.poNumber}.pdf`;
        const filePath = path.join(this.outputDir, fileName);
        const doc = new PDFDocument({ margin: 50 });

        const writeStream = fs.createWriteStream(filePath);
        doc.pipe(writeStream);

        // Header Style (Purple Accent)
        doc.fillColor('#6B46C1')
           .fontSize(20)
           .text('VENDORBRIDGE ERP', 50, 45, { align: 'left' });
        
        doc.fillColor('#1A1A1A')
           .fontSize(10)
           .text('Corporate Procurement Division', 50, 68)
           .text('Email: procurement@vendorbridge.com | Web: vendorbridge.com', 50, 80);

        doc.fillColor('#6B46C1')
           .fontSize(12)
           .text('PURCHASE ORDER', 400, 45, { align: 'right' });

        doc.fillColor('#1A1A1A')
           .fontSize(9)
           .text(`PO Number: ${po.poNumber}`, 400, 62, { align: 'right' })
           .text(`Date: ${new Date(po.createdAt).toLocaleDateString()}`, 400, 74, { align: 'right' })
           .text(`Status: ${po.status}`, 400, 86, { align: 'right' });

        doc.moveDown(2);
        doc.strokeColor('#E2E8F0').lineWidth(1).moveTo(50, 110).lineTo(550, 110).stroke();

        // Vendor Details & Shipping Details Side-by-Side
        doc.fontSize(10).fillColor('#6B46C1').text('VENDOR DETAILS', 50, 130);
        doc.fillColor('#1A1A1A')
           .text(`Name: ${vendor.name}`, 50, 145)
           .text(`GSTIN: ${vendor.gstNumber}`, 50, 157)
           .text(`Email: ${vendor.email}`, 50, 169)
           .text(`Phone: ${vendor.phone}`, 50, 181);

        doc.fillColor('#6B46C1').text('SHIPPING DETAILS', 300, 130);
        doc.fillColor('#1A1A1A')
           .text('VendorBridge Headquarters', 300, 145)
           .text('100 Innovation Way, Suite A', 300, 157)
           .text('Bangalore, KA, 560001', 300, 169)
           .text('India', 300, 181);

        doc.strokeColor('#E2E8F0').lineWidth(1).moveTo(50, 205).lineTo(550, 205).stroke();

        // RFQ Details
        doc.fontSize(10).fillColor('#6B46C1').text(`RFQ Reference: ${rfq.title}`, 50, 220);
        doc.fillColor('#1A1A1A').fontSize(9).text(`Description: ${rfq.description || 'N/A'}`, 50, 235);

        // Product Items Table
        let tableTop = 270;
        doc.fontSize(10).fillColor('#6B46C1');
        doc.text('Product / Item Name', 50, tableTop);
        doc.text('Quantity', 350, tableTop, { width: 80, align: 'right' });
        doc.text('Total Cost', 470, tableTop, { width: 80, align: 'right' });

        doc.strokeColor('#6B46C1').lineWidth(1.5).moveTo(50, tableTop + 15).lineTo(550, tableTop + 15).stroke();

        let rowTop = tableTop + 25;
        doc.fillColor('#1A1A1A').fontSize(9);
        
        // Output RFQ Items
        rfq.productItems.forEach((item) => {
          doc.text(item.name, 50, rowTop);
          doc.text(item.quantity.toString(), 350, rowTop, { width: 80, align: 'right' });
          doc.text('--', 470, rowTop, { width: 80, align: 'right' }); // Item pricing resolved on invoice/final quote
          rowTop += 20;
        });

        doc.strokeColor('#E2E8F0').lineWidth(1).moveTo(50, rowTop).lineTo(550, rowTop).stroke();

        rowTop += 15;
        doc.fontSize(11).fillColor('#6B46C1').text('Grand Total:', 350, rowTop);
        doc.fillColor('#1A1A1A').text(`INR ${po.grandTotal.toLocaleString()}`, 470, rowTop, { width: 80, align: 'right' });

        // Signatures
        doc.fontSize(8).fillColor('#718096').text('Authorized Signature', 50, 600);
        doc.strokeColor('#718096').lineWidth(0.5).moveTo(50, 595).lineTo(180, 595).stroke();

        doc.text('Vendor Acceptance Signature', 400, 600);
        doc.strokeColor('#718096').lineWidth(0.5).moveTo(400, 595).lineTo(530, 595).stroke();

        doc.end();

        writeStream.on('finish', () => {
          resolve(`/uploads/${fileName}`);
        });

        writeStream.on('error', (err) => {
          reject(err);
        });
      } catch (err) {
        reject(err);
      }
    });
  }

  async generateInvoicePDF(invoice, po, vendor) {
    return new Promise((resolve, reject) => {
      try {
        const fileName = `INV_${invoice.invoiceNumber}.pdf`;
        const filePath = path.join(this.outputDir, fileName);
        const doc = new PDFDocument({ margin: 50 });

        const writeStream = fs.createWriteStream(filePath);
        doc.pipe(writeStream);

        // Header (Purple accent)
        doc.fillColor('#6B46C1')
           .fontSize(20)
           .text(vendor.name.toUpperCase(), 50, 45, { align: 'left' });
        
        doc.fillColor('#1A1A1A')
           .fontSize(9)
           .text(`GSTIN: ${vendor.gstNumber}`, 50, 68)
           .text(`Email: ${vendor.email} | Phone: ${vendor.phone}`, 50, 80)
           .text(`Address: ${vendor.address}`, 50, 92);

        doc.fillColor('#6B46C1')
           .fontSize(14)
           .text('TAX INVOICE', 400, 45, { align: 'right' });

        doc.fillColor('#1A1A1A')
           .fontSize(9)
           .text(`Invoice No: ${invoice.invoiceNumber}`, 400, 62, { align: 'right' })
           .text(`Date: ${new Date(invoice.createdAt).toLocaleDateString()}`, 400, 74, { align: 'right' })
           .text(`PO Ref: ${po.poNumber}`, 400, 86, { align: 'right' })
           .text(`Status: ${invoice.status}`, 400, 98, { align: 'right' });

        doc.moveDown(2);
        doc.strokeColor('#E2E8F0').lineWidth(1).moveTo(50, 118).lineTo(550, 118).stroke();

        // Bill To Details
        doc.fontSize(10).fillColor('#6B46C1').text('BILL TO', 50, 135);
        doc.fillColor('#1A1A1A')
           .text('VendorBridge ERP Corp.', 50, 150)
           .text('Procurement Division HQ', 50, 162)
           .text('100 Innovation Way, Suite A', 50, 174)
           .text('Bangalore, KA, 560001', 50, 186);

        doc.strokeColor('#E2E8F0').lineWidth(1).moveTo(50, 210).lineTo(550, 210).stroke();

        // Items Table
        let tableTop = 230;
        doc.fontSize(10).fillColor('#6B46C1');
        doc.text('Item Description', 50, tableTop);
        doc.text('Qty', 280, tableTop, { width: 40, align: 'right' });
        doc.text('Unit Price', 340, tableTop, { width: 70, align: 'right' });
        doc.text('Total', 450, tableTop, { width: 100, align: 'right' });

        doc.strokeColor('#6B46C1').lineWidth(1.5).moveTo(50, tableTop + 15).lineTo(550, tableTop + 15).stroke();

        let rowTop = tableTop + 25;
        doc.fillColor('#1A1A1A').fontSize(9);

        let subtotal = 0;
        invoice.products.forEach((product) => {
          doc.text(product.name, 50, rowTop);
          doc.text(product.quantity.toString(), 280, rowTop, { width: 40, align: 'right' });
          doc.text(`INR ${product.price.toLocaleString()}`, 340, rowTop, { width: 70, align: 'right' });
          doc.text(`INR ${product.total.toLocaleString()}`, 450, rowTop, { width: 100, align: 'right' });
          subtotal += product.total;
          rowTop += 20;
        });

        doc.strokeColor('#E2E8F0').lineWidth(1).moveTo(50, rowTop).lineTo(550, rowTop).stroke();

        rowTop += 15;
        doc.fontSize(9).fillColor('#4A5568');
        doc.text('Subtotal:', 340, rowTop, { width: 70, align: 'right' });
        doc.fillColor('#1A1A1A').text(`INR ${subtotal.toLocaleString()}`, 450, rowTop, { width: 100, align: 'right' });

        rowTop += 18;
        doc.fillColor('#4A5568').text(`Tax (18% GST):`, 340, rowTop, { width: 70, align: 'right' });
        doc.fillColor('#1A1A1A').text(`INR ${invoice.tax.toLocaleString()}`, 450, rowTop, { width: 100, align: 'right' });

        rowTop += 22;
        doc.fontSize(11).fillColor('#6B46C1').text('Grand Total:', 340, rowTop, { width: 70, align: 'right' });
        doc.fillColor('#1A1A1A').text(`INR ${invoice.grandTotal.toLocaleString()}`, 450, rowTop, { width: 100, align: 'right' });

        // Footer terms
        doc.fontSize(8).fillColor('#718096').text('Terms & Conditions: Payment is due within 30 days of receiving this invoice. Please mention the Invoice Number on your bank transfer ref.', 50, 620);
        
        doc.fontSize(10).fillColor('#1A1A1A').text('Thank you for your business!', 50, 640, { align: 'center' });

        doc.end();

        writeStream.on('finish', () => {
          resolve(`/uploads/${fileName}`);
        });

        writeStream.on('error', (err) => {
          reject(err);
        });
      } catch (err) {
        reject(err);
      }
    });
  }
}

module.exports = new PDFService();
