import React, { useEffect, useState } from 'react';
import { TbBrandBooking } from "react-icons/tb";
import './BookingsAdmin.css';

const BookingsAdmin = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters state
  const [searchName, setSearchName] = useState('');
  const [searchEmail, setSearchEmail] = useState('');
  const [searchStatus, setSearchStatus] = useState('');

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const bookingsPerPage = 10;

  const fetchBookings = async () => {
    try {
      const res = await fetch('http://localhost:3001/api/bookings');
      const data = await res.json();
      setBookings(data);
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch bookings:', error);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  // Delete booking handler
  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this booking?')) return;

    try {
      const res = await fetch(`http://localhost:3001/api/bookings/${id}`, {
        method: 'DELETE',
      });

      const data = await res.json();
      if (res.ok) {
        setBookings((prev) => prev.filter((booking) => booking.id !== id));
        alert('Booking deleted successfully');
      } else {
        alert(data.message || 'Failed to delete booking');
      }
    } catch (error) {
      console.error('Delete failed:', error);
      alert('Error deleting booking');
    }
  };

  // Update booking status handler
  const updateBookingStatus = async (id, newStatus) => {
    try {
      const res = await fetch(`http://localhost:3001/api/bookings/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!res.ok) throw new Error('Failed to update status');

      // Optimistically update UI
      setBookings((prev) =>
        prev.map((b) => (b.id === id ? { ...b, status: newStatus } : b))
      );
    } catch (error) {
      alert(error.message);
    }
  };

  // Filter bookings
  const filteredBookings = bookings.filter((booking) => {
    const matchName = booking.guestName.toLowerCase().includes(searchName.toLowerCase());
    const matchEmail = booking.guestEmail.toLowerCase().includes(searchEmail.toLowerCase());
    const matchStatus = searchStatus === '' || booking.status === searchStatus;
    return matchName && matchEmail && matchStatus;
  });

  // Pagination
  const indexOfLastBooking = currentPage * bookingsPerPage;
  const indexOfFirstBooking = indexOfLastBooking - bookingsPerPage;
  const currentBookings = filteredBookings.slice(indexOfFirstBooking, indexOfLastBooking);
  const totalPages = Math.ceil(filteredBookings.length / bookingsPerPage);

  const handlePageChange = (newPage) => {
    if (newPage < 1 || newPage > totalPages) return;
    setCurrentPage(newPage);
  };

  return (
    <div className="bookings-admin">
      <h2>
        <TbBrandBooking style={{ marginRight: '8px', verticalAlign: 'middle' }} />
        Bookings Management
      </h2>

      <div className="filters">
        <input
          type="text"
          placeholder="Search Guest Name"
          value={searchName}
          onChange={(e) => setSearchName(e.target.value)}
        />
        <input
          type="text"
          placeholder="Search Guest Email"
          value={searchEmail}
          onChange={(e) => setSearchEmail(e.target.value)}
        />
        <select value={searchStatus} onChange={(e) => setSearchStatus(e.target.value)}>
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {loading ? (
        <p>Loading bookings...</p>
      ) : filteredBookings.length === 0 ? (
        <p>No bookings found.</p>
      ) : (
        <>
          <table border="1" cellPadding="5" cellSpacing="0">
            <thead>
              <tr>
                <th>ID</th>
                <th>Guest Name</th>
                <th>Email</th>
                <th>Check-In</th>
                <th>Check-Out</th>
                <th>Guests</th>
                <th>Status</th>
                <th>Room ID</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {currentBookings.map((booking) => (
                <tr key={booking.id}>
                  <td>{booking.id}</td>
                  <td>{booking.guestName}</td>
                  <td>{booking.guestEmail}</td>
                  <td>{new Date(booking.checkInDate).toLocaleDateString()}</td>
                  <td>{new Date(booking.checkOutDate).toLocaleDateString()}</td>
                  <td>{booking.numberOfGuests}</td>
                  <td>
                    <select
                      value={booking.status}
                      onChange={(e) => updateBookingStatus(booking.id, e.target.value)}
                    >
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </td>
                  <td>{booking.roomId}</td>
                  <td>
                    <button className="delete-btn" onClick={() => handleDelete(booking.id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="pagination">
            <button onClick={() => handlePageChange(currentPage - 1)} disabled={currentPage === 1}>
              Prev
            </button>
            <span>
              Page {currentPage} of {totalPages}
            </span>
            <button onClick={() => handlePageChange(currentPage + 1)} disabled={currentPage === totalPages}>
              Next
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default BookingsAdmin;
