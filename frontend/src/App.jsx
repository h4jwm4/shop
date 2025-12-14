import React from 'react';
import { Routes, Route } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import RegistrationPage from './pages/RegistrationPage'; // <-- Import new page
import HomePage from './pages/HomePage';

function App() {
  return (
    <div className="App">
      {/* Header/Navigation would go here */}
      <Routes>
        <Route path="/" element={<HomePage />} /> {/* <-- New Home Route */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegistrationPage />} />
        {/* Define protected routes here later */}
      </Routes>
    </div>
  );
}
export default App;