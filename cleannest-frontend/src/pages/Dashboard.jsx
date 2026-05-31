import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

const methodLabels = { cash: '💵 Cash on Arrival', upi: '📱 UPI', card: '💳 Card', razorpay: '💳 Online' };
const statusColors = {
  Confirmed: { bg: '#dcfce7', color: '#16a34a' },
  Pending:   { bg: '#fef9c3', color: '#ca8a04' },
  Cancelled: { bg: '#fee2e2', color: '#dc2626' },
  Completed: { bg: '#dbeafe', color: '#2563eb' },
};

export default function Dashboard() {
  const { bookings, loadingBookings, cancelBooking, user } = useApp();
  const navigate = useNavigate();

  const handleCancel = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    try {
      await cancelBooking(id);
    } catch (e) {
      alert(e.message);
    }
  };

  return (
    <div className="page dashboard-page">
      <div className="page-header">
        <h1>My Dashboard</h1>
        <p>Welcome back, <strong>{user?.name}</strong>! Here are your bookings.</p>
      </div>

      {loadingBookings ? (
        <div className="empty-state"><p>Loading bookings...</p></div>
      ) : bookings.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📋</div>
          <h2>No Bookings Yet</h2>
          <p>You haven't made any bookings. Start your first one!</p>
          <button className="btn-primary" onClick={() => navigate('/services')}>Book a Service</button>
        </div>
      ) : (
        <div className="bookings-list">
          <div className="bookings-count">{bookings.length} booking{bookings.length !== 1 ? 's' : ''}</div>
          {bookings.map((b) => {
            const sc = statusColors[b.status] || statusColors.Confirmed;
            return (
              <div className="booking-card" key={b._id}>
                <div className="bcard-left">
                  <div className="bcard-icon">{b.icon}</div>
                  <div className="bcard-info">
                    <div className="bcard-name">{b.service}</div>
                    <div className="bcard-date">📅 {b.date} at {b.time}</div>
                    <div className="bcard-addr">📍 {b.address}</div>
                    <div className="bcard-method">{methodLabels[b.paymentMethod] || b.paymentMethod}</div>
                  </div>
                </div>
                <div className="bcard-right">
                  <div className="bcard-status" style={{ background: sc.bg, color: sc.color }}>
                    {b.status}
                  </div>
                  <div className="bcard-price">₹{b.price?.toLocaleString()}</div>
                  {b.status === 'Confirmed' && (
                    <button className="btn-cancel-booking" onClick={() => handleCancel(b._id)}>Cancel</button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div style={{ marginTop: '2rem', textAlign: 'center' }}>
        <button className="btn-primary" onClick={() => navigate('/services')}>+ Book Another Service</button>
      </div>
    </div>
  );
}
