import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './App.css';
import './style/StyleComponent';

// Admin va User sahifalari
import Adminmain from './pages/admin/adminmain/Adminmain';
import AdminLogin from './pages/admin/login/Login'; // <-- Login sahifasi
import Usermain from './pages/user/usermain/Usermain';

// ==========================================
// PROTECTED ROUTE (ROUTE GUARD) COMPONENT
// ==========================================
const ProtectedRoute = ({ children }) => {
  // LocalStorage orqali admin tizimga kirgan-girmaganini tekshiramiz
  const isAuthenticated = localStorage.getItem('isAdminAuthenticated') === 'true';

  if (!isAuthenticated) {
    // Agar login qilmagan bo'lsa, login sahifasiga qaytaradi
    return <Navigate to="/admin/login" replace />;
  }

  return children;
};

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    // Sahifa yangilanganda ham login holatini saqlab qolish
    const authStatus = localStorage.getItem('isAdminAuthenticated') === 'true';
    setIsAuthenticated(authStatus);
  }, []);

  const handleLoginSuccess = () => {
    localStorage.setItem('isAdminAuthenticated', 'true');
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('isAdminAuthenticated');
    setIsAuthenticated(false);
  };

  return (
    <div className="App">
      <ToastContainer autoClose={2000} />

      <Routes>
        {/* User yo'li (Asosiy sahifa) */}
        <Route path="/" element={<Usermain />} />

        {/* Admin Login yo'li */}
        <Route 
          path="/admin/login" 
          element={
            isAuthenticated ? (
              <Navigate to="/admin" replace />
            ) : (
              <AdminLogin onLogin={handleLoginSuccess} />
            )
          } 
        />

        {/* Admin yo'li (PROTECTED / HIMOYALANGAN) */}
        <Route 
          path="/admin/*" 
          element={
            <ProtectedRoute>
              <Adminmain onLogout={handleLogout} />
            </ProtectedRoute>
          } 
        />

        {/* Noto'g'ri manzil kiritilsa Bosh sahifaga yo'naltirish */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

export default App;