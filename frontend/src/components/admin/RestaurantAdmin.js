import { MdMenuBook } from "react-icons/md";
import React, { useEffect, useState, useRef } from 'react';
import './RestaurantAdmin.css';

const RestaurantAdmin = () => {
  const [dishes, setDishes] = useState([]);
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    dish_name: '',
    description: '',
    price: '',
    availability: true,
    imageFile: null,
    imagePreview: '',
    category: '',
  });

  const [editId, setEditId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const formRef = useRef(null);

  // Fetch all dishes
  const fetchDishes = async () => {
    try {
      const res = await fetch('http://localhost:3001/api/restaurantadmin');
      const data = await res.json();
      setDishes(data);
      setLoading(false);
    } catch (err) {
      console.error('Failed to fetch dishes:', err);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDishes();
  }, []);

  // Handle form input changes
  const handleChange = (e) => {
    const { name, value, type, checked, files } = e.target;

    if (type === 'file') {
      const file = files[0];
      setForm(prev => ({
        ...prev,
        imageFile: file,
        imagePreview: file ? URL.createObjectURL(file) : prev.imagePreview,
      }));
    } else {
      setForm(prev => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : value,
      }));
    }
  };

  // Add or update dish
  const handleAddDish = async (e) => {
    e.preventDefault();

    const priceNum = Number(parseFloat(form.price).toFixed(2));
    if (isNaN(priceNum) || priceNum < 0) {
      alert('Please enter a valid positive price.');
      return;
    }

    if (!form.category) {
      alert('Please select a category.');
      return;
    }

    const formData = new FormData();
    formData.append('dish_name', form.dish_name);
    formData.append('description', form.description);
    formData.append('price', priceNum);
    formData.append('availability', form.availability ? 1 : 0);
    formData.append('category', form.category);

    if (form.imageFile) {
      formData.append('image', form.imageFile); 
    } else if (editId && form.imagePreview) {
      formData.append('image_urls', form.imagePreview);
    }

    try {
      let res;
      if (editId) {
        res = await fetch(`http://localhost:3001/api/restaurantadmin/${editId}`, {
          method: 'PUT',
          body: formData,
        });
      } else {
        res = await fetch('http://localhost:3001/api/restaurantadmin', {
          method: 'POST',
          body: formData,
        });
      }

      if (res.ok) {
        alert(editId ? 'Dish updated!' : 'Dish added!');
        resetForm();
        fetchDishes();
      } else {
        alert('Failed to save dish');
      }
    } catch (err) {
      alert('Error saving dish');
      console.error(err);
    }
  };

  // Delete dish
  const handleDeleteDish = async (id) => {
    if (!window.confirm('Are you sure you want to delete this dish?')) return;

    try {
      const res = await fetch(`http://localhost:3001/api/restaurantadmin/${id}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        alert('Dish deleted!');
        if (editId === id) resetForm();
        fetchDishes();
      } else {
        alert('Failed to delete dish');
      }
    } catch (err) {
      alert('Error deleting dish');
      console.error(err);
    }
  };

  // Edit dish
  const handleEditDish = (dish) => {
    setEditId(dish.id);
    setForm({
      dish_name: dish.dish_name,
      description: dish.description,
      price: dish.price,
      availability: dish.availability === 1 || dish.availability === true,
      imageFile: null,
      imagePreview: dish.image_urls
        ? (dish.image_urls.startsWith('http')
            ? dish.image_urls
            : `http://localhost:3001/uploads/${dish.image_urls}`)
        : '',
      category: dish.category || '',
    });

    if (formRef.current) {
      formRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleCancelEdit = () => resetForm();

  const resetForm = () => {
    setEditId(null);
    setForm({
      dish_name: '',
      description: '',
      price: '',
      availability: true,
      imageFile: null,
      imagePreview: '',
      category: '',
    });
  };

  return (
    <div className="restaurant-admin">
      <h2>
        <MdMenuBook style={{ verticalAlign: 'middle', marginRight: '8px' }} />
        Restaurant Menu Management
      </h2>

      {loading ? (
        <p>Loading dishes...</p>
      ) : dishes.length === 0 ? (
        <p>No dishes found.</p>
      ) : (
        <>
          <div className="search-container">
            <input
              type="text"
              placeholder="Search dishes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>

          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Dish Name</th>
                <th>Description</th>
                <th>Category</th>
                <th>Price</th>
                <th>Availability</th>
                <th>Image</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {dishes
                .filter(d => d.dish_name.toLowerCase().includes(searchTerm.toLowerCase()))
                .map(dish => (
                  <tr key={dish.id}>
                    <td>{dish.id}</td>
                    <td>{dish.dish_name}</td>
                    <td>{dish.description}</td>
                    <td>{dish.category || '-'}</td>
                    <td>₱{Number(dish.price).toFixed(2)}</td>
                    <td>{dish.availability ? 'Available' : 'Not Available'}</td>
                    <td>
                      {dish.image_urls ? (
                        <img
                          src={
                            dish.image_urls.startsWith('http')
                              ? dish.image_urls
                              : `http://localhost:3001/uploads/${dish.image_urls}`
                          }
                          alt={dish.dish_name}
                          style={{ width: '80px', height: '60px', objectFit: 'cover' }}
                        />
                      ) : (
                        'No Image'
                      )}
                    </td>
                    <td>
                      <button onClick={() => handleEditDish(dish)}>Edit</button>
                      <button onClick={() => handleDeleteDish(dish.id)}>Delete</button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </>
      )}

      <h3>{editId ? 'Edit Dish' : 'Add New Dish'}</h3>
      <form ref={formRef} onSubmit={handleAddDish} className="restaurant-form">
        <input
          type="text"
          name="dish_name"
          placeholder="Dish Name"
          value={form.dish_name}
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
        <select
          name="category"
          value={form.category}
          onChange={handleChange}
          required
        >
          <option value="">Select Category</option>
          <option value="Cocktails">Cocktails</option>
          <option value="Chicken">Chicken</option>
          <option value="Pork">Pork</option>
          <option value="Seafood">Seafood</option>
          <option value="Desserts">Desserts</option>
          <option value="Vegetarian">Vegetarian</option>
        </select>
        <br />
        <input
          type="number"
          step="0.01"
          name="price"
          placeholder="Price"
          value={form.price}
          onChange={handleChange}
          required
          min="0"
        />
        <br />
        <label>
          <input
            type="checkbox"
            name="availability"
            checked={form.availability}
            onChange={handleChange}
          />{' '}
          Available
        </label>
        <br />
        <input type="file" name="imageFile" accept="image/*" onChange={handleChange} />
        {form.imagePreview && (
          <div style={{ marginTop: '10px' }}>
            <img
              src={form.imagePreview}
              alt="Preview"
              style={{ width: '120px', height: '90px', objectFit: 'cover' }}
            />
          </div>
        )}
        <br />
        <button type="submit">{editId ? 'Update Dish' : 'Add Dish'}</button>
        {editId && (
          <button type="button" className="cancel-btn" onClick={handleCancelEdit}>
            Cancel
          </button>
        )}
      </form>
    </div>
  );
};

export default RestaurantAdmin;
