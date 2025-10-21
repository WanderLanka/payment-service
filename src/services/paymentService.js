const Payment = require('../models/Payment');

class PaymentService {
  // Get all payments for a user
  async getUserPayments(userId) {
    try {
      console.log('PaymentService: Fetching payments for user ID:', userId);
      console.log('PaymentService: Query will search for userId:', userId);
      
      // Query to find all payments where userId matches
      const query = { userId: userId };
      console.log('PaymentService: MongoDB query:', JSON.stringify(query, null, 2));
      
      const payments = await Payment.find(query).sort({ createdAt: -1 });
      
      console.log(`PaymentService: Found ${payments.length} payments for user ${userId}`);
      
      // Log each payment found for debugging
      payments.forEach((payment, index) => {
        console.log(`PaymentService: Payment ${index + 1}:`, {
          _id: payment._id,
          userId: payment.userId,
          paymentId: payment.paymentId,
          amount: payment.amount,
          serviceType: payment.serviceType,
          status: payment.status,
          createdAt: payment.createdAt
        });
      });
      
      return {
        success: true,
        data: payments,
        count: payments.length,
        userId: userId
      };
    } catch (error) {
      console.error('PaymentService: Error fetching user payments:', error);
      throw new Error('Failed to fetch user payments');
    }
  }

  // Get payments for accommodation providers
  async getAccommodationPayments(providerId) {
    try {
      console.log('PaymentService: Fetching accommodation payments for provider:', providerId);
      
      const query = {
        [`providers.accommodation.providerId`]: providerId
      };
      
      const payments = await Payment.find(query).sort({ createdAt: -1 });
      
      console.log(`PaymentService: Found ${payments.length} accommodation payments for provider ${providerId}`);
      return {
        success: true,
        data: payments,
        count: payments.length,
        serviceType: 'accommodation'
      };
    } catch (error) {
      console.error('PaymentService: Error fetching accommodation payments:', error);
      throw new Error('Failed to fetch accommodation payments');
    }
  }

  // Get payments for transportation providers
  async getTransportPayments(providerId) {
    try {
      console.log('PaymentService: Fetching transport payments for provider:', providerId);
      
      const query = {
        [`providers.transport.providerId`]: providerId
      };
      
      const payments = await Payment.find(query).sort({ createdAt: -1 });
      
      console.log(`PaymentService: Found ${payments.length} transport payments for provider ${providerId}`);
      return {
        success: true,
        data: payments,
        count: payments.length,
        serviceType: 'transport'
      };
    } catch (error) {
      console.error('PaymentService: Error fetching transport payments:', error);
      throw new Error('Failed to fetch transport payments');
    }
  }

  // Get payments for any provider by service type
  async getProviderPayments(providerId, serviceType) {
    try {
      console.log(`PaymentService: Fetching ${serviceType} payments for provider:`, providerId);
      
      const query = {
        [`providers.${serviceType}.providerId`]: providerId
      };
      
      const payments = await Payment.find(query).sort({ createdAt: -1 });
      
      console.log(`PaymentService: Found ${payments.length} ${serviceType} payments for provider ${providerId}`);
      return {
        success: true,
        data: payments,
        count: payments.length,
        serviceType: serviceType
      };
    } catch (error) {
      console.error(`PaymentService: Error fetching ${serviceType} payments:`, error);
      throw new Error(`Failed to fetch ${serviceType} payments`);
    }
  }

  // Get payment by ID
  async getPaymentById(paymentId) {
    try {
      console.log('PaymentService: Fetching payment by ID:', paymentId);
      
      const payment = await Payment.findById(paymentId);
      
      if (!payment) {
        return {
          success: false,
          message: 'Payment not found',
          data: null
        };
      }
      
      console.log('PaymentService: Payment found:', payment._id);
      return {
        success: true,
        data: payment
      };
    } catch (error) {
      console.error('PaymentService: Error fetching payment by ID:', error);
      throw new Error('Failed to fetch payment');
    }
  }

  // Create new payment
  async createPayment(paymentData) {
    try {
      console.log('PaymentService: Creating new payment:', paymentData);
      
      const payment = new Payment(paymentData);
      const savedPayment = await payment.save();
      
      console.log('PaymentService: Payment created successfully:', savedPayment._id);
      return {
        success: true,
        data: savedPayment,
        message: 'Payment created successfully'
      };
    } catch (error) {
      console.error('PaymentService: Error creating payment:', error);
      throw new Error('Failed to create payment');
    }
  }

  // Update payment
  async updatePayment(paymentId, updateData) {
    try {
      console.log('PaymentService: Updating payment:', paymentId);
      
      const payment = await Payment.findByIdAndUpdate(
        paymentId, 
        updateData, 
        { new: true, runValidators: true }
      );
      
      if (!payment) {
        return {
          success: false,
          message: 'Payment not found',
          data: null
        };
      }
      
      console.log('PaymentService: Payment updated successfully:', payment._id);
      return {
        success: true,
        data: payment,
        message: 'Payment updated successfully'
      };
    } catch (error) {
      console.error('PaymentService: Error updating payment:', error);
      throw new Error('Failed to update payment');
    }
  }

  // Delete payment
  async deletePayment(paymentId) {
    try {
      console.log('PaymentService: Deleting payment:', paymentId);
      
      const payment = await Payment.findByIdAndDelete(paymentId);
      
      if (!payment) {
        return {
          success: false,
          message: 'Payment not found',
          data: null
        };
      }
      
      console.log('PaymentService: Payment deleted successfully:', paymentId);
      return {
        success: true,
        data: payment,
        message: 'Payment deleted successfully'
      };
    } catch (error) {
      console.error('PaymentService: Error deleting payment:', error);
      throw new Error('Failed to delete payment');
    }
  }

  // Get payment statistics
  async getPaymentStats(userId, serviceType = null) {
    try {
      console.log('PaymentService: Fetching payment stats for user:', userId, 'serviceType:', serviceType);
      
      let query = { userId };
      if (serviceType) {
        query[`providers.${serviceType}.providerId`] = userId;
      }
      
      const stats = await Payment.aggregate([
        { $match: query },
        {
          $group: {
            _id: null,
            totalPayments: { $sum: 1 },
            totalAmount: { $sum: '$amount' },
            averageAmount: { $avg: '$amount' },
            completedPayments: {
              $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] }
            },
            pendingPayments: {
              $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] }
            }
          }
        }
      ]);
      
      const result = stats[0] || {
        totalPayments: 0,
        totalAmount: 0,
        averageAmount: 0,
        completedPayments: 0,
        pendingPayments: 0
      };
      
      console.log('PaymentService: Payment stats calculated:', result);
      return {
        success: true,
        data: result
      };
    } catch (error) {
      console.error('PaymentService: Error fetching payment stats:', error);
      throw new Error('Failed to fetch payment statistics');
    }
  }
}

module.exports = new PaymentService();
