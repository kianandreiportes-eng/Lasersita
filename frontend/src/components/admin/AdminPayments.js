import React, { useEffect, useState } from 'react';
import axios from 'axios';
import './AdminPayments.css';

const AdminPayments = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(false);

  // Fetch all payments
  const fetchPayments = async () => {
    try {
      setLoading(true);
      const res = await axios.get('http://localhost:3001/api/payments');
      setPayments(res.data);
    } catch (err) {
      console.error('Error fetching payments:', err);
    } finally {
      setLoading(false);
    }
  };

  // Update payment status (Approve / Reject)
  const updateStatus = async (id, status) => {
    try {
      await axios.patch(`http://localhost:3001/api/payments/${id}`, { status });
      alert(`Payment marked as ${status}`);
      fetchPayments(); // refresh list
    } catch (err) {
      console.error('Error updating status:', err);
      alert('Failed to update status');
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  return (
    <div className="admin-payments-wrapper">
      <h2>Payment Management</h2>

      {loading ? (
        <p>Loading payments...</p>
      ) : (
        <table className="payments-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Booking</th>
              <th>Type</th>
              <th>Guest</th>
              <th>Method</th>
              <th>Transaction ID</th>
              <th>Proof</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {payments.map((p) => (
              <tr key={p.id}>
                <td>{p.id}</td>
                <td>#{p.bookingId}</td>
                <td>{p.bookingType}</td> {/* <-- dagdag for clarity */}
                <td>
                  {p.guestName} <br />
                  <small>{p.guestEmail}</small>
                </td>
                <td>{p.paymentMethod}</td>
                <td>{p.transactionId || 'N/A'}</td>
                <td>
                  {p.proofUrl ? (
                    <a
                      href={`http://localhost:3001${p.proofUrl}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      View
                    </a>
                  ) : (
                    'None'
                  )}
                </td>
                <td>{p.paymentStatus}</td>
                <td>
                  {p.paymentStatus !== 'Paid' && (
                    <button
                      className="approve-btn"
                      onClick={() => updateStatus(p.id, 'Paid')}
                    >
                      Approve
                    </button>
                  )}
                  {p.paymentStatus !== 'Rejected' && (
                    <button
                      className="reject-btn"
                      onClick={() => updateStatus(p.id, 'Rejected')}
                    >
                      Reject
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default AdminPayments;
