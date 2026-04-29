import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Video, History, Settings } from 'lucide-react';
import { useRecording } from '../../contexts/RecordingContext';
import { useState } from 'react';
import Dialog from '../ui/Dialog';
import { motion } from 'framer-motion';

const navItems = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/live', label: 'Live', icon: Video },
  { path: '/history', label: 'History', icon: History },
  { path: '/settings', label: 'Settings', icon: Settings },
];

export default function MobileNav() {
  const { isRecordingGlobal, setIsRecordingGlobal } = useRecording();
  const navigate = useNavigate();
  
  const [showWarning, setShowWarning] = useState(false);
  const [pendingNavPath, setPendingNavPath] = useState(null);

  const handleNavClick = (e, path) => {
    if (isRecordingGlobal) {
      e.preventDefault();
      setPendingNavPath(path);
      setShowWarning(true);
    }
  };

  const confirmNavigation = () => {
    setIsRecordingGlobal(false);
    setShowWarning(false);
    if (pendingNavPath) {
      navigate(pendingNavPath);
    }
  };

  return (
    <>
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-bg-surface/95 backdrop-blur-lg border-t border-border-main z-50 px-2 pb-safe">
      <div className="flex justify-between items-center h-14">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            onClick={(e) => handleNavClick(e, item.path)}
            className={({ isActive }) =>
              `relative flex flex-col items-center justify-center w-full h-full gap-0.5 transition-colors ${
                isActive 
                  ? 'text-primary' 
                  : 'text-text-muted'
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.div 
                    layoutId="mobile-active"
                    className="absolute -top-px w-8 h-0.5 bg-primary rounded-b-full"
                  />
                )}
                <item.icon size={18} strokeWidth={isActive ? 2.5 : 2} />
                <span className="text-[10px] font-medium">{item.label}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>

      {/* ─── Navigation Warning Dialog ─── */}
      <Dialog
        isOpen={showWarning}
        onClose={() => setShowWarning(false)}
        title="Active Session"
        type="warning"
        actions={
          <>
            <button 
              onClick={() => setShowWarning(false)}
              className="px-4 py-2 text-sm font-medium text-text-main hover:bg-bg-surface border border-transparent hover:border-border-main rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button 
              onClick={confirmNavigation}
              className="px-4 py-2 text-sm font-medium text-white bg-amber-600 hover:bg-amber-700 dark:bg-amber-500 dark:hover:bg-amber-600 rounded-xl transition-colors"
            >
              Leave Session
            </button>
          </>
        }
      >
        <p className="text-sm text-text-muted">
          You are currently recording a live session. Navigating away will <strong className="text-text-main">end the tracking</strong>. Are you sure you want to leave?
        </p>
      </Dialog>
    </>
  );
}
