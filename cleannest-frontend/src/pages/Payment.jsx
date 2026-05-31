import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

const paymentOptions = [
  {
    id: 'cash',
    label: 'Cash on Service',
    icon: '💵',
    desc: 'Pay when the cleaning is done'
  },
  {
    id: 'upi',
    label: 'UPI',
    icon: '📱',
    desc: 'Google Pay, PhonePe, Paytm'
  },
  {
    id: 'card',
    label: 'Credit / Debit Card',
    icon: '💳',
    desc: 'Visa, Mastercard, RuPay'
  },
];

export default function Payment() {

  const {
    selectedService,
    bookingDetails,
    paymentMethod,
    setPaymentMethod,
    addBooking,
    user
  } = useApp();

  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  // No booking found
  if (!selectedService || !bookingDetails) {
    return (
      <div className="page center-page">
        <div className="empty-state">
          <div className="empty-icon">⚠️</div>
          <h2>No Booking Found</h2>
          <p>Please start from the services page.</p>
          <button
            className="btn-primary"
            onClick={() => navigate('/services')}
          >
            Browse Services
          </button>
        </div>
      </div>
    );
  }

  // Price Calculation
  const gst = Math.round(selectedService.price * 0.18);
  const total = selectedService.price + gst;

  const handleConfirm = async () => {
    setLoading(true);
    try {

      // Cash on Service — skip Razorpay entirely
      if (paymentMethod === 'cash') {
        await addBooking({
          service: selectedService.name,
          serviceId: selectedService.id,
          icon: selectedService.icon,
          price: total,
          duration: selectedService.duration,
          date: bookingDetails.date,
          time: bookingDetails.time,
          address: bookingDetails.address,
          phone: bookingDetails.phone,       // ✅ FIXED
          paymentMethod: 'cash',
          paymentStatus: 'pending',
          status: 'Confirmed',
        });
        navigate('/success');
        return;
      }

      // UPI / Card — open Razorpay
      const { data } = await axios.post(
        'http://localhost:5000/api/payments/create-order',
        { amount: total },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('cleannest_token')}`
          }
        }
      );

      if (!data.success) {
        throw new Error(data.message || 'Could not create order.');
      }

      const options = {
        key: data.key,
        amount: data.order.amount,
        currency: data.order.currency,
        order_id: data.order.id,

        name: 'CleanNest',
        description: 'Cleaning Service Payment',

        handler: async function (response) {
          try {
            // Step 1: Create booking
            const booking = await addBooking({
              service: selectedService.name,
              serviceId: selectedService.id,
              icon: selectedService.icon,
              price: total,
              duration: selectedService.duration,
              date: bookingDetails.date,
              time: bookingDetails.time,
              address: bookingDetails.address,
              phone: bookingDetails.phone,   // ✅ FIXED
              paymentMethod,
              paymentStatus: 'pending',
              status: 'Confirmed',
              razorpayOrderId: response.razorpay_order_id,
            });

            // Step 2: Verify payment on backend
            await axios.post(
              'http://localhost:5000/api/payments/verify',
              {
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                bookingId: booking?._id,
              },
              {
                headers: {
                  Authorization: `Bearer ${localStorage.getItem('cleannest_token')}`
                }
              }
            );

            navigate('/success');
          } catch (err) {
            console.error('Post-payment error:', err);
            alert('Payment done but booking save failed. Contact support.');
            navigate('/success');
          }
        },

        prefill: {
          name: user?.name || '',
          email: user?.email || '',
          contact: bookingDetails?.phone || user?.phone || '',
        },

        theme: {
          color: '#2563eb',
        },

        modal: {
          ondismiss: function () {
            setLoading(false);
          }
        }
      };

      const razor = new window.Razorpay(options);

      razor.on('payment.failed', function (response) {
        console.error('Razorpay payment failed:', response.error);
        alert('Payment failed: ' + (response.error?.description || 'Please try again.'));
        setLoading(false);
      });

      razor.open();

    } catch (error) {
      console.error('Payment error:', error);
      alert('Payment Failed ❌ — ' + (error.response?.data?.message || error.message));
      setLoading(false);
    }
  };

  return (
    <div className="page payment-page">

      <div className="page-header">
        <h1>Payment</h1>
        <p>Review your order and choose payment method</p>
      </div>

      <div className="payment-layout">

        {/* Order Summary */}
        <div className="order-summary">
          <h3>Order Summary</h3>

          <div className="order-service">
            <span className="ord-icon">{selectedService.icon}</span>
            <div>
              <div className="ord-name">{selectedService.name}</div>
              <div className="ord-meta">{bookingDetails.date} at {bookingDetails.time}</div>
              <div className="ord-addr">📍 {bookingDetails.address}</div>
            </div>
          </div>

          <div className="price-breakdown">
            <div className="price-row">
              <span>Service fee</span>
              <span>₹{selectedService.price.toLocaleString()}</span>
            </div>
            <div className="price-row">
              <span>GST (18%)</span>
              <span>₹{gst}</span>
            </div>
            <div className="price-row total-row">
              <span>Total</span>
              <span>₹{total.toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* Payment Options */}
        <div className="payment-options">
          <h3>Choose Payment Method</h3>

          {paymentOptions.map((opt) => (
            <label
              key={opt.id}
              className={`payment-option ${paymentMethod === opt.id ? 'selected' : ''}`}
            >
              <input
                type="radio"
                name="payment"
                value={opt.id}
                checked={paymentMethod === opt.id}
                onChange={() => setPaymentMethod(opt.id)}
              />
              <div className="opt-icon">{opt.icon}</div>
              <div className="opt-content">
                <div className="opt-label">{opt.label}</div>
                <div className="opt-desc">{opt.desc}</div>
              </div>
              <div className="opt-check">{paymentMethod === opt.id ? '✓' : ''}</div>
            </label>
          ))}

          <button
            className="btn-primary btn-full"
            onClick={handleConfirm}
            disabled={loading}
          >
            {loading ? (
              <span className="loading-dots">
                Processing<span>.</span><span>.</span><span>.</span>
              </span>
            ) : paymentMethod === 'cash' ? (
              `Confirm Booking →`
            ) : (
              `Confirm & Pay ₹${total.toLocaleString()} →`
            )}
          </button>

        </div>
      </div>

    </div>
  );
}