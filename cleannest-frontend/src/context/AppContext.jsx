import React, { createContext, useContext, useState, useEffect } from 'react';

const AppContext = createContext();

const API = 'http://localhost:5000/api';
const SESSION_KEY = 'cleannest_session';
const TOKEN_KEY = 'cleannest_token';

//  API Helper 
async function apiFetch(path, options = {}) {
  const token = localStorage.getItem(TOKEN_KEY);
  const res = await fetch(`${API}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...options,
  });
  const data = await res.json();
  return { ok: res.ok, status: res.status, data };
}

export function AppProvider({ children }) {
  const [selectedService, setSelectedService] = useState(null);
  const [bookingDetails, setBookingDetails]   = useState(null);
  const [bookings, setBookings]               = useState([]);
  const [loadingBookings, setLoadingBookings] = useState(false);
  const [paymentMethod, setPaymentMethod]     = useState('cash'); // ✅ ADDED

  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem(SESSION_KEY)) || null; }
    catch { return null; }
  });
  const isLoggedIn = !!user;

  // fetch this user's bookings from real DB
  const fetchMyBookings = async () => {
    if (!localStorage.getItem(TOKEN_KEY)) return;
    setLoadingBookings(true);
    try {
      const { ok, data } = await apiFetch('/bookings/my');
      if (ok) setBookings(data.bookings || []);
    } catch (e) {
      console.error('fetchMyBookings error:', e);
    } finally {
      setLoadingBookings(false);
    }
  };

  useEffect(() => {
    if (user) fetchMyBookings();
    else setBookings([]);
  }, [user]);

  // Auth
  const login = async (email, password) => {
    try {
      const { ok, data } = await apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      if (!ok) return { success: false, error: data.message || 'Login failed.' };
      localStorage.setItem(TOKEN_KEY, data.token);
      localStorage.setItem(SESSION_KEY, JSON.stringify(data.user));
      setUser(data.user);
      return { success: true };
    } catch {
      return { success: false, error: 'Network error. Is the backend running?' };
    }
  };

  const register = async (name, email, password, confirm) => {
    if (!name.trim()) return { success: false, error: 'Full name is required.' };
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { success: false, error: 'Enter a valid email.' };
    if (password.length < 6) return { success: false, error: 'Password must be at least 6 characters.' };
    if (password !== confirm) return { success: false, error: 'Passwords do not match.' };

    try {
      const { ok, data } = await apiFetch('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name, email, password, confirm }),
      });
      if (!ok) return { success: false, error: data.message || 'Registration failed.' };
      localStorage.setItem(TOKEN_KEY, data.token);
      localStorage.setItem(SESSION_KEY, JSON.stringify(data.user));
      setUser(data.user);
      return { success: true };
    } catch {
      return { success: false, error: 'Network error. Is the backend running?' };
    }
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(SESSION_KEY);
    setUser(null);
    setSelectedService(null);
    setBookingDetails(null);
    setBookings([]);
    setPaymentMethod('cash'); // ✅ reset on logout
  };

  //  Bookings 
  const addBooking = async (bookingData) => {
    const { ok, data } = await apiFetch('/bookings', {
      method: 'POST',
      body: JSON.stringify(bookingData),
    });
    if (!ok) throw new Error(data.message || 'Could not create booking.');
    await fetchMyBookings();
    return data.booking;
  };

  const cancelBooking = async (id) => {
    const { ok, data } = await apiFetch(`/bookings/${id}/cancel`, { method: 'PATCH' });
    if (!ok) throw new Error(data.message || 'Could not cancel booking.');
    await fetchMyBookings();
  };

  return (
    <AppContext.Provider value={{
      selectedService, setSelectedService,
      bookingDetails, setBookingDetails,
      paymentMethod, setPaymentMethod,   
      user, isLoggedIn,
      bookings, loadingBookings, fetchMyBookings,
      addBooking, cancelBooking,
      login, register, logout,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);