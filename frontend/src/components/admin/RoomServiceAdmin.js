import React, { useEffect, useState } from 'react';
import { MdOutlineRoomService } from "react-icons/md";
import './RoomServiceAdmin.css';

const RoomServiceAdmin = () => {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const fetchOrders = () => {
    fetch('http://localhost:3001/api/room_service_orders')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setOrders(data);
        } else {
          setError('Unexpected response format');
        }
      })
      .catch((err) => {
        console.error('Failed to fetch orders:', err);
        setError('Failed to fetch orders');
      });
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleDelete = (orderId) => {
    const confirmDelete = window.confirm('Are you sure you want to delete this entire order?');
    if (!confirmDelete) return;

    fetch(`http://localhost:3001/api/room_service_orders/${orderId}`, { method: 'DELETE' })
      .then((res) => {
        if (!res.ok) throw new Error('Failed to delete');
        return res.json();
      })
      .then(() => {
        setOrders(orders.filter((order) => order.order_id !== orderId));
      })
      .catch((err) => {
        console.error('Error deleting order:', err);
        alert('Failed to delete order');
      });
  };

  const handleUpdate = async (order) => {
    try {
      const response = await fetch(`http://localhost:3001/api/room_service_orders/${order.order_id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: order.status,
          payment_method: order.payment_method,
        }),
      });

      if (response.ok) {
        alert('Order updated successfully!');
      } else {
        alert('Failed to update order');
      }
    } catch (error) {
      console.error('Error updating order:', error);
      alert('Update error occurred');
    }
  };

  // Pagination logic
  const indexOfLast = currentPage * itemsPerPage;
  const indexOfFirst = indexOfLast - itemsPerPage;
  const currentOrders = orders.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(orders.length / itemsPerPage);

  return (
    <div className="admin-order-container" style={{ padding: '20px' }}>
      <h1>
        <MdOutlineRoomService style={{ verticalAlign: 'middle', marginRight: '8px' }} />
        Room Service Orders
      </h1>

      {error ? (
        <p style={{ color: 'red' }}>{error}</p>
      ) : orders.length === 0 ? (
        <p>No orders placed yet.</p>
      ) : (
        <>
          <table className="order-table" style={{ width: '100%', borderCollapse: 'collapse', marginTop: '20px' }}>
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Room #</th>
                <th>Guest Name</th>
                <th>Dish</th>
                <th>Quantity</th>
                <th>Total Price</th>
                <th>Status</th>
                <th>Payment</th>
                <th>Date</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {currentOrders.map((order) => (
                <tr key={`${order.order_id}-${order.menu_item_id}`}>
                  <td>{order.order_id}</td>
                  <td>{order.room_number}</td>
                  <td>{order.guest_name}</td>
                  <td>{order.dish_name}</td>
                  <td>{order.quantity}</td>
                  <td>₱{parseFloat(order.total_price).toFixed(2)}</td>

                  <td>
                    <select
                      value={order.status}
                      onChange={(e) =>
                        setOrders((prev) =>
                          prev.map((o) =>
                            o.order_id === order.order_id ? { ...o, status: e.target.value } : o
                          )
                        )
                      }
                    >
                      <option value="Pending">Pending</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Delivered">Delivered</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </td>

                  <td>
                    <select
                      value={order.payment_method}
                      onChange={(e) =>
                        setOrders((prev) =>
                          prev.map((o) =>
                            o.order_id === order.order_id ? { ...o, payment_method: e.target.value } : o
                          )
                        )
                      }
                    >
                      <option value="Cash">Cash</option>
                      <option value="Card">Card</option>
                      <option value="GCash">GCash</option>
                    </select>
                  </td>

                  <td>{new Date(order.order_date).toLocaleString()}</td>

                  <td>
                    <button
                      onClick={() => handleUpdate(order)}
                      style={{
                        backgroundColor: '#007bff',
                        color: 'white',
                        border: 'none',
                        padding: '5px 10px',
                        borderRadius: '5px',
                        marginRight: '5px',
                        cursor: 'pointer'
                      }}
                    >
                      Save
                    </button>
                    <button
                      onClick={() => handleDelete(order.order_id)}
                      style={{
                        backgroundColor: '#e74c3c',
                        color: 'white',
                        border: 'none',
                        padding: '5px 10px',
                        cursor: 'pointer',
                        borderRadius: '5px'
                      }}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Pagination */}
          <div style={{ marginTop: '20px', textAlign: 'center' }}>
            {Array.from({ length: totalPages }, (_, i) => (
              <button
                key={i}
                onClick={() => setCurrentPage(i + 1)}
                style={{
                  padding: '6px 12px',
                  margin: '0 4px',
                  borderRadius: '5px',
                  border: currentPage === i + 1 ? '2px solid #007bff' : '1px solid #ccc',
                  backgroundColor: currentPage === i + 1 ? '#007bff' : 'white',
                  color: currentPage === i + 1 ? 'white' : 'black',
                  cursor: 'pointer'
                }}
              >
                {i + 1}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default RoomServiceAdmin;
