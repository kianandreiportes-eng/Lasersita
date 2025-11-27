import { IoWaterSharp } from "react-icons/io5";
import React, { useEffect, useState, useCallback } from 'react';
import './WaterSpaAdmin.css';

function WaterSpaAdmin() {
  const [services, setServices] = useState([]);
  const [filteredServices, setFilteredServices] = useState([]);
  const [form, setForm] = useState({
    id: null,
    service_name: '',
    description: '',
    price: '',
    availability: 1,
    stock: 0,
    image_url: '' // ✅ keep old filename if editing
  });
  const [image, setImage] = useState(null); // ✅ file state
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchServices = async () => {
    try {
      const res = await fetch('http://localhost:3001/api/waterspa');
      const data = await res.json();
      setServices(data);
      setFilteredServices(data);
    } catch (err) {
      console.error('Error fetching services:', err);
    } finally {
      setLoading(false);
    }
  };

  const filterServices = useCallback(() => {
    if (!searchTerm) {
      setFilteredServices(services);
      return;
    }
    const lower = searchTerm.toLowerCase();
    const filtered = services.filter(service =>
      service.service_name.toLowerCase().includes(lower) ||
      (service.description && service.description.toLowerCase().includes(lower))
    );
    setFilteredServices(filtered);
  }, [searchTerm, services]);

  useEffect(() => {
    fetchServices();
  }, []);

  useEffect(() => {
    filterServices();
  }, [filterServices]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const method = editing ? 'PUT' : 'POST';
    const url = editing
      ? `http://localhost:3001/api/waterspa/${form.id}`
      : 'http://localhost:3001/api/waterspa';

    const formData = new FormData();
    formData.append('service_name', form.service_name);
    formData.append('description', form.description);
    formData.append('price', form.price);
    formData.append('availability', form.availability);
    formData.append('stock', form.stock);

    if (image) {
      formData.append('image', image); // ✅ new image file
    } else if (editing) {
      formData.append('image_url', form.image_url); // ✅ keep old filename
    }

    try {
      const res = await fetch(url, {
        method,
        body: formData
      });

      const result = await res.json();
      if (res.ok) {
        fetchServices();
        resetForm();
      } else {
        alert(result.error || 'Failed to save data');
      }
    } catch (err) {
      console.error('Save error:', err);
    }
  };

  const handleEdit = (service) => {
    setForm({
      id: service.id,
      service_name: service.service_name,
      description: service.description,
      price: service.price,
      availability: service.availability,
      stock: service.stock,
      image_url: service.image_url // ✅ keep current filename
    });
    setImage(null);
    setEditing(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this service?')) return;

    try {
      const res = await fetch(`http://localhost:3001/api/waterspa/${id}`, {
        method: 'DELETE'
      });

      if (res.ok) {
        fetchServices();
      } else {
        const result = await res.json();
        alert(result.error || 'Failed to delete');
      }
    } catch (err) {
      console.error('Delete error:', err);
    }
  };

  const resetForm = () => {
    setForm({
      id: null,
      service_name: '',
      description: '',
      price: '',
      availability: 1,
      stock: 0,
      image_url: ''
    });
    setImage(null);
    setEditing(false);
  };

  return (
    <div className="waterspa-admin">
      <h2><IoWaterSharp style={{ marginRight: '8px' }} /> Water Spa Services Admin</h2>

      <input
        type="text"
        placeholder="Search services..."
        value={searchTerm}
        onChange={handleSearchChange}
        className="search-input"
        style={{ marginBottom: '15px', padding: '8px', width: '100%', maxWidth: '400px' }}
      />

      {loading ? (
        <p>Loading services...</p>
      ) : filteredServices.length === 0 ? (
        <p>No services found.</p>
      ) : (
        <table className="service-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Service Name</th>
              <th>Description</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Image</th>
              <th>Availability</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredServices.map((service) => (
              <tr key={service.id}>
                <td>{service.id}</td>
                <td>{service.service_name}</td>
                <td>{service.description}</td>
                <td>₱{parseFloat(service.price).toFixed(2)}</td>
                <td>{service.stock}</td>
                <td>
                  <img
                    src={service.image_url 
                      ? `http://localhost:3001/uploads/${service.image_url}`
                      : 'https://via.placeholder.com/100x80'}
                    alt={service.service_name}
                    width="100"
                    height="80"
                  />
                </td>
                <td>
                  <span className={service.availability === 1 ? 'available' : 'unavailable'}>
                    {service.availability === 1 ? 'Available' : 'Unavailable'}
                  </span>
                </td>
                <td>
                  <button onClick={() => handleEdit(service)}>Edit</button>
                  <button onClick={() => handleDelete(service.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <h3>{editing ? 'Edit Water Spa Service' : 'Add New Water Spa Service'}</h3>
      <form className="service-form" onSubmit={handleSubmit}>
        <input
          type="text"
          name="service_name"
          placeholder="Service Name"
          value={form.service_name}
          onChange={handleInputChange}
          required
        />
        <textarea
          name="description"
          placeholder="Description"
          value={form.description}
          onChange={handleInputChange}
        />
        <input
          type="number"
          name="price"
          placeholder="Price"
          value={form.price}
          onChange={handleInputChange}
          required
        />
        <input
          type="number"
          name="stock"
          placeholder="Stock"
          value={form.stock}
          onChange={handleInputChange}
          required
        />
        <input
          type="file"
          accept="image/*"
          onChange={(e) => setImage(e.target.files[0])} // ✅ browse image
        />
        <select name="availability" value={form.availability} onChange={handleInputChange}>
          <option value={1}>Available</option>
          <option value={0}>Unavailable</option>
        </select>

        <button type="submit">{editing ? 'Update Service' : 'Add Service'}</button>
        {editing && (
          <button type="button" onClick={resetForm} style={{ marginLeft: '10px' }}>
            Cancel
          </button>
        )}
      </form>
    </div>
  );
}

export default WaterSpaAdmin;
