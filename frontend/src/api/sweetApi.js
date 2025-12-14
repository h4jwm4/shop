import axios from 'axios';

// Backend port 5000, prefix /api/sweets
const API_URL = 'http://localhost:3000/api/sweets'; 

/**
 * Fetches all available sweets, optionally filtering by search query.
 * @param {string} [searchQuery] - Optional string to filter sweets by name.
 * @returns {Promise<Sweet[]>}
 */
export const getSweets = async (searchQuery = '') => {
  // Construct the URL. If a query exists, append it.
  const url = searchQuery 
    ? `${API_URL}?search=${searchQuery}` 
    : API_URL;
    
  const response = await axios.get(url);
  return response.data;
};

/**
 * Calls the purchase endpoint to decrease stock.
 * @param {string} sweetId 
 * @param {string} token - User's JWT for authorization
 * @returns {Promise<{message: string, newCount: number}>}
 */
export const purchaseSweet = async (sweetId, token) => {
  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
  // POST request to /api/sweets/:id/purchase
  const response = await axios.post(`${API_URL}/${sweetId}/purchase`, {}, config);
  return response.data;
};

