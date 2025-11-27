import React, { useState, useEffect } from 'react';
import Payment from './Payment';
import './WaterSpaBooking.css';
import { FaMoneyBillWave, FaGoogle, FaCcPaypal, FaCreditCard } from 'react-icons/fa';

function WaterSpaBooking({ service, onBack }) {
  const [formData, setFormData] = useState({
    guestName: '',
    guestEmail: '',
    username: '',  // ← ADDED
    bookingDate: '',
    numberOfGuests: 1,
    serviceId: service?.id || '',
    paymentMethod: 'Pay on Arrival',
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [showPayment, setShowPayment] = useState(false);
  const [bookingData, setBookingData] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [imageSrc, setImageSrc] = useState('');
  const [showPaymentDropdown, setShowPaymentDropdown] = useState(false);

  const UPLOADS_URL = 'http://localhost:3001/uploads';
  const defaultImage = `${UPLOADS_URL}/default-spa.jpg`;

  const paymentOptions = [
    { value: 'Pay on Arrival', label: 'Pay on Arrival', icon: <FaMoneyBillWave /> },
    { value: 'GCash', label: 'GCash', icon: <FaGoogle /> },
    { value: 'PayPal', label: 'PayPal', icon: <FaCcPaypal /> },
    { value: 'Credit Card', label: 'Credit Card', icon: <FaCreditCard /> },
  ];

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem('user'));
    if (storedUser) {
      setFormData(prev => ({
        ...prev,
        guestName: storedUser.username || storedUser.name || '',
        username: storedUser.username || '',  // ← ADDED
        guestEmail: '',
        serviceId: service?.id || '',
      }));
      setIsLoggedIn(true);
    } else {
      setFormData(prev => ({
        ...prev,
        guestName: '',
        guestEmail: '',
        username: '',  // ← ADDED
        serviceId: service?.id || '',
      }));
      setIsLoggedIn(false);
    }

    const imageUrl = service?.image_url
      ? service.image_url.startsWith('http')
        ? service.image_url
        : `${UPLOADS_URL}/${service.image_url}`
      : defaultImage;

    setImageSrc(imageUrl);
  }, [service, defaultImage]);

  const handleImageError = () => setImageSrc(defaultImage);

  const handleChange = (e) => {
    if (isLoggedIn && e.target.name === 'guestName') return;
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const togglePaymentDropdown = () => {
    setShowPaymentDropdown(!showPaymentDropdown);
  };

  const handlePaymentSelect = (value) => {
    setFormData(prev => ({ ...prev, paymentMethod: value }));
    setShowPaymentDropdown(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setLoading(true);

    const { guestName, guestEmail, bookingDate } = formData;
    if (!guestName || !guestEmail || !bookingDate) {
      setMessage('Please fill out all required fields.');
      setLoading(false);
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(guestEmail)) {
      setMessage('Please enter a valid email address.');
      setLoading(false);
      return;
    }

    const selectedDate = new Date(bookingDate);
    if (selectedDate < new Date()) {
      setMessage('Booking date must be in the future.');
      setLoading(false);
      return;
    }

    try {
      // Include username in the request ← UPDATED
      const response = await fetch(`${UPLOADS_URL.replace('/uploads','')}/api/waterspa-bookings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          username: formData.username || formData.guestName,  // ← Fallback to guestName
        }),
      });

      const data = await response.json();
      if (response.ok) {
        setBookingData({
          ...formData,
          itemName: service.service_name,
          totalPrice: parseFloat(service.price),
          bookingId: data.bookingId,
          bookingType: 'waterspa',
        });
        setShowPayment(true);
      } else {
        setMessage(data.message || 'Booking failed.');
      }
    } catch (error) {
      setMessage('Error connecting to server.');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (showPayment) {
    return (
      <Payment
        bookingData={bookingData}
        onBack={() => setShowPayment(false)}
        onPaymentSuccess={() => {
          alert('Payment successful!');
          setShowPayment(false);
          onBack();
        }}
      />
    );
  }

  return (
    <div className="spa-booking-container">
      <button onClick={onBack} className="back-button">← Back</button>

      <h2>Book: {service?.service_name}</h2>
      <img
        src={imageSrc}
        alt={service?.service_name || 'Spa Service'}
        className="spa-booking-image"
        onError={handleImageError}
      />
      <p>{service?.description}</p>
      <p><strong>₱{parseFloat(service?.price).toFixed(2)}</strong></p>

      {message && (
        <p style={{ color: message.includes('successful') ? 'green' : 'red' }}>{message}</p>
      )}

      <form onSubmit={handleSubmit} className="spa-booking-form">
        <label>Guest Name*</label>
        <input
          type="text"
          name="guestName"
          value={formData.guestName}
          onChange={handleChange}
          required
          readOnly={isLoggedIn}
        />

        <label>Guest Email*</label>
        <input
          type="email"
          name="guestEmail"
          value={formData.guestEmail}
          onChange={handleChange}
          required
        />

        <label>Booking Date*</label>
        <input
          type="datetime-local"
          name="bookingDate"
          value={formData.bookingDate}
          onChange={handleChange}
          min={new Date().toISOString().slice(0, 16)}
          required
        />

        <label>Number of Guests*</label>
        <input
          type="number"
          name="numberOfGuests"
          value={formData.numberOfGuests}
          onChange={handleChange}
          min="1"
          max="20"
          required
        />

        {/* Custom Payment Dropdown */}
        <label>Payment Method</label>
        <div className="payment-dropdown">
          <button type="button" className="dropdown-button" onClick={togglePaymentDropdown}>
            {paymentOptions.find(pm => pm.value === formData.paymentMethod)?.icon}
            <span style={{ marginLeft: '8px' }}>{formData.paymentMethod}</span>
            <span className="arrow">{showPaymentDropdown ? '▲' : '▼'}</span>
          </button>
          {showPaymentDropdown && (
            <div className="dropdown-options">
              {paymentOptions.map(option => (
                <div
                  key={option.value}
                  className={`dropdown-option ${formData.paymentMethod === option.value ? 'selected' : ''}`}
                  onClick={() => handlePaymentSelect(option.value)}
                >
                  {option.icon}
                  <span style={{ marginLeft: '8px' }}>{option.label}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <button type="submit" disabled={loading}>
          {loading ? 'Booking...' : 'Book Now'}
        </button>
      </form>
    </div>
  );
}

export default WaterSpaBooking;