import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export default function Booking() {
  const { selectedService, setBookingDetails, isLoggedIn } = useApp();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: '', address: '', phone: '', date: '', time: '' });
  const [errors, setErrors] = useState({});

  if (!selectedService) {
    return (
      <div className="page center-page">
        <div className="empty-state">
          <div className="empty-icon">🧹</div>
          <h2>No Service Selected</h2>
          <p>Please choose a service first.</p>
          <button className="btn-primary" onClick={() => navigate('/services')}>Browse Services</button>
        </div>
      </div>
    );
  }

  const today = new Date().toISOString().split('T')[0];

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Full name is required';
    if (!form.address.trim()) e.address = 'Address is required';
    if (!/^\d{10}$/.test(form.phone)) e.phone = 'Enter a valid 10-digit phone number';
    if (!form.date) e.date = 'Date is required';
    else if (form.date < today) e.date = 'Date cannot be in the past';
    if (!form.time) e.time = 'Time is required';
    return e;
  };

  const handleChange = e => {
    setForm(p => ({ ...p, [e.target.name]: e.target.value }));
    setErrors(p => ({ ...p, [e.target.name]: '' }));
  };

  const handleSubmit = e => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setBookingDetails(form);
    navigate(isLoggedIn ? '/payment' : '/login');
  };

  return (
    <div className="page booking-page">
      <div className="page-header">
        <h1>Book Your Cleaning</h1>
        <p>Fill in the details to schedule your service</p>
      </div>

      <div className="booking-layout">
        {/* Service Summary */}
        <div className="booking-summary">
          <div className="summary-card">
            <h3>Selected Service</h3>
            <div className="summary-service">
              <span className="sum-icon">{selectedService.icon}</span>
              <div>
                <div className="sum-name">{selectedService.name}</div>
                <div className="sum-price">₹{selectedService.price.toLocaleString()}</div>
              </div>
            </div>
            <div className="summary-info">
              <div className="info-row"><span>Duration</span><span>{selectedService.duration}</span></div>
              <div className="info-row"><span>Professionals</span><span>2 cleaners</span></div>
            </div>
          </div>
        </div>

        {/* Form */}
        <form className="booking-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Full Name</label>
            <input name="name" value={form.name} onChange={handleChange} placeholder="Enter your full name" />
            {errors.name && <span className="error">{errors.name}</span>}
          </div>
          <div className="form-group">
            <label>Address</label>
            <textarea name="address" value={form.address} onChange={handleChange} placeholder="Enter your full address" rows={3} />
            {errors.address && <span className="error">{errors.address}</span>}
          </div>
          <div className="form-group">
            <label>Phone Number</label>
            <input name="phone" value={form.phone} onChange={handleChange} placeholder="10-digit mobile number" maxLength={10} />
            {errors.phone && <span className="error">{errors.phone}</span>}
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Date</label>
              <input type="date" name="date" value={form.date} min={today} onChange={handleChange} />
              {errors.date && <span className="error">{errors.date}</span>}
            </div>
            <div className="form-group">
              <label>Time</label>
              <select name="time" value={form.time} onChange={handleChange}>
                <option value="">Select time</option>
                {['08:00 AM','09:00 AM','10:00 AM','11:00 AM','12:00 PM','02:00 PM','03:00 PM','04:00 PM','05:00 PM'].map(t => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
              {errors.time && <span className="error">{errors.time}</span>}
            </div>
          </div>
          <button type="submit" className="btn-primary btn-full">
            Continue →
          </button>
          {!isLoggedIn && (
            <p className="login-hint">⚠ You'll be asked to login / register before payment</p>
          )}
        </form>
      </div>
    </div>
  );
}
