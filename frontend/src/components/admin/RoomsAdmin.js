import React, { useEffect, useState } from 'react';
import { MdOutlineBedroomParent } from "react-icons/md";
import './RoomsAdmin.css';

const RoomsAdmin = () => {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingRoomId, setEditingRoomId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedImages, setSelectedImages] = useState([]);

  const [form, setForm] = useState({
    name: '',
    description: '',
    images: [],
    price: '',
    capacity: '',
    amenities: [],
    stock: '',   // 🔹 Added stock
  });

  const availableAmenities = [
    'Air Condition',
    'Shampoo',
    'Body Wash',
    'Swimming Pool',
    'Beach',
    'Free Wi-Fi',
    'Restaurant Nearby',
    'Pets',
    'Toiletries',
  ];

  const fetchRooms = async () => {
    try {
      const res = await fetch('http://localhost:3001/api/rooms');
      const data = await res.json();
      setRooms(data);
      setLoading(false);
    } catch (err) {
      console.error('Failed to fetch rooms:', err);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    const previews = files.map(file => URL.createObjectURL(file));
    setSelectedImages(previews);
    setForm({ ...form, images: files });
  };

  const resetForm = () => {
    setForm({
      name: '',
      description: '',
      images: [],
      price: '',
      capacity: '',
      amenities: [],
      stock: '',   // reset stock
    });
    setSelectedImages([]);
    setEditingRoomId(null);
  };

  const handleAddRoom = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('name', form.name);
    formData.append('description', form.description);
    formData.append('price', parseFloat(form.price).toFixed(2));
    formData.append('capacity', parseInt(form.capacity));
    formData.append('stock', parseInt(form.stock));  // 🔹 Added
    formData.append('amenities', form.amenities.join(', '));
    form.images.forEach((img) => formData.append('images', img));

    try {
      const res = await fetch('http://localhost:3001/api/rooms', {
        method: 'POST',
        body: formData,
      });

      if (res.ok) {
        alert('Room added!');
        resetForm();
        fetchRooms();
      } else {
        alert('Failed to add room');
      }
    } catch (err) {
      alert('Error adding room');
      console.error(err);
    }
  };

  const handleDeleteRoom = async (id) => {
    if (!window.confirm('Are you sure you want to delete this room?')) return;

    try {
      const res = await fetch(`http://localhost:3001/api/rooms/${id}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        alert('Room deleted!');
        fetchRooms();
      } else {
        alert('Failed to delete room');
      }
    } catch (err) {
      alert('Error deleting room');
      console.error(err);
    }
  };

  const handleEditRoom = (room) => {
    setEditingRoomId(room.id);

    // Safely parse images
    let parsedImages = [];
    if (Array.isArray(room.images)) {
      parsedImages = room.images;
    } else if (typeof room.images === 'string') {
      try {
        parsedImages = JSON.parse(room.images);
      } catch {
        parsedImages = [];
      }
    }

    // Safely parse amenities
    let parsedAmenities = [];
    if (Array.isArray(room.amenities)) {
      parsedAmenities = room.amenities;
    } else if (typeof room.amenities === 'string') {
      parsedAmenities = room.amenities.split(',').map(a => a.trim());
    }

    setSelectedImages(parsedImages);
    setForm({
      name: room.name || '',
      description: room.description || '',
      images: [], // user needs to re-upload if changing images
      price: room.price || '',
      capacity: room.capacity || '',
      amenities: parsedAmenities,
      stock: room.stock || '',   // 🔹 Fill stock
    });
  };

  const handleUpdateRoom = async (e) => {
    e.preventDefault();

    if (!editingRoomId) {
      alert('No room selected for update.');
      return;
    }

    const formData = new FormData();
    formData.append('name', form.name);
    formData.append('description', form.description);
    formData.append('price', parseFloat(form.price).toFixed(2));
    formData.append('capacity', parseInt(form.capacity));
    formData.append('stock', parseInt(form.stock));  // 🔹 Added
    formData.append('amenities', form.amenities.join(', '));
    form.images.forEach((img) => formData.append('images', img));

    try {
      const res = await fetch(`http://localhost:3001/api/rooms/${editingRoomId}`, {
        method: 'PUT',
        body: formData,
      });

      if (res.ok) {
        alert('Room updated!');
        resetForm();
        fetchRooms();
      } else {
        alert('Failed to update room');
      }
    } catch (err) {
      alert('Error updating room');
      console.error(err);
    }
  };

  const filteredRooms = rooms.filter(room =>
    room.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="rooms-admin">
      <h2 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <MdOutlineBedroomParent size={30} />
        Rooms Management
      </h2>

      <input
        type="text"
        placeholder="Search rooms by name..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        style={{ marginBottom: '15px', padding: '8px', width: '100%', maxWidth: '400px' }}
      />

      {loading ? (
        <p>Loading rooms...</p>
      ) : filteredRooms.length === 0 ? (
        <p>No rooms found.</p>
      ) : (
        <table border="1" cellPadding="5" cellSpacing="0" style={{ width: '100%' }}>
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Description</th>
              <th>Images</th>
              <th>Price</th>
              <th>Capacity</th>
              <th>Stock</th>   {/* 🔹 Added */}
              <th>Amenities</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredRooms.map((room) => {
              // Normalize images for display
              let imagesArray = [];
              if (Array.isArray(room.images)) {
                imagesArray = room.images;
              } else if (typeof room.images === 'string') {
                try {
                  imagesArray = JSON.parse(room.images);
                } catch {
                  imagesArray = [];
                }
              }

              // Normalize amenities for display
              let amenitiesArray = [];
              if (Array.isArray(room.amenities)) {
                amenitiesArray = room.amenities;
              } else if (typeof room.amenities === 'string') {
                amenitiesArray = room.amenities.split(',').map(a => a.trim());
              }

              return (
                <tr key={room.id}>
                  <td>{room.id}</td>
                  <td>{room.name}</td>
                  <td>{room.description}</td>
                  <td>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
                      {imagesArray.map((imgUrl, index) => (
                        <img
                          key={index}
                          src={imgUrl}
                          alt={`Room ${index + 1}`}
                          style={{
                            width: '60px',
                            height: '60px',
                            objectFit: 'cover',
                            borderRadius: '4px',
                          }}
                        />
                      ))}
                    </div>
                  </td>
                  <td>{room.price}</td>
                  <td>{room.capacity}</td>
                  <td>{room.stock}</td>   {/* 🔹 Show stock */}
                  <td>
                    <div className="amenities-list">
                      {amenitiesArray.map((amenity, index) => (
                        <span key={index} className="amenity-tag">
                          {amenity}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td>
                    <button onClick={() => handleEditRoom(room)}>Edit</button>{' '}
                    <button onClick={() => handleDeleteRoom(room.id)}>Delete</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}

      <h3>{editingRoomId ? 'Update Room' : 'Add New Room'}</h3>
      <form onSubmit={editingRoomId ? handleUpdateRoom : handleAddRoom}>
        <input
          type="text"
          name="name"
          placeholder="Room Name"
          value={form.name}
          onChange={handleChange}
          required
        />
        <br />
        <textarea
          name="description"
          placeholder="Description"
          value={form.description}
          onChange={handleChange}
        />
        <br />
        <input
          type="file"
          name="images"
          multiple
          accept="image/*"
          onChange={handleImageChange}
        />
        <div style={{ display: 'flex', gap: '10px', marginTop: '10px', flexWrap: 'wrap' }}>
          {selectedImages.map((src, idx) => (
            <img
              key={idx}
              src={src}
              alt={`preview ${idx}`}
              style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: '5px' }}
            />
          ))}
        </div>
        <br />
        <input
          type="number"
          step="0.01"
          name="price"
          placeholder="Price"
          value={form.price}
          onChange={handleChange}
          required
        />
        <br />
        <input
          type="number"
          name="capacity"
          placeholder="Capacity"
          value={form.capacity}
          onChange={handleChange}
        />
        <br />
        <input
          type="number"
          name="stock"
          placeholder="Stock"
          value={form.stock}
          onChange={handleChange}
        />   {/* 🔹 Stock input */}
        <br />

        <div className="amenities-checkboxes" style={{ marginBottom: '20px' }}>
          <label style={{ fontWeight: '600', display: 'block', marginBottom: '5px' }}>
            Select Amenities:
          </label>
          {availableAmenities.map((amenity) => (
            <label key={amenity} style={{ display: 'block', marginBottom: '5px' }}>
              <input
                type="checkbox"
                value={amenity}
                checked={form.amenities.includes(amenity)}
                onChange={(e) => {
                  const checked = e.target.checked;
                  setForm((prevForm) => ({
                    ...prevForm,
                    amenities: checked
                      ? [...prevForm.amenities, amenity]
                      : prevForm.amenities.filter((a) => a !== amenity),
                  }));
                }}
              />
              {' '}{amenity}
            </label>
          ))}
        </div>

        <button type="submit">{editingRoomId ? 'Update Room' : 'Add Room'}</button>{' '}
        {editingRoomId && <button type="button" onClick={resetForm}>Cancel</button>}
      </form>
    </div>
  );
};

export default RoomsAdmin;
