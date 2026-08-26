/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router';
import { AuthProvider, useAuth } from './context/AuthContext';
import { DataProvider } from './context/DataContext';
import { Layout } from './components/Layout';
import { Login } from './pages/Login';
import { StaffPortal } from './pages/StaffPortal';
import { DirectorDashboard } from './pages/DirectorDashboard';

import { Report } from './pages/Report';
import { AdminDashboard } from './pages/AdminDashboard';
import { ExternalBrowserRedirect } from './components/ExternalBrowserRedirect';

const ProtectedRoute = ({ children, allowedRole }: { children: React.ReactNode, allowedRole?: 'staff' | 'director' | 'admin' }) => {
  const { user } = useAuth();
  
  if (!user) return <Navigate to="/login" replace />;
  if (allowedRole && user.role !== allowedRole) {
    return <Navigate to={user.role === 'admin' ? '/admin' : user.role === 'director' ? '/director' : '/staff'} replace />;
  }
  
  return <>{children}</>;
};

function AppRoutes() {
  const { user } = useAuth();
  
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<Layout />}>
        <Route 
          path="/admin" 
          element={
            <ProtectedRoute allowedRole="admin">
              <AdminDashboard />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/staff" 
          element={
            <ProtectedRoute allowedRole="staff">
              <StaffPortal />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/director" 
          element={
            <ProtectedRoute allowedRole="director">
              <DirectorDashboard />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/report" 
          element={
            <ProtectedRoute>
              <Report />
            </ProtectedRoute>
          } 
        />
      </Route>
      <Route 
        path="*" 
        element={<Navigate to={user ? (user.role === 'admin' ? '/admin' : user.role === 'director' ? '/director' : '/staff') : '/login'} replace />} 
      />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <DataProvider>
          <ExternalBrowserRedirect />
          <AppRoutes />
        </DataProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
