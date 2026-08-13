import React, { useState } from 'react';
import { FaUserShield, FaEnvelope, FaLock, FaSignInAlt, FaSpinner } from 'react-icons/fa';
import { toast } from 'react-toastify';
import './login.css';

const AdminLogin = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!email || !password) {
      toast.error("Iltimos, barcha maydonlarni to'ldiring!");
      return;
    }

    setLoading(true);

    // Login tekshiruvi
    setTimeout(() => {
      if (email === 'admin@gmail.com' && password === 'admin123') {
        toast.success("Tizimga muvaffaqiyatli kirdingiz!");
        if (onLogin) onLogin(); 
      } else {
        toast.error("Login yoki parol noto'g'ri!");
      }
      setLoading(false);
    }, 1200);
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <div className="icon-circle">
            <FaUserShield className="header-icon" />
          </div>
          <h2>Admin Panel</h2>
          <p>Boshqaruv paneliga kirish</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          <div className="input-group">
            <label>Elektron pochta (yoki Login)</label>
            <div className="input-wrapper">
              <FaEnvelope className="input-icon" />
              <input 
                type="text" 
                placeholder="admin@gmail.com" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div className="input-group">
            <label>Parol</label>
            <div className="input-wrapper">
              <FaLock className="input-icon" />
              <input 
                type="password" 
                placeholder="••••••••" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <button type="submit" className="btn-login" disabled={loading}>
            {loading ? (
              <>
                <FaSpinner className="spinner-icon" /> Kirilmoqda...
              </>
            ) : (
              <>
                <FaSignInAlt className="btn-icon" /> Tizimga kirish
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AdminLogin;