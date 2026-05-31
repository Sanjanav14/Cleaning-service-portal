import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export default function Navbar() {
  const { isLoggedIn, user, logout } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setMenuOpen(false);
  };

  const isActive = (path) => location.pathname === path;
  const close = () => setMenuOpen(false);

  return (
    <nav className="navbar">
      <div className="nav-container">
        <Link to="/" className="nav-logo" onClick={close}>
          <span className="logo-icon">✦</span>
          <span>CleanNest</span>
        </Link>

        <button className="hamburger" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">
          <span></span><span></span><span></span>
        </button>

        <div className={`nav-links ${menuOpen ? 'open' : ''}`}>
          <Link to="/"         className={isActive('/')         ? 'active' : ''} onClick={close}>Home</Link>
          <Link to="/services" className={isActive('/services') ? 'active' : ''} onClick={close}>Services</Link>
          <Link to="/about"    className={isActive('/about')    ? 'active' : ''} onClick={close}>About</Link>
          <Link to="/contact"  className={isActive('/contact')  ? 'active' : ''} onClick={close}>Contact</Link>

          {isLoggedIn && (
            <Link to="/dashboard" className={isActive('/dashboard') ? 'active' : ''} onClick={close}>Dashboard</Link>
          )}

          {isLoggedIn ? (
            <div className="nav-user">
              <span className="user-greeting">Hi, {user?.name?.split(' ')[0]}</span>
              <button className="btn-logout" onClick={handleLogout}>Logout</button>
            </div>
          ) : (
            <Link to="/login" className="btn-nav-login" onClick={close}>Login</Link>
          )}
        </div>
      </div>
    </nav>
  );
}