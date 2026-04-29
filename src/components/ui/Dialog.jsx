import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { useEffect } from 'react';

export default function Dialog({ 
  isOpen, 
  onClose, 
  title, 
  children, 
  actions,
  type = 'default',
  preventClose = false
}) {
  // Lock body scroll when dialog is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget && !preventClose) {
      onClose();
    }
  };

  const getHeaderStyle = () => {
    switch(type) {
      case 'warning': return 'text-amber-600 dark:text-amber-500';
      case 'danger': return 'text-red-600 dark:text-red-500';
      default: return 'text-text-main';
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={handleBackdropClick}
          />
          
          {/* Dialog Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="relative w-full max-w-md bg-bg-surface border border-border-main rounded-2xl shadow-xl overflow-hidden flex flex-col max-h-[90vh]"
          >
            {/* Header */}
            <div className="px-6 py-4 border-b border-border-main flex items-center justify-between shrink-0">
              <h2 className={`text-lg font-bold tracking-tight ${getHeaderStyle()}`}>
                {title}
              </h2>
              {!preventClose && (
                <button 
                  onClick={onClose}
                  className="p-1.5 rounded-lg text-text-muted hover:text-text-main hover:bg-bg-subtle transition-colors"
                >
                  <X size={18} />
                </button>
              )}
            </div>

            {/* Content */}
            <div className="px-6 py-5 overflow-y-auto">
              {children}
            </div>

            {/* Actions / Footer */}
            {actions && (
              <div className="px-6 py-4 bg-bg-subtle border-t border-border-main flex items-center justify-end gap-3 shrink-0">
                {actions}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
