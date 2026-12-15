import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useWorkshop } from '../../context/WorkshopContext';
import { assetUrl } from '../../utils/assetUrl';
import {
  IconClose,
  IconUsers,
  IconLock,
  IconEye,
  IconEyeOff,
  IconShield,
  IconArrowRight,
  IconCheck,
  IconAlertTriangle
} from './Icons';

const LOGO_URL = assetUrl('/logo-klinik-ban.png');

const ROLE_PRESETS = [
  {
    id: 'admin',
    label: 'Owner / Admin',
    username: 'admin',
    password: 'admin123',
    icon: IconShield
  },
  {
    id: 'kasir',
    label: 'Kasir POS',
    username: 'kasir',
    password: 'kasir123',
    icon: IconUsers
  }
];

const VERIFY_STEPS = [
  'Memeriksa validitas format kredensial',
  'Mencocokkan identitas & peran bengkel',
  'Menyiapkan sesi Kasir & Inventaris'
];

function AuthWheelVisual({ mode }) {
  if (mode === 'success') {
    return (
      <div className="kb-auth-visual is-success" aria-hidden="true">
        <span className="kb-auth-halo" />
        <span className="kb-auth-halo is-outer" />
        <svg viewBox="0 0 96 96" className="kb-auth-svg">
          <circle cx="48" cy="48" r="42" className="kb-auth-ring-bg" />
          <circle cx="48" cy="48" r="42" className="kb-auth-success-ring" />
          <circle cx="48" cy="48" r="32" className="kb-auth-success-core" />
          <path d="M33 49 L43.5 59.5 L64 38" className="kb-auth-success-check" />
        </svg>
      </div>
    );
  }

  return (
    <div className="kb-auth-visual is-verifying" aria-hidden="true">
      <span className="kb-auth-halo" />
      <svg viewBox="0 0 96 96" className="kb-auth-svg">
        {/* Outer rotating golden-cyan telemetry arc */}
        <g className="kb-wheel-spin-rev">
          <circle cx="48" cy="48" r="43" className="kb-auth-orbit-dashed" />
        </g>
        <g className="kb-wheel-spin-fast">
          <circle cx="48" cy="48" r="39" className="kb-auth-orbit-glow" />
        </g>

        {/* Inner rotating Klinik Ban 5-spoke tire & alloy rim */}
        <g className="kb-wheel-spin-rim">
          <circle cx="48" cy="48" r="29" className="kb-rim-tire" />
          <circle cx="48" cy="48" r="22" className="kb-rim-outer" />
          <line x1="48" y1="26" x2="48" y2="70" className="kb-rim-spoke" />
          <line x1="27" y1="41" x2="69" y2="55" className="kb-rim-spoke" />
          <line x1="35" y1="66" x2="61" y2="30" className="kb-rim-spoke" />
          <circle cx="48" cy="48" r="7" className="kb-rim-hub" />
        </g>
      </svg>
    </div>
  );
}

