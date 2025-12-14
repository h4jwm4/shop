import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest'; // Import all necessary globals
import LoginPage from '../LoginPage';

// ----------------------------------------------------------------------
// 1. Define MOCK IMPLEMENTATIONS (functions that will be called)
// ----------------------------------------------------------------------

const mockLogin = vi.fn();
const mockNavigate = vi.fn();

// ----------------------------------------------------------------------
// 2. Perform all vi.mock calls (these are hoisted)
//    NOTE: The useAuth mock now defines the hook directly in the factory
// ----------------------------------------------------------------------

// Mock the AuthContext
// This factory function is run when the test imports the mocked module
vi.mock('../../context/AuthContext', () => ({ 
    useAuth: () => ({ // Define the hook implementation directly here
        user: null,
        login: mockLogin,
        loading: false,
        isAdmin: false,
        logout: vi.fn(),
        register: vi.fn(),
    })
}));

// Mock react-router-dom's useNavigate and Link
vi.mock('react-router-dom', async (importOriginal) => {
    const actual = await importOriginal();
    return {
        ...actual,
        useNavigate: () => mockNavigate,
        Link: (props) => <a {...props} href={props.to} />, 
    };
});


// ----------------------------------------------------------------------
// 3. Start the Test Suite
// ----------------------------------------------------------------------

describe('LoginPage', () => {
  // Ensure we clear mocks before each test
  beforeEach(() => {
    mockLogin.mockClear();
    mockNavigate.mockClear();
  });

  it('should call login function with correct credentials upon form submission and navigate', async () => {
    render(<LoginPage />);

    const emailInput = screen.getByLabelText(/email/i);
    const passwordInput = screen.getByLabelText(/password/i);
    const submitButton = screen.getByRole('button', { name: /log in/i });

    // 1. Simulate user typing
    fireEvent.change(emailInput, { target: { value: 'test@admin.com' } });
    fireEvent.change(passwordInput, { target: { value: 'adminpass' } });

    // 2. Simulate form submission
    fireEvent.click(submitButton);

    // 3. Verify the login function was called with the correct data
    await waitFor(() => {
        expect(mockLogin).toHaveBeenCalledTimes(1);
        expect(mockLogin).toHaveBeenCalledWith('test@admin.com', 'adminpass');
    });

    // 4. Verify navigation to the homepage
    await waitFor(() => {
        expect(mockNavigate).toHaveBeenCalledWith('/');
    });
  });
});