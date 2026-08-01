import React, { useEffect } from 'react';
import { useAppStore } from '../../store/appStore';
import { CheckCircle2, AlertTriangle, XCircle, Info, ShieldAlert, X } from 'lucide-react';

export function ToastNotification() {
  const { notifications, removeNotification } = useAppStore();

  if (!notifications || notifications.length === 0) return null;

  return (
    <div style={{
      position: 'fixed',
      bottom: '24px',
      right: '24px',
      zIndex: 9999,
      display: 'flex',
      flexDirection: 'column',
      gap: '12px',
      maxWidth: '420px',
      width: 'calc(100vw - 48px)',
      pointerEvents: 'none'
    }}>
      {notifications.slice(0, 5).map((n) => (
        <ToastItem key={n.id} notification={n} onClose={() => removeNotification(n.id)} />
      ))}
    </div>
  );
}

function ToastItem({ notification, onClose }: { notification: any; onClose: () => void }) {
  const type = notification.type || 'info';

  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 6000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const configMap: Record<string, { bg: string; border: string; color: string; icon: any }> = {
    success: {
      bg: 'linear-gradient(135deg, rgba(16, 124, 16, 0.12), rgba(34, 197, 94, 0.05))',
      border: 'rgba(34, 197, 94, 0.4)',
      color: '#107C10',
      icon: CheckCircle2
    },
    warning: {
      bg: 'linear-gradient(135deg, rgba(245, 158, 11, 0.12), rgba(251, 191, 36, 0.05))',
      border: 'rgba(245, 158, 11, 0.4)',
      color: '#d97706',
      icon: AlertTriangle
    },
    error: {
      bg: 'linear-gradient(135deg, rgba(239, 68, 68, 0.12), rgba(248, 113, 113, 0.05))',
      border: 'rgba(239, 68, 68, 0.4)',
      color: '#ef4444',
      icon: XCircle
    },
    azure_503: {
      bg: 'linear-gradient(135deg, rgba(234, 88, 12, 0.15), rgba(249, 115, 22, 0.05))',
      border: 'rgba(234, 88, 12, 0.5)',
      color: '#ea580c',
      icon: ShieldAlert
    },
    info: {
      bg: 'linear-gradient(135deg, rgba(37, 99, 235, 0.12), rgba(96, 165, 250, 0.05))',
      border: 'rgba(37, 99, 235, 0.4)',
      color: '#2563eb',
      icon: Info
    }
  };

  const styleConfig = configMap[type] || configMap.info;
  const Icon = styleConfig.icon;

  return (
    <div style={{
      pointerEvents: 'auto',
      background: 'var(--bg-surface)',
      borderLeft: `4px solid ${styleConfig.color}`,
      borderTop: `1px solid ${styleConfig.border}`,
      borderRight: `1px solid ${styleConfig.border}`,
      borderBottom: `1px solid ${styleConfig.border}`,
      borderRadius: '12px',
      padding: '14px 16px',
      boxShadow: '0 10px 30px -5px rgba(0, 0, 0, 0.15)',
      backdropFilter: 'blur(16px)',
      display: 'flex',
      alignItems: 'flex-start',
      gap: '12px',
      animation: 'slideInRight 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
      position: 'relative',
      overflow: 'hidden'
    }}>
      <div style={{
        color: styleConfig.color,
        marginTop: '2px',
        flexShrink: 0
      }}>
        <Icon size={20} />
      </div>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontSize: '0.875rem',
          fontWeight: 700,
          color: 'var(--text-primary)',
          marginBottom: '2px'
        }}>
          {notification.title || 'System Notification'}
        </div>
        <div style={{
          fontSize: '0.825rem',
          color: 'var(--text-secondary)',
          lineHeight: 1.4,
          wordBreak: 'break-word'
        }}>
          {notification.message}
        </div>
        {notification.timestamp && (
          <div style={{
            fontSize: '0.7rem',
            color: 'var(--text-tertiary)',
            marginTop: '6px'
          }}>
            {new Date(notification.timestamp).toLocaleTimeString()}
          </div>
        )}
      </div>

      <button
        onClick={onClose}
        style={{
          color: 'var(--text-tertiary)',
          padding: '2px',
          borderRadius: '4px',
          cursor: 'pointer',
          border: 'none',
          background: 'none',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transition: 'color 0.15s ease'
        }}
      >
        <X size={16} />
      </button>
    </div>
  );
}
