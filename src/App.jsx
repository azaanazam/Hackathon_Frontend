import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import './index.css';

// Components
import Navbar from './components/common/Navbar';
import ProtectedRoute from './components/common/ProtectedRoute';
import Loading from './components/common/Loading';
import Login from './components/auth/Login';
import Register from './components/auth/Register';
import Dashboard from './components/dashboard/Dashboard';
import AssetList from './components/assets/AssetList';
import AssetForm from './components/assets/AssetForm';
import AssetDetail from './components/assets/AssetDetail';
import IssueList from './components/issues/IssueList';
import IssueForm from './components/issues/IssueForm';
import IssueDetail from './components/issues/IssueDetail';
import PublicAsset from './components/public/PublicAsset';

function AppRoutes() {
  const { loading } = useAuth();
  
  if (loading) return <Loading />;

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/public/asset/:code" element={<PublicAsset />} />
      
      {/* Protected Routes */}
      <Route path="/" element={<Navigate to="/dashboard" />} />
      <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      
      <Route path="/assets" element={<ProtectedRoute><AssetList /></ProtectedRoute>} />
      <Route path="/assets/new" element={<ProtectedRoute adminOnly><AssetForm /></ProtectedRoute>} />
      <Route path="/assets/:id" element={<ProtectedRoute><AssetDetail /></ProtectedRoute>} />
      <Route path="/assets/:id/edit" element={<ProtectedRoute adminOnly><AssetForm /></ProtectedRoute>} />
      
      <Route path="/issues" element={<ProtectedRoute><IssueList /></ProtectedRoute>} />
      <Route path="/issues/new" element={<ProtectedRoute><IssueForm /></ProtectedRoute>} />
      <Route path="/issues/:id" element={<ProtectedRoute><IssueDetail /></ProtectedRoute>} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster 
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#363636',
              color: '#fff',
            },
          }}
        />
        <Navbar />
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;