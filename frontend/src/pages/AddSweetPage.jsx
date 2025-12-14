import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createSweet } from '../api/sweetApi';
import { useAuth } from '../context/AuthContext';

const AddSweetPage = () => {
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    countInStock: '',
  });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    // Ensure price and countInStock are treated as numbers
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: name === 'price' || name === 'countInStock' ? Number(value) : value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    if (!user || !user.token) {
        setError('Authorization failed. Please log in as an administrator.');
        setLoading(false);
        return;
    }

    try {
      // API call to create the sweet
      await createSweet(formData, user.token); 
      
      alert(`Successfully added sweet: ${formData.name}`);
      
      // Redirect back to the Admin Dashboard after success
      navigate('/admin'); 

    } catch (err) {
      // Capture detailed error message from backend validation (status 400)
      const errorMsg = err.response?.data?.msg || 'Failed to create sweet. Check inputs.';
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="add-sweet-container">
      <h1>Add New Sweet Product</h1>
      
      <form onSubmit={handleSubmit} className="form-container">
        {/* Name Input */}
        <div>
          <label htmlFor="name">Name</label>
          <input
            id="name"
            name="name"
            type="text"
            value={formData.name}
            onChange={handleChange}
            required
          />
        </div>
        
        {/* Price Input */}
        <div>
          <label htmlFor="price">Price ($)</label>
          <input
            id="price"
            name="price"
            type="number"
            value={formData.price}
            onChange={handleChange}
            min="0.01"
            step="0.01"
            required
          />
        </div>
        
        {/* Stock Input */}
        <div>
          <label htmlFor="countInStock">Quantity In Stock</label>
          <input
            id="countInStock"
            name="countInStock"
            type="number"
            value={formData.countInStock}
            onChange={handleChange}
            min="0"
            required
          />
        </div>
        
        {error && <p className="error-message" data-testid="error-message">{error}</p>}
        
        <button type="submit" disabled={loading}>
          {loading ? 'Adding...' : 'Create Sweet'}
        </button>
      </form>
    </div>
  );
};

export default AddSweetPage;