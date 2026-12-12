import React from 'react';
import { useToast } from '../context/ToastContext';
import { SafeFlightIcon, CrashAlertIcon, TelemetryPulseIcon, CloseIcon } from './Icons';

const ToastContainer = () => {
  const { toasts, dismissToast } = useToast();

  if (toasts.length === 0) return null;

  const iconForType = (type) => {
    if (type === 'success') return <SafeFlightIcon size={16} />;
    if (type === 'error') return <CrashAlertIcon size={16} />;
    return <TelemetryPulseIcon size={16} />;
  };

  return (
    <div className="toast-viewport" aria-live="polite" aria-relevant="additions removals">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role={toast.type === 'error' ? 'alert' : 'status'}
          className={`toast-item tone-${toast.type} ${toast.exiting ? 'exiting' : ''}`}
        >
          <span className="toast-icon" aria-hidden="true">
            {iconForType(toast.type)}
          </span>
          <div className="toast-body">
            {toast.title && <div className="toast-title">{toast.title}</div>}
            {toast.message && <div className="toast-message">{toast.message}</div>}
          </div>
          <button
            type="button"
            className="toast-close"
            onClick={() => dismissToast(toast.id)}
            aria-label="Dismiss notification"
          >
            <CloseIcon size={14} />
          </button>
        </div>
      ))}
    </div>
  );
};

export default ToastContainer;
