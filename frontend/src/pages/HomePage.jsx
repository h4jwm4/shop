import React, { useState, useEffect, useCallback } from 'react';
import { getSweets, purchaseSweet } from '../api/sweetApi';
import { useAuth } from '../context/AuthContext';
import SearchBar from '../components/SearchBar';

const SweetCard = ({ sweet, handlePurchase, userToken }) => {
  const isInStock = sweet.countInStock > 0;
  
  const handleBtnClick = () => {
    if (isInStock) {
      handlePurchase(sweet._id, userToken);
    }
  };

  return (
    <div className="sweet-card">
      <h3>{sweet.name}</h3>
      <p>Price: ${sweet.price.toFixed(2)}</p>
      <p>Qty: {sweet.countInStock}</p>
      
      <button 
        onClick={handleBtnClick}
        disabled={!isInStock || !userToken}
        data-testid={`purchase-btn-${sweet._id}`} // Used for testing
      >
        {userToken 
          ? isInStock ? 'Purchase' : 'Out of Stock' 
          : 'Log in to Purchase'
        }
      </button>

      {!isInStock && userToken && <p className="out-of-stock-msg">Out of Stock</p>}
    </div>
  );
};

const HomePage = () => {
  const [sweets, setSweets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const { user } = useAuth();
  const userToken = user?.token;

  // Use useCallback to memoize the fetch function, preventing unnecessary re-creation
  const fetchSweets = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // Pass the current search query to the API function
      const data = await getSweets(searchQuery); 
      setSweets(data);
    } catch (err) {
      setError('Failed to load sweet catalog.');
    } finally {
      setLoading(false);
    }
  }, [searchQuery]); // Dependency array: Re-run only when searchQuery changes

  // Run the fetch function on mount AND whenever the search query changes
  useEffect(() => {
    fetchSweets();
  }, [fetchSweets]); // Dependent on the memoized fetchSweets function

  // Handler for purchase action (remains the same)
  const handlePurchase = async (sweetId, token) => {
    // ... existing purchase logic ...
    try {
      const { newCount } = await purchaseSweet(sweetId, token);
      
      setSweets(prevSweets => 
        prevSweets.map(sweet => 
          sweet._id === sweetId ? { ...sweet, countInStock: newCount } : sweet
        )
      );
    } catch (err) {
      setError(err.response?.data?.msg || 'Purchase failed.');
    }
  };

  // Handler for search submission
  const handleSearch = (query) => {
    // When search is performed, update the state, which triggers the useEffect/fetchSweets
    setSearchQuery(query); 
  };
  
  // RENDER LOGIC
  if (loading) return <div>Loading sweets...</div>;
  if (error) return <div className="error-message">{error}</div>;

  return (
    <div className="homepage-container">
      <h1>Welcome to the Sweet Shop!</h1>
      
      <SearchBar onSearch={handleSearch} /> {/* <-- Integrated Search Bar */}
      
      {sweets.length === 0 && searchQuery && (
          <p>No sweets found matching "{searchQuery}".</p>
      )}

      <div className="sweets-grid">
        {sweets.map(sweet => (
          <SweetCard 
            key={sweet._id} 
            sweet={sweet} 
            handlePurchase={handlePurchase} 
            userToken={userToken} 
          />
        ))}
      </div>
    </div>
  );
};

export default HomePage;