import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import SearchBar from '../SearchBar'; // This import will fail (RED)

describe('SearchBar', () => {
  it('should call the onSearch handler with the input value on form submission', () => {
    const mockOnSearch = vi.fn();
    render(<SearchBar onSearch={mockOnSearch} />);

    const searchInput = screen.getByPlaceholderText(/search sweets by name/i);
    const searchButton = screen.getByRole('button', { name: /search/i });

    // 1. Simulate user input
    fireEvent.change(searchInput, { target: { value: 'gummy' } });

    // 2. Simulate form submission (e.g., clicking the button)
    fireEvent.click(searchButton);

    // 3. Verify the handler was called with the correct query
    expect(mockOnSearch).toHaveBeenCalledTimes(1);
    expect(mockOnSearch).toHaveBeenCalledWith('gummy');
  });
  
  it('should reset the search input after successful submission', () => {
    const mockOnSearch = vi.fn();
    render(<SearchBar onSearch={mockOnSearch} />);

    const searchInput = screen.getByPlaceholderText(/search sweets by name/i);
    const searchButton = screen.getByRole('button', { name: /search/i });

    fireEvent.change(searchInput, { target: { value: 'fudge' } });
    expect(searchInput.value).toBe('fudge');

    fireEvent.click(searchButton);

    // Verify input is cleared after submission (assuming we want this UX)
    expect(searchInput.value).toBe('');
  });
});