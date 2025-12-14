import React, { useState, useEffect } from 'react';
import { getSweets, purchaseSweet } from '../api/sweetApi';
import { useAuth } from '../context/AuthContext';
// import SearchBar from '../components/SearchBar'; // Future implementation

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

  const { user } = useAuth();
  const userToken = user?.token;

  useEffect(() => {
    const fetchSweets = async () => {
      try {
        const data = await getSweets();
        setSweets(data);
      } catch (err) {
        setError('Failed to load sweet catalog.');
      } finally {
        setLoading(false);
      }
    };
    fetchSweets();
  }, []);

  // Handler for purchase action
  const handlePurchase = async (sweetId, token) => {
    try {
      const { newCount } = await purchaseSweet(sweetId, token);
      
      // Optimistically update local state on success
      setSweets(prevSweets => 
        prevSweets.map(sweet => 
          sweet._id === sweetId ? { ...sweet, countInStock: newCount } : sweet
        )
      );
      // Optional: Display success notification
    } catch (err) {
      setError(err.response?.data?.msg || 'Purchase failed.');
    }
  };

  if (loading) return <div>Loading sweets...</div>;
  if (error) return <div className="error-message">{error}</div>;

  return (
    <div className="homepage-container">
      <h1>Welcome to the Sweet Shop!</h1>
      {/* <SearchBar onSearch={handleSearch} /> */}
      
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