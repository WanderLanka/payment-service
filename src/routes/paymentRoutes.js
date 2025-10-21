const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/auth');
const {
  getPayments,
  getPaymentById,
  createPayment,
  updatePayment,
  deletePayment,
  createPaymentInternal,
  getProviderPayments,
  getTravelerPayments,
  getAccommodationPayments,
  getTransportPayments
} = require('../controllers/paymentController');

// Add a debug log to check what route is being received
router.use((req, res, next) => {
  console.log(`🔍 Payment Service received request: ${req.method} ${req.originalUrl}`);
  // Log body for debugging on POST/PUT
  if (req.method === 'POST' || req.method === 'PUT') {
    try {
      console.log('🧾 Incoming payload:', JSON.stringify(req.body, null, 2));
    } catch {
      console.log('🧾 Incoming payload (non-serializable)');
    }
  }
  next();
});

// Get all payments for authenticated user
router.get('/payments', verifyToken, getPayments);

// Alternative route that might be received from proxy
router.get('/api/payment/payments', verifyToken, getPayments);

// Get specific payment by ID
router.get('/payments/:id', verifyToken, getPaymentById);

// Alias for requests forwarded by API Gateway
router.get('/api/payment/payments/:id', verifyToken, getPaymentById);

// Create new payment
router.post('/payments', verifyToken, createPayment);

// Alternative route for proxy
router.post('/api/payment/payments', verifyToken, createPayment);

// Internal create endpoint for server-to-server (no auth)
router.post('/internal/payments', createPaymentInternal);

// Update payment
router.put('/payments/:id', verifyToken, updatePayment);

// Alternative route for proxy
router.put('/api/payment/payments/:id', verifyToken, updatePayment);

// Delete payment
router.delete('/payments/:id', verifyToken, deletePayment);

// Alternative route for proxy
router.delete('/api/payment/payments/:id', verifyToken, deletePayment);

router.get('/getUserPayments', getTravelerPayments);

router.get('/getAccommodationPayments', getAccommodationPayments);

router.get('/getTransportPayments', getTransportPayments);

module.exports = router;
