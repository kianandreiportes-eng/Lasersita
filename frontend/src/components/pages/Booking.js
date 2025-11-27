import React, { useState, useEffect } from 'react';
import './Booking.css';
import axios from 'axios';
import Payment from './Payment';
import { FaMoneyBillWave, FaGoogle, FaCcPaypal, FaCreditCard } from 'react-icons/fa';

const Booking = ({ selectedItem, bookingType, onBack }) => {
  const [form, setForm] = useState({
    guestName: '',
    guestEmail: '',
    username: '',  // ← ADDED
    checkInDate: '',
    checkOutDate: '',
    numberOfGuests: 1,
    roomId: bookingType === 'room' ? selectedItem?.id : '',
    userId: null,
    paymentMethod: 'Pay on Arrival',
    type: bookingType,
  });

  const [loading, setLoading] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [totalPrice, setTotalPrice] = useState(0);
  const [showPayment, setShowPayment] = useState(false);
  const [bookingData, setBookingData] = useState(null);
  const [showPaymentDropdown, setShowPaymentDropdown] = useState(false);

  const togglePaymentDropdown = () => {
    setShowPaymentDropdown(!showPaymentDropdown);
  };

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem('user'));
    if (storedUser) {
      setForm(prev => ({
        ...prev,
        guestName: storedUser.username || storedUser.name || '',
        username: storedUser.username || '',  // ← ADDED
        userId: storedUser.id || null,
        roomId: bookingType === 'room' ? selectedItem?.id : '',
        type: bookingType,
        guestEmail: '',
      }));
      setIsLoggedIn(true);
    } else {
      setForm(prev => ({
        ...prev,
        roomId: bookingType === 'room' ? selectedItem?.id : '',
        type: bookingType,
        guestName: '',
        guestEmail: '',
        username: '',  // ← ADDED
      }));
      setIsLoggedIn(false);
    }
  }, [selectedItem, bookingType]);

  useEffect(() => {
    if (bookingType === 'room' && form.checkInDate && form.checkOutDate) {
      const inDate = new Date(form.checkInDate);
      const outDate = new Date(form.checkOutDate);
      const diff = (outDate - inDate) / (1000 * 60 * 60 * 24);
      const nights = diff > 0 ? diff : 0;
      const price = nights * parseFloat(selectedItem?.price || 0);
      setTotalPrice(price);
    } else {
      setTotalPrice(0);
    }
  }, [form.checkInDate, form.checkOutDate, selectedItem, bookingType]);

  const handleChange = (e) => {
    if (isLoggedIn && e.target.name === 'guestName') return;
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // ================= UPDATED handleSubmit with username =================
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Check required fields
    if (!form.guestName || !form.guestEmail) {
      alert('Please enter your name and email.');
      return;
    }

    if (bookingType === 'room') {
      if (!form.checkInDate || !form.checkOutDate) {
        alert('Please select check-in and check-out dates.');
        return;
      }

      const inDate = new Date(form.checkInDate);
      const outDate = new Date(form.checkOutDate);
      if (inDate >= outDate) {
        alert('Check-out date must be later than check-in date.');
        return;
      }

      if (!form.roomId) {
        alert('Invalid room selection.');
        return;
      }
    }

    if (form.numberOfGuests < 1) {
      alert('Number of guests must be at least 1.');
      return;
    }

    try {
      setLoading(true);

      // POST booking with username ← UPDATED
      const response = await axios.post('http://localhost:3001/api/bookings', {
        ...form,
        username: form.username || form.guestName,  // ← Use username or fallback to guestName
        roomId: form.roomId || null,
        userId: form.userId || null,
      });

      if (!response.data.bookingId) {
        alert('Booking failed: bookingId not returned from server.');
        console.error('Booking response:', response.data);
        return;
      }

      setBookingData({
        ...form,
        itemName: selectedItem.name,
        totalPrice,
        bookingId: response.data.bookingId,
      });
      setShowPayment(true);
    } catch (err) {
      alert('Booking failed. Please try again.');
      console.error(err.response?.data || err);
    } finally {
      setLoading(false);
    }
  };
  // =======================================================

  const minDate = new Date().toISOString().slice(0, 16);
  if (!selectedItem) return <p>No item selected.</p>;

  const getImageFromField = (field) => {
    try {
      const parsed = typeof field === 'string' ? JSON.parse(field) : field;
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed[0].startsWith('http') ? parsed[0] : `/images/${parsed[0]}`;
      } else if (typeof parsed === 'string') {
        return parsed.startsWith('http') ? parsed : `/images/${parsed}`;
      }
    } catch {
      if (typeof field === 'string') {
        return field.startsWith('http') ? field : `/images/${field}`;
      }
    }
    return null;
  };

  const imgFromImages = getImageFromField(selectedItem.images);
  const imgFromUrls = getImageFromField(selectedItem.image_urls);
  const imageUrl = imgFromImages || imgFromUrls || '/images/default-room.jpg';

  const paymentMethods = [
    { label: 'Pay on Arrival', value: 'Pay on Arrival', icon: <FaMoneyBillWave /> },
    { label: 'GCash', value: 'GCash', icon: <FaGoogle /> },
    { label: 'PayPal', value: 'PayPal', icon: <FaCcPaypal /> },
    { label: 'Credit Card', value: 'Credit Card', icon: <FaCreditCard /> },
  ];

  return (
    <>
      {showPayment ? (
        <Payment
          bookingData={bookingData}
          onBack={() => setShowPayment(false)}
          onPaymentSuccess={() => {
            alert('Payment successful!');
            setShowPayment(false);
            onBack();
          }}
        />
      ) : (
        <div className="booking-wrapper">
          <button onClick={onBack} className="back-button">← Back</button>

          <div className="booking-layout">
            <div className="room-info">
              <img src={imageUrl} alt={selectedItem.name} className="room-image" />
              <h2>{selectedItem.name}</h2>
              <p className="description">{selectedItem.description}</p>
              <p><strong>₱{parseFloat(selectedItem.price).toFixed(2)}</strong> per night</p>
              <p>Capacity: {selectedItem.capacity || 'N/A'} person(s)</p>
              {totalPrice > 0 && (
                <p className="total-price">Total Price: ₱{totalPrice.toFixed(2)}</p>
              )}
            </div>

            <form onSubmit={handleSubmit} className="booking-form">
              <h3>Book This Room</h3>

              <label>Name</label>
              <input
                id="guestNameInput"
                className="booking-name"
                name="guestName"
                value={form.guestName}
                onChange={handleChange}
                required
                readOnly={isLoggedIn}
              />

              <label>Email</label>
              <input
                name="guestEmail"
                type="email"
                value={form.guestEmail}
                onChange={handleChange}
                required
              />

              <label>Check-in Date</label>
              <input
                type="datetime-local"
                name="checkInDate"
                min={minDate}
                value={form.checkInDate}
                onChange={handleChange}
                required
              />

              <label>Check-out Date</label>
              <input
                type="datetime-local"
                name="checkOutDate"
                min={form.checkInDate || minDate}
                value={form.checkOutDate}
                onChange={handleChange}
                required
              />

              <label>Number of Guests</label>
              <input
                type="number"
                name="numberOfGuests"
                min="1"
                value={form.numberOfGuests}
                onChange={handleChange}
                required
              />

              <label>Payment Method</label>
              <div className="payment-dropdown">
                <button type="button" className="dropdown-button" onClick={togglePaymentDropdown}>
                  {paymentMethods.find(pm => pm.value === form.paymentMethod)?.icon}
                  <span style={{ marginLeft: '8px' }}>{form.paymentMethod}</span>
                  <span className="arrow">{showPaymentDropdown ? '▲' : '▼'}</span>
                </button>

                {showPaymentDropdown && (
                  <div className="dropdown-options">
                    {paymentMethods.map(method => (
                      <div
                        key={method.value}
                        className={`dropdown-option ${form.paymentMethod === method.value ? 'selected' : ''}`}
                        onClick={() => {
                          setForm(prev => ({ ...prev, paymentMethod: method.value }));
                          setShowPaymentDropdown(false);
                        }}
                      >
                        {method.icon}
                        <span style={{ marginLeft: '8px' }}>{method.label}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <input type="hidden" name="roomId" value={form.roomId} />
              <input type="hidden" name="userId" value={form.userId || ''} />
              <input type="hidden" name="username" value={form.username} />
              <input type="hidden" name="type" value={form.type} />

              <button type="submit" disabled={loading}>
                {loading ? 'Booking...' : 'Book Now'}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default Booking;