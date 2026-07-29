import { useEffect } from 'react';
import { CheckCircle } from 'lucide-react';
import styles from './Toast.module.css';

interface ToastProps {
  message: string;
  visible: boolean;
  onHide: () => void;
}

export function Toast({ message, visible, onHide }: ToastProps) {
  useEffect(() => {
    if (visible) {
      const timer = setTimeout(onHide, 2500);
      return () => clearTimeout(timer);
    }
  }, [visible, onHide]);

  if (!visible) return null;

  return (
    <div className={styles.toast}>
      <CheckCircle size={20} className={styles.icon} />
      <span>{message}</span>
    </div>
  );
}
