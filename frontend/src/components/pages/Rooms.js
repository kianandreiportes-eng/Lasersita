import React, { useEffect, useState } from 'react';
import './Rooms.css';
import Booking from '../pages/Booking';

function Rooms() {
  const [rooms, setRooms] = useState([]);
  const [filteredRooms, setFilteredRooms] = useState([]);
  const [showBooking, setShowBooking] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchRooms();
  }, []);

  const fetchRooms = () => {
    fetch('http://localhost:3001/api/rooms')
      .then(res => res.json())
      .then(data => {
        setRooms(data);
        setFilteredRooms(data);
      })
      .catch(err => console.error('Error fetching rooms:', err));
  };

  const handleSearch = (e) => {
    const term = e.target.value.toLowerCase();
    setSearchTerm(term);

    const filtered = rooms.filter(room =>
      room.name.toLowerCase().includes(term) ||
      (room.description && room.description.toLowerCase().includes(term))
    );
    setFilteredRooms(filtered);
  };

  if (showBooking && selectedRoom) {
    return (
      <Booking
        selectedItem={selectedRoom}
        bookingType="room"
        onBack={() => {
          setShowBooking(false);
          setSelectedRoom(null);
        }}
      />
    );
  }

  return (
    <div className="rooms-container">
      <h1 className="rooms-title">Lasersita Casita Premium Rooms</h1>
      <div className="rooms-header-image">
        <img src="/images/1.png" alt="Luxury Rooms" />
      </div>
      <p className="rooms-description">
        Escape to luxury and comfort in our thoughtfully designed rooms, ideal for peaceful retreats and beachside relaxation.
      </p>

      <div className="search-bar">
        <input
          type="text"
          placeholder="Search for a room..."
          value={searchTerm}
          onChange={handleSearch}
        />
      </div>

      <div className="rooms-list">
        {filteredRooms.map((room) => {
          let imagesArray = [];
          if (room.image_urls) {
            try {
              imagesArray = JSON.parse(room.image_urls);
            } catch (err) {
              imagesArray = [];
            }
          }

          const firstImage = imagesArray.length > 0 ? imagesArray[0] : '/images/default-room.jpg';

          return (
            <div key={room.id} className="room-card">
              <div className="room-image">
                <img src={firstImage} alt={room.name} />
              </div>

              <div className="room-details">
                <h3>{room.name}</h3>
                <p className="room-description">{room.description}</p>

                <div className="room-info-line">
                  <span className="room-price">
                    <strong>₱{parseFloat(room.price).toFixed(2)}</strong> per night
                  </span>
                  <span className="room-capacity">
                    Capacity: {room.capacity} person(s)
                  </span>
                  <span className="room-stock">
                    {room.stock > 0 ? `Available: ${room.stock}` : 'Unavailable'}
                  </span>
                </div>
              </div>

              <div className="room-action">
                <button
                  disabled={room.stock <= 0}
                  onClick={() => {
                    setSelectedRoom(room);
                    setShowBooking(true);
                  }}
                >
                  {room.stock > 0 ? 'Book this room' : 'Unavailable'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default Rooms;
