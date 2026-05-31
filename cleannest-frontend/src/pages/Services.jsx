import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

const services = [
  { id: 1, name: 'Full Home Cleaning', price: 999, icon: '🏠', desc: 'Complete top-to-bottom cleaning of your entire home.', duration: '3-4 hrs', popular: true },
  { id: 2, name: 'Bathroom Deep Cleaning', price: 799, icon: '🚿', desc: 'Thorough scrubbing, sanitization, and disinfection.', duration: '1-2 hrs', popular: false },
  { id: 3, name: 'Kitchen Cleaning', price: 899, icon: '🍳', desc: 'Degreasing, scrubbing and deep cleaning of kitchen.', duration: '2-3 hrs', popular: false },
  { id: 4, name: 'Sofa Cleaning', price: 699, icon: '🛋️', desc: 'Steam cleaning and stain removal for all sofa types.', duration: '1-2 hrs', popular: false },
  { id: 5, name: 'Window Cleaning', price: 399, icon: '🪟', desc: 'Streak-free window cleaning inside and outside.', duration: '1 hr', popular: false },
  { id: 6, name: 'Full Home Deep Cleaning', price: 1999, icon: '✨', desc: 'Intensive deep cleaning including hard-to-reach areas.', duration: '6-8 hrs', popular: true },
  { id: 7, name: 'Mattress Cleaning', price: 599, icon: '🛏️', desc: 'UV treatment and sanitization for hygienic sleep.', duration: '1-2 hrs', popular: false },
];

export default function Services() {
  const { setSelectedService } = useApp();
  const navigate = useNavigate();

  const handleBook = (service) => {
    setSelectedService(service);
    navigate('/booking');
  };

  return (
    <div className="page services-page">
      <div className="page-header">
        <h1>Our Services</h1>
        <p>Professional cleaning solutions tailored to your needs</p>
      </div>
      <div className="services-grid">
        {services.map(service => (
          <div className={`service-card ${service.popular ? 'popular' : ''}`} key={service.id}>
            {service.popular && <div className="popular-badge">⭐ Popular</div>}
            <div className="service-icon">{service.icon}</div>
            <h3>{service.name}</h3>
            <p>{service.desc}</p>
            <div className="service-meta">
              <span className="service-duration">⏱ {service.duration}</span>
            </div>
            <div className="service-footer">
              <span className="service-price">₹{service.price.toLocaleString()}</span>
              <button className="btn-primary" onClick={() => handleBook(service)}>
                Book Now
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
