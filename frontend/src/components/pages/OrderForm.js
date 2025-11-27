import React, { useState, useEffect } from 'react';
import './OrderForm.css';

const OrderForm = ({ cart, onSubmit, onCancel }) => {
  const [guestName, setGuestName] = useState('');
  const [username, setUsername] = useState('');  // ← ADDED
  const [roomNumber, setRoomNumber] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash');

  // Auto-fill guestName, username & roomNumber kung may naka-login na user sa localStorage
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (user) {
      if (user.name || user.username) {
        setGuestName(user.name || user.username);
        setUsername(user.username || user.name);  // ← ADDED
      }
      if (user.roomNumber) setRoomNumber(user.roomNumber);
    }
  }, []);

  // Calculate total price ng cart
  const totalPrice = cart.reduce((sum, ci) => sum + ci.item.price * ci.quantity, 0);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!guestName || !roomNumber || cart.length === 0) {
      alert('Please fill all fields and add at least one item.');
      return;
    }
    // Pass username along with other data ← UPDATED
    onSubmit({ guestName, username, roomNumber, paymentMethod });
  };

  return (
    <form className="order-form" onSubmit={handleSubmit}>
      <h2>Complete Your Order</h2>

      <div className="form-group">
        <label>Guest Name:</label>
        <input
          type="text"
          value={guestName}
          onChange={e => setGuestName(e.target.value)}
          required
        />
      </div>

      <div className="form-group">
        <label>Room Number:</label>
        <input
          type="text"
          value={roomNumber}
          onChange={e => setRoomNumber(e.target.value)}
          required
        />
      </div>

      <div className="form-group">
        <label>Payment Method:</label>
        <select
          value={paymentMethod}
          onChange={e => setPaymentMethod(e.target.value)}
          required
        >
          <option value="Cash">Cash</option>
          <option value="Credit Card">Credit Card</option>
          <option value="Room Charge">Room Charge</option>
        </select>
      </div>

      <h3>Order Summary:</h3>
      {cart.length === 0 && <p>No items in your cart.</p>}
      <ul className="order-summary-list">
        {cart.map(ci => (
          <li key={ci.item.id}>
            {ci.item.dish_name} x {ci.quantity} - ₱{(ci.item.price * ci.quantity).toFixed(2)}
            {ci.instructions && <p><em>Note: {ci.instructions}</em></p>}
          </li>
        ))}
      </ul>

      <div className="order-total">
        <strong>Total Price: ₱{totalPrice.toFixed(2)}</strong>
      </div>

      <div className="form-buttons">
        <button type="submit" className="submit-btn">Place Order</button>
        <button type="button" onClick={onCancel} className="cancel-btn">Back to Cart</button>
      </div>
    </form>
  );
};

export default OrderForm;