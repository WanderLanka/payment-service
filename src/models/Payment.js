const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true
  },
  paymentId: {
    type: String,
    required: true,
    unique: true
  },
  amount: {
    type: Number,
    required: true,
    min: 0
  },
  currency: {
    type: String,
    required: true,
    default: 'LKR',
    enum: ['LKR', 'USD', 'EUR']
  },
  paymentMethod: {
    type: String,
    required: true,
    enum: ['credit_card', 'debit_card', 'bank_transfer', 'digital_wallet', 'cash', 'stripe', 'stripe_checkout']
  },
  status: {
    type: String,
    required: true,
    enum: ['pending', 'completed', 'failed', 'cancelled', 'refunded'],
    default: 'pending'
  },
  // High-level service type of the transaction (single-item or package)
  serviceType: {
    type: String,
    required: true,
    enum: ['accommodation', 'transport', 'tour_guide', 'package']
  },
  serviceId: {
    type: String,
    required: true
  },
  // Provider details per service
  providers: {
    accommodation: {
      providerId: { type: String },
      providerName: { type: String }
    },
    transport: {
      providerId: { type: String },
      providerName: { type: String }
    },
    guide: {
      providerId: { type: String },
      providerName: { type: String }
    }
  },
  // Amount breakdown per service
  amounts: {
    accommodation: { type: Number, default: 0 },
    transport: { type: Number, default: 0 },
    guide: { type: Number, default: 0 },
    total: { type: Number, default: 0 }
  },
  description: {
    type: String,
    required: true
  },
  customerInfo: {
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true }
  },
  paymentDetails: {
    transactionId: { type: String },
    gatewayResponse: { type: mongoose.Schema.Types.Mixed },
    gatewayName: { type: String },
    processedAt: { type: Date }
  },
  refundInfo: {
    refundAmount: { type: Number },
    refundReason: { type: String },
    refundedAt: { type: Date },
    refundId: { type: String }
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  }
}, {
  timestamps: true,
  collection: 'payments'
});

const Payment = mongoose.model('Payment', paymentSchema);

module.exports = Payment;
