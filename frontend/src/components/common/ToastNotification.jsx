import React from 'react';
import { IconClose } from './Icons';

function ToastTireEmblem({ variant }) {
  if (variant === 'auth-error' || variant === 'warning') {
    return (
      <div className="kb-toast-emblem is-error" aria-hidden="true">
        <span className="kb-toast-pulse-ring" />
        <svg viewBox="0 0 36 36" className="kb-toast-svg">
          <circle cx="18" cy="18" r="15" className="kb-toast-err-circle" />
          <line x1="18" y1="10.5" x2="18" y2="20" className="kb-toast-err-mark" />
          <circle cx="18" cy="24.5" r="1.4" className="kb-toast-err-dot" />
        </svg>
      </div>
    );
  }

  return (
    <div className={`kb-toast-emblem ${variant === 'auth-success' ? 'is-hero' : 'is-success'}`} aria-hidden="true">
      <svg viewBox="0 0 40 40" className="kb-toast-svg kb-toast-wheel-svg">
        {/* Outer rotating tire ring */}
        <g className="kb-wheel-spin-slow">
          <circle cx="20" cy="20" r="17" className="kb-tire-rim-track" />
          <circle cx="20" cy="20" r="17" className="kb-tire-rim-arc" />
        </g>
        {/* Inner check badge */}
        <circle cx="20" cy="20" r="12" className="kb-toast-ok-core" />
        <path d="M14.5 20.5 L18.3 24.3 L25.8 16.5" className="kb-toast-ok-check" />
      </svg>
    </div>
  );
}

export default function ToastNotification({ toast, onDismiss, inSystem = false }) {
  if (!toast) return null;

  const variant = toast.type || 'success';
  const durationMs = toast.duration || 4200;
  const isCompact = !toast.message;

  return (
    <div
      key={toast.id}
      role={variant === 'auth-error' || variant === 'warning' ? 'alert' : 'status'}
      aria-live="polite"
      className={`kb-toast-card is-${variant} ${inSystem ? 'in-system' : 'in-landing'} ${
        isCompact ? 'is-compact' : ''
      }`}
      style={{ '--kb-toast-duration': `${durationMs}ms` }}
    >
      <div className="kb-toast-glow" aria-hidden="true" />
      <ToastTireEmblem variant={variant} />

      <div className="kb-toast-body">
        <div className="kb-toast-head">
          {toast.title && <strong className="kb-toast-title">{toast.title}</strong>}
          {toast.badge && <span className="kb-toast-badge">{toast.badge}</span>}
        </div>
        {toast.message && <p className="kb-toast-msg">{toast.message}</p>}
      </div>

      {onDismiss && (
        <button
          type="button"
          className="kb-toast-close"
          onClick={onDismiss}
          aria-label="Tutup notifikasi"
        >
          <IconClose size={14} />
        </button>
      )}

      <div className="kb-toast-progress-track" aria-hidden="true">
        <span className="kb-toast-progress-bar" />
      </div>
    </div>
  );
}
