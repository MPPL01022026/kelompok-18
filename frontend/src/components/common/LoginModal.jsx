import React, { useState } from 'react';
import { useWorkshop } from '../../context/WorkshopContext';
import { IconClose } from './Icons';

export default function LoginModal({ isOpen, onClose, onLoginSuccess }) {
  const {
    loginUser,
    isBackendConnected
  } = useWorkshop();

  const [loginForm, setLoginForm] = useState({ username: 'admin', password: 'admin123' });
  const [loginLoading, setLoginLoading] = useState(false);

  if (!isOpen) return null;

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoginLoading(true);
    const success = await loginUser(loginForm.username, loginForm.password);
    setLoginLoading(false);
    if (success) {
      if (onClose) onClose();
      if (onLoginSuccess) onLoginSuccess();
    }
  };

  const fillCredentials = (username, password) => {
    setLoginForm({ username, password });
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-card modal-login">
        <div className="modal-header">
          <div className="modal-header-title">
            <h2>Login Sistem Klinik Ban Langsa</h2>
            <span className="modal-subtitle">Otentikasi Akun &amp; Hak Akses Pengguna</span>
          </div>
          <button
            type="button"
            className="btn-close"
            onClick={onClose}
            title="Tutup Modal"
          >
            <IconClose size={20} />
          </button>
        </div>

        <form onSubmit={handleLoginSubmit} className="modal-form">
          {/* Server Connection Status Banner */}
          <div className={`login-connection-status ${isBackendConnected ? 'online' : 'standalone'}`}>
            <div className="conn-dot" />
            <div className="conn-info">
              <strong>{isBackendConnected ? 'Backend Database REST API Aktif (Port 5000)' : 'Mode Standalone Aktif (Backend Offline)'}</strong>
              <span>{isBackendConnected ? 'Otentikasi divalidasi langsung ke database server SQLite/PostgreSQL.' : 'Login demo otomatis terverifikasi tanpa memerlukan server backend.'}</span>
            </div>
          </div>

          {/* Quick Select Buttons */}
          <div className="quick-creds-container">
            <span className="quick-creds-title">Pilih Akun Demo (Sprint 2.5):</span>
            <div className="quick-creds-buttons">
              <button
                type="button"
                className={`btn-quick-fill ${loginForm.username === 'admin' ? 'active' : ''}`}
                onClick={() => fillCredentials('admin', 'admin123')}
              >
                👑 Pemilik (admin)
              </button>
              <button
                type="button"
                className={`btn-quick-fill ${loginForm.username === 'kasir' ? 'active' : ''}`}
                onClick={() => fillCredentials('kasir', 'kasir123')}
              >
                🏷️ Kasir (kasir)
              </button>
            </div>
          </div>

          <div className="form-group">
            <label>Username</label>
            <input
              type="text"
              required
              placeholder="Masukkan username (admin / kasir)..."
              value={loginForm.username}
              onChange={(e) => setLoginForm({ ...loginForm, username: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              required
              placeholder="Masukkan password..."
              value={loginForm.password}
              onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
            />
          </div>

          <div className="modal-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={onClose}
            >
              Batal
            </button>
            <button type="submit" className="btn-primary" disabled={loginLoading}>
              {loginLoading ? 'Memeriksa Kredensial...' : 'Masuk Sekarang →'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
