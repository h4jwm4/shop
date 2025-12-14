import React from 'react';
import { Routes, Route } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import RegistrationPage from './pages/RegistrationPage';
import HomePage from './pages/HomePage';

function App() {
  return (
    <div className="App">
      {/* Test 1: Temporarily place visible text outside Routes */}
      <h2>Header is visible</h2>
      
      <Routes>
        <Route path="/" element={<HomePage />} /> {/* <-- This MUST render on / */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegistrationPage />} />
      </Routes>
    </div>
  );
}

export default App;