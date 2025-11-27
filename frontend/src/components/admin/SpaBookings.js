import React, { useEffect, useState } from 'react';
import { TbBrandBooking } from "react-icons/tb";
import './SpaBookings.css';

const SpaBookings = () => {
  const [spaBookings, setSpaBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10; // number of bookings per page

  useEffect(() => {
    fetch('http://localhost:3001/api/waterspa-bookings')
      .then((res) => res.json())
      .then((data) => {
        console.log("Spa bookings data received:", data);
        setSpaBookings(data);
        setLoading(false);
      })
      .catch((error) => {
        console.error('Failed to fetch spa bookings:', error);
        setLoading(false);
      });
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this spa booking?')) return;

    try {
      const response = await fetch(`http://localhost:3001/api/waterspa-bookings/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setSpaBookings((prev) => prev.filter((booking) => booking.id !== id));
      } else {
        console.error('Failed to delete booking');
      }
    } catch (error) {
      console.error('Error deleting spa booking:', error);
    }
  };

  const handleUpdate = async (booking) => {
    try {
      const response = await fetch(`http://localhost:3001/api/waterspa-bookings/${booking.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: booking.status,
          paymentStatus: booking.paymentStatus,
        }),
      });

      if (response.ok) {
        alert('Booking updated successfully!');
      } else {
        alert('Failed to update booking');
      }
    } catch (error) {
      console.error('Error updating booking:', error);
      alert('Error occurred while updating');
    }
  };

  const formatDateTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString();
  };

  // Pagination logic
  const indexOfLast = currentPage * itemsPerPage;
  const indexOfFirst = indexOfLast - itemsPerPage;
  const currentBookings = spaBookings.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(spaBookings.length / itemsPerPage);

  return (
    <div className="spa-bookings-container">
      <h2 className="spa-bookings-title">
        <TbBrandBooking style={{ verticalAlign: 'middle', marginRight: '8px' }} />
        Spa Bookings
      </h2>

      {loading ? (
        <p>Loading spa bookings...</p>
      ) : spaBookings.length === 0 ? (
        <p>No spa bookings found.</p>
      ) : (
        <>
          <table className="spa-bookings-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Guest Name</th>
                <th>Email</th>
                <th>Booking Date</th>
                <th>Guests</th>
                <th>Status</th>
                <th>Payment</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {currentBookings.map((booking) => (
                <tr key={booking.id}>
                  <td>{booking.id}</td>
                  <td>{booking.guestName}</td>
                  <td>{booking.guestEmail}</td>
                  <td>{formatDateTime(booking.bookingDate)}</td>
                  <td>{booking.numberOfGuests}</td>

                  <td>
                    <select
                      value={booking.status}
                      onChange={(e) =>
                        setSpaBookings((prev) =>
                          prev.map((b) =>
                            b.id === booking.id ? { ...b, status: e.target.value } : b
                          )
                        )
                      }
                    >
                      <option value="Pending">Pending</option>
                      <option value="Confirmed">Confirmed</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </td>

                  <td>
                    <select
                      value={booking.paymentStatus}
                      onChange={(e) =>
                        setSpaBookings((prev) =>
                          prev.map((b) =>
                            b.id === booking.id ? { ...b, paymentStatus: e.target.value } : b
                          )
                        )
                      }
                    >
                      <option value="Unpaid">Unpaid</option>
                      <option value="Paid">Paid</option>
                    </select>
                  </td>

                  <td>
                    <button className="update-btn" onClick={() => handleUpdate(booking)}>
                      Save
                    </button>
                    <button className="delete-btn" onClick={() => handleDelete(booking.id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Pagination */}
          <div className="pagination">
            {Array.from({ length: totalPages }, (_, i) => (
              <button
                key={i}
                onClick={() => setCurrentPage(i + 1)}
                className={currentPage === i + 1 ? 'active' : ''}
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

export default SpaBookings;
