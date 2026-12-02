import React, { useEffect } from 'react';
import { CheckCircle2, AlertCircle, Info, Bell, X } from 'lucide-react';

export const Toast = ({
  message,
  type = 'success',
  onClose,
  duration = 3500,
  actionLabel = '',
  onAction = null,
}) => {
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => {
      onClose();
    }, duration);
    return () => clearTimeout(timer);
  }, [message, duration, onClose]);

  if (!message) return null;

  const icons = {
    success: <CheckCircle2 size={20} color="#fff200" />,
    error: <AlertCircle size={20} color="#ff3355" />,
    info: <Info size={20} color="#06b6d4" />,
    notification: <Bell size={20} color="#fff200" />,
  };

  return (
    <div
      style={{
        position: 'fixed',
        bottom: '24px',
        right: '24px',
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        background: '#09090b',
        color: '#ffffff',
        padding: '0.9rem 1.35rem',
        borderRadius: '14px',
        boxShadow: '0 15px 40px rgba(0, 0, 0, 0.9), 0 0 20px rgba(255, 242, 0, 0.15)',
        border: type === 'notification' ? '1.5px solid #fff200' : '1.5px solid rgba(255, 242, 0, 0.4)',
        animation: 'slideUp 0.3s ease-out',
        maxWidth: 'min(460px, calc(100vw - 32px))',
      }}
    >
      <div style={{ flexShrink: 0 }}>{icons[type] || icons.info}</div>
      <span style={{ fontSize: '0.9rem', fontWeight: 600, lineHeight: 1.4 }}>{message}</span>
      {actionLabel && onAction && (
        <button
          onClick={() => {
            onAction();
            onClose();
          }}
          className="btn btn-primary btn-sm"
          style={{ padding: '0.3rem 0.7rem', fontSize: '0.76rem', flexShrink: 0 }}
        >
          {actionLabel}
        </button>
      )}
      <button
        onClick={onClose}
        style={{
          background: 'none',
          border: 'none',
          color: '#a1a1aa',
          cursor: 'pointer',
          padding: '2px',
          marginLeft: 'auto',
          display: 'flex',
          alignItems: 'center',
          flexShrink: 0,
        }}
      >
        <X size={16} />
      </button>
    </div>
  );
};
