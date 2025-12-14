import React from 'react';
import { Routes, Route } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import RegistrationPage from './pages/RegistrationPage';
import HomePage from './pages/HomePage';
import AdminRoute from './components/AdminRoute';
import AdminDashboard from './pages/AdminDashboard';
import AddSweetPage from './pages/AddSweetPage';

function App() {
  return (
    <div className="App">
      <Routes>
        {/* --- Public Routes (Authentication) --- */}
        <Route path="/login" element={<LoginPage />} />        {/* <--- MISSING ROUTE */}
        <Route path="/register" element={<RegistrationPage />} /> {/* <--- MISSING ROUTE */}
        
        {/* --- Public Routes (Home) --- */}
        <Route path="/" element={<HomePage />} />
        
        {/* Protected Admin Routes */}
        <Route path="/admin" element={<AdminRoute />}>
          <Route index element={<AdminDashboard />} /> 
          <Route path="add" element={<AddSweetPage />} /> 
        </Route>
      </Routes>
    </div>
  );
}

export default App;