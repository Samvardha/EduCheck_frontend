import { NavLink, useNavigate } from 'react-router-dom';
import { useTheme } from '../../contexts/ThemeContext';
import { useRecording } from '../../contexts/RecordingContext';
import { useState } from 'react';
import Dialog from '../ui/Dialog';
import { 
  LayoutDashboard, 
  Video, 
  History, 
  Settings as SettingsIcon,
  Moon, 
  Sun,
  LogOut
} from 'lucide-react';
import { motion } from 'framer-motion';

const navItems = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/live', label: 'Live Session', icon: Video },
  { path: '/history', label: 'History', icon: History },
  { path: '/settings', label: 'Settings', icon: SettingsIcon },
];

export default function Sidebar() {
  const { theme, toggleTheme } = useTheme();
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
    setIsRecordingGlobal(false); // Clear recording state to allow navigation
    setShowWarning(false);
    if (pendingNavPath) {
      navigate(pendingNavPath);
    }
  };

  return (
    <>
      <aside className="w-[260px] bg-bg-surface border-r border-border-main h-screen sticky top-0 hidden lg:flex flex-col z-40">
      
      {/* ─── Brand Header ─── */}
      <div className="px-6 h-16 flex items-center gap-3 border-b border-border-main shrink-0">
        <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-white shadow-sm">
          <span className="font-bold text-sm leading-none">E</span>
        </div>
        <div>
          <h1 className="text-base font-bold text-text-main tracking-tight">
            EduCheck
          </h1>
          <p className="text-[10px] text-text-muted font-medium uppercase tracking-widest">AI Monitor</p>
        </div>
      </div>

      {/* ─── Navigation ─── */}
      <nav className="flex-1 py-5 px-3 space-y-1 overflow-y-auto">
        <p className="px-3 mb-2 text-[10px] font-semibold text-text-muted uppercase tracking-widest">Menu</p>
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            onClick={(e) => handleNavClick(e, item.path)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm relative overflow-hidden transition-colors duration-200 ${
                isActive
                  ? 'text-primary font-semibold bg-primary/8 dark:bg-primary/10'
                  : 'text-text-muted hover:text-text-main hover:bg-bg-subtle font-medium'
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.div 
                    layoutId="active-nav"
                    className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 bg-primary rounded-r-full"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  />
                )}
                <item.icon 
                  size={18} 
                  strokeWidth={isActive ? 2.5 : 2}
                  className="transition-colors"
                />
                <span className="tracking-wide">{item.label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* ─── User Profile Footer ─── */}
      <div className="p-3 border-t border-border-main shrink-0">
        <div className="flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-bg-subtle transition-colors">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-full bg-linear-to-br from-primary to-secondary flex items-center justify-center shrink-0 text-white text-xs font-bold shadow-sm">
              S
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-text-main leading-tight truncate pr-1">Samvardha Khandwe</p>
              <p className="text-[10px] text-text-muted font-medium">Admin</p>
            </div>
          </div>
          <button
            onClick={(e) => toggleTheme(e)}
            className="p-1.5 rounded-lg text-text-muted hover:text-primary hover:bg-bg-subtle transition-colors"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        </div>
      </div>
    </aside>
      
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
