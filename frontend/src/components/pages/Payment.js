import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import './Payment.css';
import { FaMoneyBillWave, FaGoogle, FaCcPaypal, FaCreditCard } from 'react-icons/fa';

const Payment = ({ bookingData, onBack, onPaymentSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState(bookingData.paymentMethod || 'Pay on Arrival');
  const [transactionId, setTransactionId] = useState('');
  const [proofFile, setProofFile] = useState(null);
  const [uploadError, setUploadError] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef();

  const paymentOptions = [
    { value: 'Pay on Arrival', label: 'Pay on Arrival', icon: <FaMoneyBillWave /> },
    { value: 'GCash', label: 'GCash', icon: <FaGoogle /> },
    { value: 'PayPal', label: 'PayPal', icon: <FaCcPaypal /> },
    { value: 'Credit Card', label: 'Credit Card', icon: <FaCreditCard /> },
  ];

  const paymentInstructions = {
    "GCash": {
      accountName: "Lasersita Casita",
      accountNumber: "0917-123-4567",
      note: "Reference: BOOK-" + (bookingData.bookingId || 'XXXX'),
      qrUrl: "/images/gcash-qr.png"
    },
    "PayPal": {
      accountName: "payments@lasersita.ph",
      accountNumber: null,
      note: "Include booking ID in the PayPal note",
      qrUrl: null
    },
    "Credit Card": {
      accountName: "Visa / Mastercard",
      accountNumber: "Use booking ID as reference",
      note: "Handled manually by admin",
      qrUrl: null
    }
  };

  // Close dropdown if clicked outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleDropdown = () => setShowDropdown(!showDropdown);
  const selectPayment = (value) => {
    setPaymentMethod(value);
    setShowDropdown(false);
  };

  // Handle file upload
  const handleFileChange = (e) => {
    setUploadError('');
    const file = e.target.files[0];
    if (!file) return;
    const allowed = ['image/png', 'image/jpeg', 'image/jpg'];
    if (!allowed.includes(file.type)) {
      setUploadError('Only JPG/PNG images allowed.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setUploadError('File too large (max 5MB).');
      return;
    }
    setProofFile(file);
  };

  // Handle submit payment
  const handlePayment = async () => {
    if (paymentMethod !== 'Pay on Arrival' && !transactionId) {
      alert('Please enter transaction ID/reference.');
      return;
    }

    try {
      setLoading(true);
      const formData = new FormData();
      formData.append('bookingId', bookingData.bookingId);
      formData.append('bookingType', bookingData.bookingType || 'room'); // 🔑 FIXED
      formData.append('paymentMethod', paymentMethod);
      formData.append('transactionId', transactionId || '');
      formData.append(
        'paymentStatus',
        paymentMethod === 'Pay on Arrival' ? 'Unpaid' : 'Pending Verification'
      );
      if (proofFile) formData.append('proofOfPayment', proofFile);

      const response = await axios.post('http://localhost:3001/api/payments', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (response.status === 200) {
        alert('Payment info submitted. Awaiting verification.');
        onPaymentSuccess();
      } else {
        alert('Payment submission failed.');
      }
    } catch (err) {
      console.error(err);
      alert('Error submitting payment. Check console.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="payment-wrapper-unique">
      <button onClick={onBack} className="back-button-unique">← Back</button>

      <div className="payment-container-unique">
        <h2>Complete Your Payment</h2>

        <p><strong>Booking:</strong> {bookingData.itemName}</p>
        <p><strong>Total:</strong> ₱{bookingData.totalPrice.toFixed(2)}</p>

        <label>Payment Method</label>
        <div className="payment-dropdown-unique" ref={dropdownRef}>
          <div className="dropdown-selected" onClick={toggleDropdown}>
            {paymentOptions.find(p => p.value === paymentMethod)?.icon}
            <span className="dropdown-text">{paymentMethod}</span>
            <span className="dropdown-arrow">{showDropdown ? '▲' : '▼'}</span>
          </div>

          {showDropdown && (
            <div className="dropdown-list">
              {paymentOptions.map(option => (
                <div
                  key={option.value}
                  className={`dropdown-item ${paymentMethod === option.value ? 'active' : ''}`}
                  onClick={() => selectPayment(option.value)}
                >
                  {option.icon}
                  <span className="dropdown-text">{option.label}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {paymentMethod !== 'Pay on Arrival' && (
          <>
            {paymentInstructions[paymentMethod] && (
              <div className="payment-instructions">
                <p><strong>{paymentMethod} Instructions</strong></p>
                {paymentInstructions[paymentMethod].accountName && <p>Account: {paymentInstructions[paymentMethod].accountName}</p>}
                {paymentInstructions[paymentMethod].accountNumber && <p>Number: {paymentInstructions[paymentMethod].accountNumber}</p>}
                <p>{paymentInstructions[paymentMethod].note}</p>
                {paymentInstructions[paymentMethod].qrUrl && (
                  <img
                    src={paymentInstructions[paymentMethod].qrUrl}
                    alt={`${paymentMethod} QR`}
                    style={{ maxWidth: 150, marginTop: 10 }}
                  />
                )}
                {paymentInstructions[paymentMethod].accountNumber && (
                  <button
                    type="button"
                    onClick={() => navigator.clipboard.writeText(paymentInstructions[paymentMethod].accountNumber)}
                  >
                    Copy Number
                  </button>
                )}
              </div>
            )}

            <label>Transaction ID / Reference</label>
            <input
              type="text"
              placeholder="Enter transaction ID"
              value={transactionId}
              onChange={(e) => setTransactionId(e.target.value)}
              required
            />

            <label>Upload proof of payment (screenshot)</label>
            <input type="file" accept="image/*" onChange={handleFileChange} />
            {uploadError && <p className="error">{uploadError}</p>}
          </>
        )}

        <button
          className="payment-btn-unique"
          onClick={handlePayment}
          disabled={loading}
        >
          {loading
            ? 'Processing...'
            : paymentMethod === 'Pay on Arrival'
            ? 'Confirm Booking'
            : 'Submit Payment'}
        </button>
      </div>
    </div>
  );
};

export default Payment;
