import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import MainLayout from '../layouts/MainLayout';

// Page Imports
import Login from '../pages/Login';
import Signup from '../pages/Signup';
import ForgotPassword from '../pages/ForgotPassword';
import ResetPassword from '../pages/ResetPassword';
import Dashboard from '../pages/Dashboard';
import Vendors from '../pages/Vendors';
import RFQs from '../pages/RFQs';
import CompareQuotations from '../pages/CompareQuotations';
import Approvals from '../pages/Approvals';
import PurchaseOrders from '../pages/PurchaseOrders';
import Invoices from '../pages/Invoices';
import AuditLogs from '../pages/AuditLogs';

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      {/* Protected Routes (Wrapped in MainLayout) */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <MainLayout>
              <Dashboard />
            </MainLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/vendors"
        element={
          <ProtectedRoute allowedRoles={['Admin', 'Manager', 'Procurement Officer']}>
            <MainLayout>
              <Vendors />
            </MainLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/rfqs"
        element={
          <ProtectedRoute>
            <MainLayout>
              <RFQs />
            </MainLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/compare/:rfqId"
        element={
          <ProtectedRoute allowedRoles={['Admin', 'Manager', 'Procurement Officer']}>
            <MainLayout>
              <CompareQuotations />
            </MainLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/approvals"
        element={
          <ProtectedRoute allowedRoles={['Admin', 'Manager']}>
            <MainLayout>
              <Approvals />
            </MainLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/purchase-orders"
        element={
          <ProtectedRoute>
            <MainLayout>
              <PurchaseOrders />
            </MainLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/invoices"
        element={
          <ProtectedRoute>
            <MainLayout>
              <Invoices />
            </MainLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/logs"
        element={
          <ProtectedRoute allowedRoles={['Admin']}>
            <MainLayout>
              <AuditLogs />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      {/* Default Catch-all redirecting to Dashboard */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
};

export default AppRoutes;
