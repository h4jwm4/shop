import axios from 'axios';
import { describe, it, expect, vi, beforeEach } from 'vitest';

import { 
    getSweets, 
    purchaseSweet, 
    createSweet 
} from '../sweetApi'; // Ensure all functions are imported

// Mock the Axios library
vi.mock('axios');

const BASE_URL = 'http://localhost:3000/api/sweets';

// Define mock sweets data for consistency
const mockSweets = [
  { _id: 's1', name: 'Chocolate Bar', countInStock: 10, price: 5.00 },
  { _id: 's2', name: 'Gummy Bears', countInStock: 0, price: 2.50 },
];

beforeEach(() => {
    // Crucial step: Clear all mock history before each test
    axios.get.mockClear();
    axios.post.mockClear();
    
    // Set up default responses to prevent other tests from crashing
    axios.get.mockResolvedValue({ data: mockSweets });
    axios.post.mockResolvedValue({ data: {} });
});


describe('sweetApi', () => {

    // --- 1. EXISTING TEST CASE (Example: Fetch all sweets) ---
    // Note: You should have a test for purchaseSweet here too.
    it('should successfully fetch all sweets from the public endpoint', async () => {
        const result = await getSweets();
        expect(axios.get).toHaveBeenCalledWith(BASE_URL);
        expect(result).toEqual(mockSweets);
    });
    
    // --- 2. SEARCH QUERY TEST (Was outside, moved inside) ---
    it('should fetch sweets using a search query parameter', async () => {
        const mockQuery = 'choc';
        const mockFilteredSweets = [
            { _id: 's1', name: 'Chocolate Bar', countInStock: 10, price: 5.00 },
        ];
        
        // Mock the backend response for the filtered data for this specific test
        axios.get.mockResolvedValue({ data: mockFilteredSweets });
        
        const result = await getSweets(mockQuery); 

        // Verify the correct endpoint was called with the query parameter
        expect(axios.get).toHaveBeenCalledWith(
            `${BASE_URL}?search=choc`
        );
        expect(result).toEqual(mockFilteredSweets);
    });

    // --- 3. NEW CREATION TEST (Consolidated and Corrected) ---
    // You had this test defined twice, we'll keep the one with the correct data structure.
    it('should successfully call the creation endpoint with admin authorization', async () => {
        
        const newSweetData = { _id: 's4', name: 'New Candy', price: 2.00, countInStock: 50 };
        const sweetDetails = { name: 'New Candy', price: 2.00, countInStock: 50 };
        const token = 'admin-token-123';

        // Mock axios to return the new sweet data specifically for THIS test
        axios.post.mockResolvedValue({ data: { sweet: newSweetData } }); 

        const result = await createSweet(sweetDetails, token);

        // **CRITICAL FIX:** Ensure the assertion includes the "Content-Type" header 
        // because your implementation explicitly sends it.
        expect(axios.post).toHaveBeenCalledWith(
            BASE_URL, 
            sweetDetails,
            { headers: { 
                'Content-Type': 'application/json', // <-- THIS WAS THE MISSING KEY
                'Authorization': `Bearer ${token}` 
            } }
        );
        
        expect(result).toEqual(newSweetData);
    });
    
});