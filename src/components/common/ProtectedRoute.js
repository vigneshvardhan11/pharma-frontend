import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function ProtectedRoute({ children }) {
  const { admin, loading } = useAuth();

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
      <div style={{ color: '#94a3b8', fontSize: 14 }}>Loading...</div>
    </div>
  );

  if (!admin) return <Navigate to="/admin/login" replace />;
  return children;
}
