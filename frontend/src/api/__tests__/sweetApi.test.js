import axios from 'axios';

// Mock the Axios library
vi.mock('axios');

// Define mock sweets data for consistency
const mockSweets = [
  { _id: 's1', name: 'Chocolate Bar', countInStock: 10, price: 5.00 },
  { _id: 's2', name: 'Gummy Bears', countInStock: 0, price: 2.50 },
];

describe('sweetApi', () => {
  // Test Case 1: Fetch all sweets
  it('should successfully fetch all sweets from the public endpoint', async () => {
    // Mock the backend response for GET /api/sweets
    axios.get.mockResolvedValue({ data: mockSweets });

    // The function call will fail (RED) because getSweets is undefined
    const { getSweets } = await import('../sweetApi'); 
    
    const result = await getSweets();

    // Verify correct endpoint was called (using port 3000)
    expect(axios.get).toHaveBeenCalledWith('http://localhost:3000/api/sweets');
    expect(result).toEqual(mockSweets);
  });
  
  // Test Case 2: Purchase a sweet (requires Authorization header)
  it('should successfully call the purchase endpoint with authorization', async () => {
    const mockToken = 'user-jwt-token-abc';
    const sweetId = 's1';
    
    // Set up mock purchase success response
    axios.post.mockResolvedValue({ data: { message: 'Purchase successful', newCount: 9 } });

    // The function call will fail (RED) because purchaseSweet is undefined
    const { purchaseSweet } = await import('../sweetApi'); 

    const result = await purchaseSweet(sweetId, mockToken);

    // Verify correct endpoint was called (using port 3000)
    expect(axios.post).toHaveBeenCalledWith(
        `http://localhost:3000/api/sweets/${sweetId}/purchase`,
        {}, // Request body is empty for a simple purchase
        { headers: { Authorization: `Bearer ${mockToken}` } } // Check for auth header
    );
    expect(result.newCount).toBe(9);
  });
});


it('should fetch sweets using a search query parameter', async () => {
    const mockQuery = 'choc';
    const mockFilteredSweets = [
        { _id: 's1', name: 'Chocolate Bar', countInStock: 10, price: 5.00 },
    ];
    
    // Mock the backend response for the filtered data
    axios.get.mockResolvedValue({ data: mockFilteredSweets });

    // Ensure we are testing the updated getSweets function
    const { getSweets } = await import('../sweetApi'); 
    
    // Function call will fail (RED) if getSweets doesn't accept a parameter
    const result = await getSweets(mockQuery); 

    // Verify the correct endpoint was called with the query parameter
    expect(axios.get).toHaveBeenCalledWith(
        'http://localhost:3000/api/sweets?search=choc'
    );
    expect(result).toEqual(mockFilteredSweets);
});