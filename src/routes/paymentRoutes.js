const { requireInternal } = require('../../security');
const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/auth');
const {
  getPayments,
  getPaymentById,
  createPayment,
  updatePayment,
  deletePayment,
  createPaymentInternal
} = require('../controllers/paymentController');

// Get all payments for authenticated user
router.get('/payments', verifyToken, getPayments);

// Alternative route that might be received from proxy
router.get('/api/payment/payments', verifyToken, getPayments);

// Get specific payment by ID
router.get('/payments/:id', verifyToken, getPaymentById);

// Alias for requests forwarded by API Gateway
router.get('/api/payment/payments/:id', verifyToken, getPaymentById);

// Create new payment
router.post('/payments', verifyToken, requireInternal, createPayment);

// Alternative route for proxy
router.post('/api/payment/payments', verifyToken, requireInternal, createPayment);

// Internal create endpoint for server-to-server (no auth)
router.post('/internal/payments', requireInternal, createPaymentInternal);

// Update payment
router.put('/payments/:id', verifyToken, requireInternal, updatePayment);

// Alternative route for proxy
router.put('/api/payment/payments/:id', verifyToken, requireInternal, updatePayment);

// Delete payment
router.delete('/payments/:id', verifyToken, requireInternal, deletePayment);

// Alternative route for proxy
router.delete('/api/payment/payments/:id', verifyToken, requireInternal, deletePayment);

module.exports = router;
