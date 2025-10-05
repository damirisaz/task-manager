import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="loading"></div>
      </div>
    );
  }

  if (!user) {
    navigate('/login');
    return null;
  }

  return children;
};

export default ProtectedRoute;
