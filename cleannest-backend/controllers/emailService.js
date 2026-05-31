const nodemailer = require('nodemailer');

// Create transporter using Gmail App Password
const createTransporter = () => {
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.GMAIL_USER,
      pass: process.env.GMAIL_APP_PASSWORD,
    },
  });
};

// Send booking confirmation email to customer
const sendBookingConfirmation = async (booking, userEmail, userName) => {
  try {
    const transporter = createTransporter();

    const methodLabels = { cash: '💵 Cash on Arrival', upi: '📱 UPI', card: '💳 Card', razorpay: '💳 Online (Razorpay)' };

    const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    body { font-family: 'Segoe UI', Arial, sans-serif; background: #f4f6f8; margin: 0; padding: 20px; }
    .container { max-width: 560px; margin: 0 auto; background: #fff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 24px rgba(0,0,0,0.08); }
    .header { background: linear-gradient(135deg, #2563eb, #0ea5e9); padding: 32px 32px 24px; text-align: center; }
    .header h1 { color: #fff; margin: 0; font-size: 24px; font-weight: 800; }
    .header p { color: rgba(255,255,255,0.9); margin: 8px 0 0; font-size: 14px; }
    .check { font-size: 48px; margin-bottom: 12px; display: block; }
    .body { padding: 32px; }
    .greeting { font-size: 16px; color: #374151; margin-bottom: 20px; }
    .card { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 20px; margin-bottom: 20px; }
    .card h3 { margin: 0 0 16px; font-size: 14px; text-transform: uppercase; letter-spacing: 0.05em; color: #64748b; }
    .row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #e2e8f0; font-size: 14px; }
    .row:last-child { border-bottom: none; }
    .row .label { color: #64748b; }
    .row .value { font-weight: 600; color: #0f172a; text-align: right; max-width: 60%; }
    .total-row { background: #eff6ff; border-radius: 8px; padding: 12px 16px; display: flex; justify-content: space-between; align-items: center; margin-top: 16px; }
    .total-label { font-weight: 700; color: #1e40af; }
    .total-value { font-size: 20px; font-weight: 800; color: #2563eb; }
    .footer { background: #f8fafc; padding: 20px 32px; text-align: center; border-top: 1px solid #e2e8f0; }
    .footer p { font-size: 12px; color: #94a3b8; margin: 4px 0; }
    .footer a { color: #2563eb; text-decoration: none; }
    .tip { background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 14px; margin-top: 16px; font-size: 13px; color: #166534; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <span class="check">✅</span>
      <h1>Booking Confirmed!</h1>
      <p>CleanNest — Professional Home Cleaning</p>
    </div>
    <div class="body">
      <p class="greeting">Hi <strong>${userName}</strong>, your booking is confirmed! Here are the details:</p>

      <div class="card">
        <h3>📋 Booking Details</h3>
        <div class="row"><span class="label">Service</span><span class="value">${booking.icon} ${booking.service}</span></div>
        <div class="row"><span class="label">Date</span><span class="value">📅 ${booking.date}</span></div>
        <div class="row"><span class="label">Time</span><span class="value">⏰ ${booking.time}</span></div>
        <div class="row"><span class="label">Address</span><span class="value">📍 ${booking.address}</span></div>
        <div class="row"><span class="label">Phone</span><span class="value">📞 ${booking.phone}</span></div>
        <div class="row"><span class="label">Payment</span><span class="value">${methodLabels[booking.paymentMethod] || booking.paymentMethod}</span></div>
      </div>

      <div class="total-row">
        <span class="total-label">Total Amount</span>
        <span class="total-value">₹${booking.price.toLocaleString('en-IN')}</span>
      </div>

      <div class="tip">
        💡 <strong>What's next?</strong> Our team will arrive at your address on the scheduled date. Keep your phone handy — the cleaner will call you 30 minutes before arrival.
      </div>
    </div>
    <div class="footer">
      <p>Questions? Email us at <a href="mailto:support@cleannest.in">support@cleannest.in</a> or call <a href="tel:+919876543210">+91 98765 43210</a></p>
      <p style="margin-top:8px;">© 2024 CleanNest. All rights reserved.</p>
    </div>
  </div>
</body>
</html>
    `;

    await transporter.sendMail({
      from: `"CleanNest 🏠" <${process.env.GMAIL_USER}>`,
      to: userEmail,
      subject: `✅ Booking Confirmed — ${booking.service} on ${booking.date}`,
      html,
    });

    console.log(`✅ Confirmation email sent to ${userEmail}`);
    return true;
  } catch (err) {
    console.error('❌ Email send failed:', err.message);
    return false; // Don't crash the app if email fails
  }
};

module.exports = { sendBookingConfirmation };
