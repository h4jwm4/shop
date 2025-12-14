import axios from 'axios';

// Backend port 5000, prefix /api/sweets
const API_URL = 'http://localhost:5000/api/sweets'; 

/**
 * Fetches all available sweets.
 * @returns {Promise<Sweet[]>}
 */
export const getSweets = async () => {
  const response = await axios.get(API_URL);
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