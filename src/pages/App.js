import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/common/Navbar';
import ProtectedRoute from './components/common/ProtectedRoute';
import Home from './pages/Home';
import EmployeeForm from './pages/EmployeeForm';
import Success from './pages/Success';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import EmployeeDetail from './pages/EmployeeDetail';
import Analytics from './pages/Analytics';
import './index.css';


export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="*" element={
            <>
              <Navbar />
              <Routes>
                <Route path="/"        element={<Home />} />
                <Route path="/form"    element={<EmployeeForm />} />
                <Route path="/success" element={<Success />} />
                <Route path="/admin/dashboard"    element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
                <Route path="/admin/analytics"    element={<ProtectedRoute><Analytics /></ProtectedRoute>} />
                <Route path="/admin/employee/:id" element={<ProtectedRoute><EmployeeDetail /></ProtectedRoute>} />
              </Routes>
            </>
          } />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}