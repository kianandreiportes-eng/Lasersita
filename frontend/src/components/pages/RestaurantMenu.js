import React, { useEffect, useState } from 'react';
import './RestaurantMenu.css';
import OrderForm from './OrderForm';

const RestaurantMenu = ({ onProceedToPayment }) => {
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [cart, setCart] = useState([]);
  const [showCartModal, setShowCartModal] = useState(false);
  const [showOrderForm, setShowOrderForm] = useState(false);
  const [message, setMessage] = useState('');
  const [showAddPrompt, setShowAddPrompt] = useState(false);
  const [selectedDish, setSelectedDish] = useState(null);
  const [showReceipt, setShowReceipt] = useState(false);
  const [lastOrder, setLastOrder] = useState(null);

  useEffect(() => {
    const fetchMenuItems = async () => {
      try {
        const res = await fetch('http://localhost:3001/api/restaurantadmin');
        const data = await res.json();
        setMenuItems(data);
      } catch (error) {
        console.error('Failed to fetch menu items:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchMenuItems();
  }, []);

  // Filter and group menu items by category
  const filteredMenu = menuItems.filter(item =>
    item.dish_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (item.category && item.category.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const groupedItems = filteredMenu.reduce((groups, item) => {
    const category = item.category || 'Uncategorized';
    if (!groups[category]) groups[category] = [];
    groups[category].push(item);
    return groups;
  }, {});

  // Cart helper functions
  const addDishToCart = (dish) => {
    setCart(prev => {
      const existing = prev.find(ci => ci.item.id === dish.id);
      if (existing) {
        return prev.map(ci =>
          ci.item.id === dish.id ? { ...ci, quantity: ci.quantity + 1 } : ci
        );
      } else {
        return [...prev, { item: dish, quantity: 1 }];
      }
    });
  };

  const updateCartQuantity = (itemId, quantity) => {
    if (quantity < 1) return;
    setCart(cart.map(ci => ci.item.id === itemId ? { ...ci, quantity } : ci));
  };

  const removeFromCart = (itemId) => {
    setCart(cart.filter(ci => ci.item.id !== itemId));
  };

  const calculateTotalPrice = () => {
    return cart.reduce((total, ci) => total + (ci.item.price * ci.quantity), 0);
  };

  const getTotalItems = () => {
    return cart.reduce((acc, ci) => acc + ci.quantity, 0);
  };

  // Event handlers
  const handleAddToOrderClick = (item) => {
    const isLoggedIn = localStorage.getItem('user');
    if (!isLoggedIn) {
      setShowLoginPrompt(true);
      return;
    }
    setSelectedDish(item);
    setShowAddPrompt(true);
  };

  const handlePlaceOrderDirect = () => {
    addDishToCart(selectedDish);
    setShowAddPrompt(false);
    setShowOrderForm(true);
  };

  const handleAddToCartOnly = () => {
    addDishToCart(selectedDish);
    setShowAddPrompt(false);
    setMessage('Item added to cart!');
    setTimeout(() => setMessage(''), 3000);
  };

  const handleViewCart = () => {
    if (cart.length === 0) {
      setMessage('Your cart is empty.');
      setTimeout(() => setMessage(''), 3000);
      return;
    }
    setShowCartModal(true);
  };

  const handleSubmitOrder = async ({ guestName, roomNumber, paymentMethod }) => {
    if (!guestName || !roomNumber || !paymentMethod) {
      setMessage('Please fill all required fields.');
      return;
    }
    if (cart.length === 0) {
      setMessage('Your cart is empty.');
      return;
    }

    const orderPayload = {
      roomNumber,
      guestName,
      paymentMethod,
      items: cart.map(ci => ({
        menu_item_id: ci.item.id,
        quantity: ci.quantity,
      })),
    };

    try {
      const res = await fetch('http://localhost:3001/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderPayload),
      });

      const result = await res.json();

      if (res.ok) {
        setMessage('Order placed successfully!');
        setLastOrder({ ...orderPayload, total_price: calculateTotalPrice() });
        setCart([]);
        setShowCartModal(false);
        setShowOrderForm(false);
        setShowReceipt(true);
        if (onProceedToPayment) onProceedToPayment(orderPayload);
      } else {
        setMessage(result.message || 'Failed to place order.');
      }
    } catch (error) {
      console.error('Order submission error:', error);
      setMessage('Error submitting order.');
    }
  };

  const getImageUrl = (imagePath) => {
    if (!imagePath) return '/images/placeholder.png';
    return imagePath.startsWith("http")
      ? imagePath
      : `http://localhost:3001${imagePath.startsWith("/") ? "" : "/"}${imagePath}`;
  };

  return (
    <div className="menu-container">
      {/* Header Section */}
      <header className="menu-header">
        <h1 className="menu-title">Lasersita Casita Fine Dining</h1>
        <div className="menu-header-image">
          <img src="/images/4.png" alt="Restaurant" />
        </div>
        <p className="menu-description">
          Indulge in the finest beachside dining experience with our exquisite selection of dishes crafted by our master chefs.
        </p>
      </header>

      {/* Message Display */}
      {message && (
        <div className={`message-banner ${message.includes('success') ? 'success' : message.includes('empty') || message.includes('Error') ? 'error' : 'info'}`}>
          {message}
        </div>
      )}

      {/* Search and Cart Section */}
      <div className="menu-controls">
        <input
          type="text"
          placeholder="Search dishes or categories..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="menu-search"
        />
        <button className="view-cart-btn" onClick={handleViewCart}>
          <span className="cart-icon">🛒</span>
          <span>View Cart</span>
          {getTotalItems() > 0 && (
            <span className="cart-badge">{getTotalItems()}</span>
          )}
        </button>
      </div>

      {/* Menu Content */}
      <div className="menu-content">
        {loading ? (
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Loading delicious menu...</p>
          </div>
        ) : filteredMenu.length === 0 ? (
          <div className="empty-state">
            <p>No menu items found. Try a different search term.</p>
          </div>
        ) : (
          Object.keys(groupedItems).map(category => (
            <section key={category} className="menu-category">
              <h2 className="category-title">{category}</h2>
              <div className="menu-list">
                {groupedItems[category].map(item => (
                  <article key={item.id} className="menu-card">
                    <div className="menu-card-image">
                      <img
                        src={getImageUrl(item.image_urls)}
                        alt={item.dish_name}
                        onError={(e) => {
                          e.target.src = "/images/placeholder.png";
                        }}
                      />
                      {!item.availability && (
                        <div className="unavailable-overlay">
                          <span>Not Available</span>
                        </div>
                      )}
                    </div>
                    <div className="menu-card-content">
                      <h3 className="menu-item-name">{item.dish_name}</h3>
                      <p className="menu-item-description">{item.description}</p>
                      <div className="menu-card-footer">
                        <span className="menu-price">₱{parseFloat(item.price).toFixed(2)}</span>
                        <button
                          className={`order-btn ${!item.availability ? 'disabled' : ''}`}
                          onClick={() => handleAddToOrderClick(item)}
                          disabled={!item.availability}
                        >
                          {item.availability ? 'Add to Order' : 'Unavailable'}
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ))
        )}
      </div>

      {/* Login Required Modal */}
      {showLoginPrompt && (
        <div className="modal-overlay" onClick={() => setShowLoginPrompt(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Login Required</h2>
              <button className="modal-close" onClick={() => setShowLoginPrompt(false)}>×</button>
            </div>
            <div className="modal-body">
              <p>You need to login to place an order.</p>
            </div>
            <div className="modal-footer">
              <button onClick={() => (window.location.href = '/login')} className="btn-primary">
                Go to Login
              </button>
              <button onClick={() => setShowLoginPrompt(false)} className="btn-secondary">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add to Order Prompt Modal */}
      {showAddPrompt && (
        <div className="modal-overlay" onClick={() => setShowAddPrompt(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Choose an Action</h2>
              <button className="modal-close" onClick={() => setShowAddPrompt(false)}>×</button>
            </div>
            <div className="modal-body">
              <p className="selected-dish">
                <strong>{selectedDish?.dish_name}</strong>
              </p>
              <p className="modal-subtitle">What would you like to do?</p>
            </div>
            <div className="modal-footer modal-footer-triple">
              <button onClick={handlePlaceOrderDirect} className="btn-primary">
                Place Order Now
              </button>
              <button onClick={handleAddToCartOnly} className="btn-primary">
                Add to Cart
              </button>
              <button onClick={() => setShowAddPrompt(false)} className="btn-secondary">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cart Modal */}
      {showCartModal && (
        <div className="modal-overlay" onClick={() => setShowCartModal(false)}>
          <div className="modal-content modal-large" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Your Cart</h2>
              <button className="modal-close" onClick={() => setShowCartModal(false)}>×</button>
            </div>
            <div className="modal-body">
              {cart.length === 0 ? (
                <div className="empty-cart">
                  <p>Your cart is empty.</p>
                </div>
              ) : (
                <div className="cart-items">
                  {cart.map(ci => (
                    <div key={ci.item.id} className="cart-item">
                      <div className="cart-item-info">
                        <h3 className="cart-item-name">{ci.item.dish_name}</h3>
                        <p className="cart-item-price">₱{parseFloat(ci.item.price).toFixed(2)} each</p>
                      </div>
                      <div className="cart-item-controls">
                        <div className="quantity-control">
                          <label>Qty:</label>
                          <input
                            type="number"
                            min="1"
                            value={ci.quantity}
                            onChange={e => updateCartQuantity(ci.item.id, parseInt(e.target.value) || 1)}
                          />
                        </div>
                        <p className="cart-item-subtotal">
                          ₱{(ci.item.price * ci.quantity).toFixed(2)}
                        </p>
                        <button className="btn-remove" onClick={() => removeFromCart(ci.item.id)}>
                          🗑️
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {cart.length > 0 && (
                <div className="cart-total">
                  <span>Total:</span>
                  <span className="total-amount">₱{calculateTotalPrice().toFixed(2)}</span>
                </div>
              )}
            </div>
            {cart.length > 0 && (
              <div className="modal-footer">
                <button 
                  onClick={() => { setShowCartModal(false); setShowOrderForm(true); }} 
                  className="btn-primary"
                >
                  Proceed to Order
                </button>
                <button onClick={() => setShowCartModal(false)} className="btn-secondary">
                  Continue Shopping
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Order Form Modal */}
      {showOrderForm && (
        <div className="modal-overlay">
          <div className="modal-content modal-large" onClick={(e) => e.stopPropagation()}>
            <OrderForm
              onSubmit={handleSubmitOrder}
              onCancel={() => { setShowOrderForm(false); setShowCartModal(true); }}
              cart={cart}
            />
          </div>
        </div>
      )}

      {/* Receipt Modal */}
      {showReceipt && lastOrder && (
        <div className="modal-overlay" onClick={() => setShowReceipt(false)}>
          <div className="modal-content modal-receipt" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Order Receipt</h2>
              <button className="modal-close" onClick={() => setShowReceipt(false)}>×</button>
            </div>
            <div className="modal-body">
              <div className="receipt-info">
                <div className="receipt-row">
                  <span className="receipt-label">Guest Name:</span>
                  <span className="receipt-value">{lastOrder.guestName}</span>
                </div>
                <div className="receipt-row">
                  <span className="receipt-label">Room Number:</span>
                  <span className="receipt-value">{lastOrder.roomNumber}</span>
                </div>
                <div className="receipt-row">
                  <span className="receipt-label">Payment Method:</span>
                  <span className="receipt-value">{lastOrder.paymentMethod}</span>
                </div>
              </div>
              <div className="receipt-divider"></div>
              <div className="receipt-items">
                <h3>Order Items:</h3>
                {lastOrder.items.map((order, idx) => {
                  const menuItem = menuItems.find(item => item.id === order.menu_item_id);
                  return (
                    <div key={idx} className="receipt-item">
                      <div className="receipt-item-details">
                        <span className="receipt-item-name">
                          {menuItem ? menuItem.dish_name : 'Unknown Dish'}
                        </span>
                        <span className="receipt-item-qty">x {order.quantity}</span>
                      </div>
                      <span className="receipt-item-price">
                        ₱{menuItem ? (menuItem.price * order.quantity).toFixed(2) : '0.00'}
                      </span>
                    </div>
                  );
                })}
              </div>
              <div className="receipt-divider"></div>
              <div className="receipt-total">
                <span>Total Amount:</span>
                <span className="receipt-total-amount">₱{lastOrder.total_price.toFixed(2)}</span>
              </div>
            </div>
            <div className="modal-footer">
              <button onClick={() => setShowReceipt(false)} className="btn-primary">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RestaurantMenu