import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="relative min-h-screen bg-bg-base flex items-center justify-center font-sans overflow-hidden">
        {/* Glow/Grid background consistent with design.md */}
        <div className="hero-glow"></div>
        <div className="grid-overlay"></div>
        
        {/* Spinner */}
        <div className="relative z-10 flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full border-4 border-t-primary border-border-subtle animate-spin"></div>
          <span className="text-sm font-medium text-text-secondary tracking-wider uppercase animate-pulse">
            Loading Session...
          </span>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default ProtectedRoute;
