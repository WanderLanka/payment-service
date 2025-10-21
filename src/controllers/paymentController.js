const Payment = require('../models/Payment');
const paymentService = require('../services/paymentService');

// Get all payments for the authenticated user
const getPayments = async (req, res) => {
  try {
    // Use req.user.id from JWT token (matches localStorage id field)
    const userId = req.user.id || req.user.username;
    console.log('Controller: User data from token:', req.user);
    console.log('Controller: Using userId:', userId);
    
    const payments = await Payment.find({ userId: req.user.username });
    
    if (result.success) {
      res.status(200).json(result.data);
    } else {
      res.status(404).json({ error: result.message });
    }
  } catch (err) {
    console.error('Error fetching payments:', err);
    res.status(500).json({ error: err.message || 'Internal server error' });
  }
};

// Get payment by ID
const getPaymentById = async (req, res) => {
  try {
    const paymentId = req.params.id;
    const payment = await Payment.findById(paymentId);
    
    if (!payment) {
      return res.status(404).json({ error: 'Payment not found' });
    }
    
    console.log('Found payment:', payment.paymentId);
    res.status(200).json(payment);
  } catch (err) {
    console.error('Error fetching payment:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Create new payment
const createPayment = async (req, res) => {
  try {
    const paymentData = {
      ...req.body,
      userId: req.user.username
    };
    
    console.log('Creating payment for user:', paymentData.userId);
    
    const newPayment = new Payment(paymentData);
    await newPayment.save();
    
    console.log('Payment created successfully:', newPayment);
    res.status(201).json(newPayment);
  } catch (err) {
    console.error('Error creating payment:', err);
    if (err.code === 11000) {
      res.status(400).json({ error: 'Payment ID already exists' });
    } else {
      res.status(500).json({ error: 'Internal server error' });
    }
  }
};

// Internal create (no auth) used by booking-service
const createPaymentInternal = async (req, res) => {
  try {
    const paymentData = {
      ...req.body,
      userId: req.body.userId || 'unknown'
    };
    const newPayment = new Payment(paymentData);
    await newPayment.save();
    res.status(201).json({ success: true, data: newPayment });
  } catch (err) {
    if (err.code === 11000) {
      res.status(400).json({ success: false, error: 'Payment ID already exists' });
    } else {
      res.status(500).json({ success: false, error: 'Internal server error' });
    }
  }
};

// Update payment
const updatePayment = async (req, res) => {
  try {
    const paymentId = req.params.id;
    const updateData = req.body;
    
    const updatedPayment = await Payment.findByIdAndUpdate(paymentId, updateData, { new: true });
    
    if (!updatedPayment) {
      return res.status(404).json({ error: 'Payment not found' });
    }
    
    console.log('Payment updated successfully:', updatedPayment);
    res.status(200).json(updatedPayment);
  } catch (err) {
    console.error('Error updating payment:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Delete payment
const deletePayment = async (req, res) => {
  try {
    const paymentId = req.params.id;
    const deletedPayment = await Payment.findByIdAndDelete(paymentId);
    
    if (!deletedPayment) {
      return res.status(404).json({ error: 'Payment not found' });
    }
    
    console.log('Payment deleted successfully:', deletedPayment.paymentId);
    res.status(200).json({ message: 'Payment deleted successfully', payment: deletedPayment });
  } catch (err) {
    console.error('Error deleting payment:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get payments for providers (accommodation, transport, guide) based on providerId
const getProviderPayments = async (req, res) => {
  try {
    const { serviceType } = req.params;
    const username = req.user.username;
    
    console.log(`Fetching ${serviceType} payments for provider:`, username);
    
    // Build query to find payments where the provider matches the logged-in user
    const query = {
      [`providers.${serviceType}.providerId`]: username
    };
    
    const payments = await Payment.find(query).sort({ createdAt: -1 });
    
    console.log(`Found ${payments.length} ${serviceType} payments for provider ${username}`);
    res.status(200).json(payments);
  } catch (err) {
    console.error('Error fetching provider payments:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get payments for travelers based on userId
const getTravelerPayments = async (req, res) => {
  try {
    // Get userId from query parameter or use default for testing
    const userId = req.query.userId || req.user?.id || req.user?.username || '68f4ad2cc53947b0bfc193c8';
    console.log('Controller: Using userId for traveler payments:', userId);
    
    const result = await paymentService.getUserPayments(userId);
    
    if (result.success) {
      res.status(200).json(result.data);
    } else {
      res.status(404).json({ error: result.message });
    }
  } catch (err) {
    console.error('Error fetching traveler payments:', err);
    res.status(500).json({ error: err.message || 'Internal server error' });
  }
};

// Get payments for accommodation providers
const getAccommodationPayments = async (req, res) => {
  try {
    // Get providerId from query parameter or use default for testing
    const providerId = req.query.providerId || req.user?.username || 'newuser';
    console.log('Controller: Using providerId for accommodation payments:', providerId);
    
    const result = await paymentService.getAccommodationPayments(providerId);
    
    if (result.success) {
      res.status(200).json(result.data);
    } else {
      res.status(404).json({ error: result.message });
    }
  } catch (err) {
    console.error('Error fetching accommodation payments:', err);
    res.status(500).json({ error: err.message || 'Internal server error' });
  }
};

// Get payments for transportation providers
const getTransportPayments = async (req, res) => {
  try {
    // Get providerId from query parameter or use default for testing
    const providerId = req.query.providerId || req.user?.username || 'newuser';
    console.log('Controller: Using providerId for transport payments:', providerId);
    
    const result = await paymentService.getTransportPayments(providerId);
    
    if (result.success) {
      res.status(200).json(result.data);
    } else {
      res.status(404).json({ error: result.message });
    }
  } catch (err) {
    console.error('Error fetching transport payments:', err);
    res.status(500).json({ error: err.message || 'Internal server error' });
  }
};

module.exports = {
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
};
