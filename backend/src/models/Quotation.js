const mongoose = require('mongoose');

const quotationHistorySchema = new mongoose.Schema({
  price: { type: Number, required: true },
  deliveryTime: { type: Number, required: true }, // in days
  notes: { type: String },
  updatedAt: { type: Date, default: Date.now }
});

const quotationSchema = new mongoose.Schema({
  rfq: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'RFQ',
    required: true
  },
  vendor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Vendor',
    required: true
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  deliveryTime: {
    type: Number, // in days
    required: true,
    min: 1
  },
  notes: {
    type: String,
    trim: true
  },
  attachments: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Attachment'
  }],
  history: [quotationHistorySchema]
}, { timestamps: true });

// Indexing for rapid queries
quotationSchema.index({ rfq: 1, vendor: 1 }, { unique: true });

module.exports = mongoose.model('Quotation', quotationSchema);
