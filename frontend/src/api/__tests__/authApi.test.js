import { loginUser } from '../authApi'; 
import axios from 'axios';

// vi is now globally available
vi.mock('axios'); 

describe('authApi', () => {
  it('should successfully log in a user and return the token', async () => {
    // Mock the successful API response structure from the backend
    const mockUser = { email: 'test@example.com', token: 'mock-jwt-token-123' };
    axios.post.mockResolvedValue({ data: mockUser });

    const email = 'test@example.com';
    const password = 'password123';

    const expectedUrl = 'http://localhost:3000/api/auth/login'; 

    const result = await loginUser(email, password);

    expect(axios.post).toHaveBeenCalledWith(
      expectedUrl, 
      { email, password }
    );
    expect(result).toEqual(mockUser);
  });
});