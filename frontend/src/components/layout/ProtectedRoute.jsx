import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';

const ProtectedRoute = ({ allowedRoles }) => {
  const token = localStorage.getItem('token');
  const userRole = localStorage.getItem('role');

  if (!token) return <Navigate to="/login" replace />;

  if (allowedRoles && !allowedRoles.includes(userRole)) {
    const roleRoutes = {
      ADMIN: '/admin/dashboard',
      FACULTY: '/faculty/dashboard',
      STUDENT: '/student/dashboard'
    };
    return <Navigate to={roleRoutes[userRole] || '/login'} replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;