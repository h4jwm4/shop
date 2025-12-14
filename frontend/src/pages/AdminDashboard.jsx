import React from 'react';
import { Link } from 'react-router-dom';

const AdminDashboard = () => {
  return (
    <div className="admin-dashboard">
      <h2>Admin Dashboard Content</h2>
      <p>Here you will manage the sweet catalog (Add, Edit, Delete).</p>
      
      <div className="admin-actions">
          {/* Link to the new AddSweetPage */}
          <Link to="/admin/add" className="button-link">
             <button>Add New Sweet</button> 
          </Link>
          {/* We will load a list of current sweets here later */}
      </div>
    </div>
  );
};

export default AdminDashboard;