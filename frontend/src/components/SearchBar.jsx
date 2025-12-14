import React, { useState } from 'react';

const SearchBar = ({ onSearch }) => {
  const [query, setQuery] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSearch) {
      // Pass the current query up to the parent component (HomePage)
      onSearch(query.trim()); 
      // Clear the local input state
      setQuery('');
    }
  };

  return (
    <form className="search-bar" onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Search sweets by name..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        aria-label="Search sweets"
      />
      <button type="submit">
        Search
      </button>
      {/* We can add a Clear button here later if needed */}
    </form>
  );
};

export default SearchBar;