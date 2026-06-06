const mongoose = require('mongoose');

const productItemSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  quantity: { type: Number, required: true, min: 1 }
});

const rfqSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  productItems: {
    type: [productItemSchema],
    required: true,
    validate: [v => v.length > 0, 'At least one product item is required']
  },
  deadline: {
    type: Date,
    required: true
  },
  assignedVendors: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Vendor'
  }],
  attachments: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Attachment'
  }],
  status: {
    type: String,
    enum: ['Draft', 'Open', 'Closed'],
    default: 'Draft'
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, { timestamps: true });

module.exports = mongoose.model('RFQ', rfqSchema);