export default function LoginModal({ isOpen, onClose, onLoginSuccess }) {
  const { loginUser, isBackendConnected, showToast } = useWorkshop();

  const [loginForm, setLoginForm] = useState({ username: 'admin', password: 'admin123' });
  const [touched, setTouched] = useState({ username: false, password: false });
  const [attemptedSubmit, setAttemptedSubmit] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [authPhase, setAuthPhase] = useState('idle'); // 'idle' | 'verifying' | 'success' | 'error'
  const [verifyStep, setVerifyStep] = useState(0);
  const [loginError, setLoginError] = useState('');
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [isShaking, setIsShaking] = useState(false);
  const [verifiedUser, setVerifiedUser] = useState(null);

  const timersRef = useRef([]);

  const clearAllTimers = () => {
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current = [];
  };

  const triggerModalShake = () => {
    setIsShaking(false);
    requestAnimationFrame(() => {
      setIsShaking(true);
    });
    const tShake = setTimeout(() => setIsShaking(false), 520);
    timersRef.current.push(tShake);
  };

  useEffect(() => {
    if (!isOpen) {
      clearAllTimers();
      return undefined;
    }

    setAuthPhase('idle');
    setVerifyStep(0);
    setLoginError('');
    setIsShaking(false);
    setAttemptedSubmit(false);
    setTouched({ username: false, password: false });
    setVerifiedUser(null);

    return () => {
      clearAllTimers();
    };
  }, [isOpen]);

  // Separate Escape listener aligned with live authPhase
  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape' && authPhase !== 'verifying' && authPhase !== 'success' && onClose) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, authPhase, onClose]);

  const fieldValidation = useMemo(() => {
    const rawUser = loginForm.username || '';
    const trimmedUser = rawUser.trim();
    const rawPass = loginForm.password || '';

    let usernameErr = '';
    if (!trimmedUser) usernameErr = 'Username wajib diisi.';
    else if (/\s/.test(trimmedUser)) usernameErr = 'Username tidak boleh memakai spasi.';
    else if (trimmedUser.length < 3) usernameErr = 'Minimal 3 karakter.';

    let passwordErr = '';
    if (!rawPass.trim()) passwordErr = 'Kata sandi wajib diisi.';
    else if (rawPass.trim().length < 6) passwordErr = 'Minimal 6 karakter.';

    return {
      usernameErr,
      passwordErr,
      usernameValid: !usernameErr && trimmedUser.length >= 3,
      passwordValid: !passwordErr && rawPass.trim().length >= 6,
      isFormValid: !usernameErr && !passwordErr
    };
  }, [loginForm]);

  if (!isOpen) return null;

  const isBusy = authPhase === 'verifying' || authPhase === 'success';
  const showUsernameErr = (touched.username || attemptedSubmit) && fieldValidation.usernameErr;
  const showPasswordErr = (touched.password || attemptedSubmit) && fieldValidation.passwordErr;

  const finishEnterSystem = (loggedInUser = null) => {
    clearAllTimers();
    if (onClose) onClose();
    if (onLoginSuccess) onLoginSuccess(loggedInUser || verifiedUser);
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (isBusy) return;

    setAttemptedSubmit(true);
    setTouched({ username: true, password: true });

    if (!fieldValidation.isFormValid) {
      setAuthPhase('error');
      setLoginError('Periksa kembali format username dan kata sandi Anda sebelum melanjutkan.');
      triggerModalShake();
      return;
    }

    clearAllTimers();
    setLoginError('');
    setAuthPhase('verifying');
    setVerifyStep(0);

    const t1 = setTimeout(() => setVerifyStep(1), 280);
    const t2 = setTimeout(() => setVerifyStep(2), 620);
    timersRef.current.push(t1, t2);

    const minDelay = new Promise((resolve) => {
      const tWait = setTimeout(resolve, 1020);
      timersRef.current.push(tWait);
    });

    const [success] = await Promise.all([
      loginUser(loginForm.username, loginForm.password, { silentToast: true }),
      minDelay
    ]);

    if (success) {
      let snapshot = null;
      try {
        const stored = localStorage.getItem('kb_current_user');
        if (stored) snapshot = JSON.parse(stored);
      } catch {
        snapshot = null;
      }

      const resolvedUser = snapshot || {
        name: loginForm.username,
        username: loginForm.username,
        role: loginForm.username.trim().toLowerCase() === 'kasir' ? 'KASIR' : 'ADMIN'
      };

      setVerifiedUser(resolvedUser);
      setAuthPhase('success');

      const tDone = setTimeout(() => {
        finishEnterSystem(resolvedUser);
      }, 1500);
      timersRef.current.push(tDone);
    } else {
      clearAllTimers();
      setFailedAttempts((n) => n + 1);
      setAuthPhase('error');
      triggerModalShake();
      setLoginError('Username atau kata sandi tidak sesuai dengan data akun terdaftar Klinik Ban Langsa.');
      showToast({
        type: 'auth-error',
        title: 'Autentikasi Akun Gagal',
        message: 'Username atau kata sandi tidak cocok. Periksa kembali kredensial akun Klinik Ban Anda.',
        badge: 'Akses Ditolak',
        duration: 4800
      });
    }
  };

  const selectPreset = (preset) => {
    if (isBusy) return;
    setAuthPhase('idle');
    setLoginError('');
    setAttemptedSubmit(false);
    setTouched({ username: true, password: true });
    setLoginForm({ username: preset.username, password: preset.password });
  };

  const verifiedInitials = (verifiedUser?.name || verifiedUser?.username || 'KB')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

  return (
    <div
      className="kb-login-backdrop"
      onClick={() => !isBusy && onClose && onClose()}
      role="dialog"
      aria-modal="true"
      aria-labelledby="kb-login-title"
    >
      <div
        className={`kb-login-modal ${isShaking ? 'is-error-shake' : ''} ${
          authPhase === 'success' ? 'is-auth-success' : ''
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* LEFT SHOWCASE PANEL (BRAND AUTHORITY) */}
        <div className="kb-login-aside">
          <div
            className="kb-login-aside-bg"
            style={{ backgroundImage: `url('${assetUrl('/images/bengkel/mechanics.jpg')}')` }}
            aria-hidden="true"
          />
          <div className="kb-login-aside-overlay" aria-hidden="true" />

          <div className="kb-login-aside-content">
            <img
              src={LOGO_URL}
              alt="Logo Klinik Ban Langsa"
              className="kb-login-logo"
            />

            <div className="kb-login-aside-copy">
              <span className="kb-login-eyebrow">SISTEM OPERASIONAL TERPADU</span>
              <h3>Kelola Bengkel Lebih Cepat, Rapi &amp; Akurat.</h3>
              <ul className="kb-login-highlights">
                <li>
                  <IconCheck size={14} />
                  <span>Kasir POS &amp; Struk Digital</span>
                </li>
                <li>
                  <IconCheck size={14} />
                  <span>Kontrol Stok Ban &amp; Oli Real-Time</span>
                </li>
                <li>
                  <IconCheck size={14} />
                  <span>Laporan Penjualan &amp; Riwayat Servis</span>
                </li>
              </ul>
            </div>

            <div className="kb-login-status-pill">
              <span className={`kb-login-dot ${isBackendConnected ? 'online' : 'ready'}`} />
              <span>{isBackendConnected ? 'Server Terhubung' : 'Siap Digunakan'}</span>
            </div>
          </div>
        </div>

        {/* RIGHT FORM / AUTHENTICATION STAGE PANEL */}
        <div className="kb-login-form-pane">
          {!isBusy && (
            <button
              type="button"
              className="kb-login-close"
              onClick={onClose}
              aria-label="Tutup jendela login"
            >
              <IconClose size={18} />
            </button>
          )}

          {/* PHASE: VERIFYING CREDENTIALS ANIMATION */}
          {authPhase === 'verifying' && (
            <div className="kb-auth-stage" aria-live="polite">
              <AuthWheelVisual mode="verifying" />

              <div className="kb-auth-stage-copy">
                <span className="kb-auth-kicker">VALIDASI KEAMANAN KLINIK BAN</span>
                <h3>Memverifikasi Akun Anda...</h3>
                <p>Sedang memeriksa kredensial dan hak akses ruang kerja.</p>
              </div>

              <div className="kb-verify-checklist">
                {VERIFY_STEPS.map((label, idx) => {
                  const statusClass =
                    verifyStep > idx ? 'is-done' : verifyStep === idx ? 'is-active' : 'is-pending';
                  return (
                    <div key={label} className={`kb-verify-step ${statusClass}`}>
                      <span className="kb-verify-dot">
                        {verifyStep > idx ? <IconCheck size={12} /> : idx + 1}
                      </span>
                      <span>{label}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* PHASE: LOGIN SUCCESS CELEBRATION STAGE */}
          {authPhase === 'success' && (
            <div className="kb-auth-stage is-success" aria-live="polite">
              <AuthWheelVisual mode="success" />

              <div className="kb-auth-stage-copy">
                <span className="kb-auth-kicker is-emerald">OTENTIKASI BERHASIL</span>
                <h3>Selamat Datang Kembali!</h3>
                <p>Validasi berhasil. Memasuki ruang kerja operasional bengkel.</p>
              </div>

              <div className="kb-verified-user-box">
                <div className="kb-verified-avatar">
                  <span>{verifiedInitials}</span>
                  <span className="kb-verified-online-dot" />
                </div>
                <div className="kb-verified-meta">
                  <strong>{verifiedUser?.name || verifiedUser?.username}</strong>
                  <div className="kb-verified-badges">
                    <span className="kb-verified-role">
                      {verifiedUser?.role === 'ADMIN' ? 'Owner / Admin' : verifiedUser?.role || 'Staf'}
                    </span>
                    <span className="kb-verified-conn">
                      {isBackendConnected ? 'Server Online' : 'Sesi Tervalidasi'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="kb-auth-redirect-bar" aria-hidden="true">
                <span className="kb-auth-redirect-fill" />
              </div>

              <button
                type="button"
                className="kb-auth-enter-now"
                onClick={() => finishEnterSystem(verifiedUser)}
              >
                <span>Masuk ke Sistem Sekarang</span>
                <IconArrowRight size={16} />
              </button>
            </div>
          )}

          {/* PHASE: IDLE / ERROR LOGIN FORM */}
          {(authPhase === 'idle' || authPhase === 'error') && (
            <>
              <div className="kb-login-header">
                <span className="kb-login-kicker">PORTAL INTERNAL KLINIK BAN</span>
                <h2 id="kb-login-title">Masuk ke Sistem</h2>
                <p>Akses dashboard sesuai peran akun bengkel Anda.</p>
              </div>

              {/* Role Switcher Pills */}
              <div className="kb-role-switcher" role="group" aria-label="Pilih peran cepat">
                {ROLE_PRESETS.map((preset) => {
                  const IconComp = preset.icon;
                  const isActive = loginForm.username.trim().toLowerCase() === preset.username;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      className={`kb-role-pill ${isActive ? 'active' : ''}`}
                      onClick={() => selectPreset(preset)}
                    >
                      <IconComp size={15} />
                      <span>{preset.label}</span>
                    </button>
                  );
                })}
              </div>

              <form onSubmit={handleLoginSubmit} className="kb-login-form" noValidate>
                {loginError && (
                  <div className="kb-login-error-card" role="alert">
                    <div className="kb-err-beacon" aria-hidden="true">
                      <span className="kb-err-beacon-ring" />
                      <IconAlertTriangle size={16} />
                    </div>
                    <div className="kb-err-content">
                      <div className="kb-err-title-row">
                        <strong>Validasi Akun Gagal</strong>
                        {failedAttempts > 0 && (
                          <span className="kb-err-attempt-pill">Percobaan ke-{failedAttempts}</span>
                        )}
                      </div>
                      <p>{loginError}</p>
                      <div className="kb-err-recovery">
                        <button
                          type="button"
                          className="kb-err-quick-btn"
                          onClick={() => selectPreset(ROLE_PRESETS[0])}
                        >
                          Pakai Akun Owner
                        </button>
                        <button
                          type="button"
                          className="kb-err-quick-btn"
                          onClick={() => selectPreset(ROLE_PRESETS[1])}
                        >
                          Pakai Akun Kasir
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                <div className="kb-field-group">
                  <label htmlFor="kb-login-username">Username</label>
                  <div className={`kb-input-wrap ${showUsernameErr ? 'is-invalid' : ''}`}>
                    <span className="kb-input-icon">
                      <IconUsers size={17} />
                    </span>
                    <input
                      id="kb-login-username"
                      type="text"
                      autoComplete="username"
                      placeholder="Masukkan username..."
                      value={loginForm.username}
                      onBlur={() => setTouched((t) => ({ ...t, username: true }))}
                      onChange={(e) => {
                        if (authPhase === 'error') setAuthPhase('idle');
                        setLoginError('');
                        setLoginForm({ ...loginForm, username: e.target.value });
                      }}
                    />
                  </div>
                  {showUsernameErr && (
                    <span className="kb-field-msg is-error">{fieldValidation.usernameErr}</span>
                  )}
                </div>

                <div className="kb-field-group">
                  <label htmlFor="kb-login-password">Kata Sandi</label>
                  <div className={`kb-input-wrap ${showPasswordErr ? 'is-invalid' : ''}`}>
                    <span className="kb-input-icon">
                      <IconLock size={17} />
                    </span>
                    <input
                      id="kb-login-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      placeholder="Masukkan kata sandi..."
                      value={loginForm.password}
                      onBlur={() => setTouched((t) => ({ ...t, password: true }))}
                      onChange={(e) => {
                        if (authPhase === 'error') setAuthPhase('idle');
                        setLoginError('');
                        setLoginForm({ ...loginForm, password: e.target.value });
                      }}
                    />
                    <button
                      type="button"
                      className="kb-password-toggle"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                    >
                      {showPassword ? <IconEyeOff size={17} /> : <IconEye size={17} />}
                    </button>
                  </div>
                  {showPasswordErr && (
                    <span className="kb-field-msg is-error">{fieldValidation.passwordErr}</span>
                  )}
                </div>

                <button type="submit" className="kb-login-submit">
                  <span>Masuk</span>
                </button>
              </form>

              <div className="kb-login-footer">
                <span>Klinik Ban Langsa · Jl. Jenderal Ahmad Yani</span>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
