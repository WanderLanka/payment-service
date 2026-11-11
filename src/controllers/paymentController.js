const ownerFilter = (req) => ({ $or: [{ userId: req.user.userId }, { userId: req.user.username }] });
const Payment = require('../models/Payment');

// Get all payments for the authenticated user
const getPayments = async (req, res) => {
  try {
    console.log('Fetching payments for user:', req.user.username);

    const payments = await Payment.find(ownerFilter(req));

    console.log('Found payments:', payments.length);
    res.status(200).json(payments);
  } catch (err) {
    console.error('Error fetching payments:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get payment by ID
const getPaymentById = async (req, res) => {
  try {
    const paymentId = req.params.id;
    const payment = await Payment.findOne({ _id: paymentId, ...ownerFilter(req) });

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
      userId: req.user.userId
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

module.exports = {
  getPayments,
  getPaymentById,
  createPayment,
  updatePayment,
  deletePayment,
  createPaymentInternal
};
