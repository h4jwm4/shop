import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import RegistrationPage from '../RegistrationPage'; // This import will fail (RED)

// ----------------------------------------------------------------------
// MOCK SETUP
// ----------------------------------------------------------------------

const mockRegister = vi.fn();
const mockNavigate = vi.fn();

// Mock the AuthContext
vi.mock('../../context/AuthContext', () => ({ 
    useAuth: () => ({ 
        user: null,
        login: vi.fn(),
        register: mockRegister, // Provide our mock register function
        loading: false,
    })
}));

// Mock react-router-dom hooks
vi.mock('react-router-dom', async (importOriginal) => {
    const actual = await importOriginal();
    return {
        ...actual,
        useNavigate: () => mockNavigate,
        Link: (props) => <a {...props} href={props.to} />, 
    };
});

// ----------------------------------------------------------------------
// TEST SUITE
// ----------------------------------------------------------------------

it('should display an error message if registration fails', async () => {
      // Reset the mock implementation for this test
      mockRegister.mockImplementationOnce(() => {
          return Promise.reject({ 
              response: { data: { msg: 'Email already in use.' } } 
          });
      });

      render(<RegistrationPage />);

      // Identify all required fields
      const nameInput = screen.getByLabelText(/name/i);
      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/password/i);
      const submitButton = screen.getByRole('button', { name: /register/i });
      
      // *** FIX: Must fill out all required fields for the form to submit properly ***
      fireEvent.change(nameInput, { target: { value: 'Test User' } });
      fireEvent.change(emailInput, { target: { value: 'bad@test.com' } });
      fireEvent.change(passwordInput, { target: { value: 'password123' } });

      fireEvent.click(submitButton);

      // Verify error message is displayed (using findByText is often more robust for asynchronous content than waitFor + getByText)
      const errorMessage = await screen.findByText(/email already in use/i);
      
      expect(errorMessage).toBeInTheDocument();
      // Ensure navigation was NOT called
      expect(mockNavigate).not.toHaveBeenCalled();
  });