import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const AdminRoute = () => {
    const { user, loading } = useAuth();
    
    // Show nothing while loading auth state
    if (loading) {
        return <div>Loading user authentication...</div>; 
    }

    // Check if user is logged in AND is an admin
    // The !!user check handles null/undefined
    if (user && user.isAdmin) {
        // If authenticated and authorized, render the child routes (Outlet)
        return <Outlet />;
    } else {
        // If not authorized, redirect to the login page
        // The state ensures the user is redirected back after successful login
        return <Navigate to="/login" state={{ from: location.pathname }} replace />;
    }
};

export default AdminRoute;