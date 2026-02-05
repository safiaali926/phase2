import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';

type ToastType = 'success' | 'error' | 'info' | 'warning';

interface ToastProps {
  message: string;
  type: ToastType;
  isVisible: boolean;
  onClose: () => void;
  duration?: number;
}

const Toast: React.FC<ToastProps> = ({ message, type, isVisible, onClose, duration = 5000 }) => {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (isVisible) {
      setShow(true);
      const timer = setTimeout(() => {
        setShow(false);
        // Give time for animation to complete before fully hiding
        setTimeout(() => onClose(), 300);
      }, duration);

      return () => clearTimeout(timer);
    }
  }, [isVisible, duration, onClose]);

  if (!show) return null;

  const typeStyles = {
    success: 'bg-green-500 text-white',
    error: 'bg-red-500 text-white',
    info: 'bg-blue-500 text-white',
    warning: 'bg-yellow-500 text-white',
  };

  return (
    <div className="fixed top-4 right-4 z-50">
      <div
        className={`flex items-center p-4 rounded-lg shadow-lg transform transition-transform duration-300 ${
          show ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'
        } ${typeStyles[type]}`}
      >
        <span className="mr-2">{message}</span>
        <button
          onClick={onClose}
          className="ml-2 focus:outline-none"
          aria-label="Close"
        >
          <X className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
};

export { Toast };