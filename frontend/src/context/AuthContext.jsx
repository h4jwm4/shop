import React, { createContext, useState, useContext, useEffect } from 'react';
import { loginUser, registerUser } from '../api/authApi'; 
import { jwtDecode } from 'jwt-decode'; // You will need to install this package

// Install the decoder: npm install jwt-decode

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load user from local storage on initial load
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
        // Decode token to get user info if needed, or simply store the token
        try {
            const decoded = jwtDecode(token);
            setUser({ 
                id: decoded.id, 
                name: decoded.name, 
                email: decoded.email, 
                isAdmin: decoded.isAdmin,
                token 
            });
        } catch (error) {
            console.error("Invalid token:", error);
            localStorage.removeItem('token');
        }
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    const data = await loginUser(email, password); // Returns { token, user }
    
    // Store token and set user state
    localStorage.setItem('token', data.token);
    
    // Decode user data from the token payload (assuming your JWT contains user info)
    const decoded = jwtDecode(data.token);
    setUser({ 
        id: decoded.id, 
        name: decoded.name, 
        email: decoded.email, 
        isAdmin: decoded.isAdmin, 
        token: data.token 
    });
  };

  const register = async (name, email, password) => {
    // Similar logic for registration
    const data = await registerUser(name, email, password);
    localStorage.setItem('token', data.token);
    
    const decoded = jwtDecode(data.token);
    setUser({ 
        id: decoded.id, 
        name: decoded.name, 
        email: decoded.email, 
        isAdmin: decoded.isAdmin, 
        token: data.token 
    });
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  const isAdmin = user ? user.isAdmin : false;

  return (
    <AuthContext.Provider value={{ user, loading, isAdmin, login, register, logout }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);