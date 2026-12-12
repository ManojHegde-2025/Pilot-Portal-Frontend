import React, { createContext, useContext, useState, useCallback, useRef, useEffect } from 'react';

const ToastContext = createContext(null);

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);
  const timersRef = useRef(new Map());

  const dismissToast = useCallback((id) => {
    const timer = timersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.map((t) => (t.id === id ? { ...t, exiting: true } : t)));
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 180);
  }, []);

  const showToast = useCallback(
    ({ type = 'info', title, message, duration = 4000 }) => {
      const dedupeKey = `${type}:${title || ''}:${message || ''}`;
      let createdId = null;

      setToasts((prev) => {
        const alreadyActive = prev.some(
          (item) => !item.exiting && item.dedupeKey === dedupeKey
        );
        if (alreadyActive) return prev;

        createdId = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        const next = [
          ...prev.slice(-3),
          { id: createdId, dedupeKey, type, title, message, exiting: false },
        ];
        return next;
      });

      if (createdId && duration > 0) {
        const timer = setTimeout(() => {
          dismissToast(createdId);
        }, duration);
        timersRef.current.set(createdId, timer);
      }

      return createdId;
    },
    [dismissToast]
  );

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timer) => clearTimeout(timer));
      timers.clear();
    };
  }, []);

  return (
    <ToastContext.Provider value={{ toasts, showToast, dismissToast }}>
      {children}
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};
