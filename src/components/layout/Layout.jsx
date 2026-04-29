import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import MobileNav from './MobileNav';
import { useTheme } from '../../contexts/ThemeContext';
import { Moon, Sun } from 'lucide-react';
import { AnimatePresence } from 'framer-motion';

export default function Layout() {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="flex bg-bg-main min-h-screen text-text-main">
      <Sidebar />
      
      <main className="flex-1 flex flex-col relative w-full lg:w-[calc(100%-260px)] overflow-x-hidden pt-14 lg:pt-0 pb-14 lg:pb-0">
        {/* Mobile Header */}
        <header className="lg:hidden fixed top-0 w-full bg-bg-surface/95 backdrop-blur-lg border-b border-border-main h-14 z-40 px-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 bg-primary rounded-lg flex items-center justify-center text-white">
              <span className="font-bold text-xs">E</span>
            </div>
            <span className="font-bold text-sm text-text-main tracking-tight">EduCheck</span>
          </div>
          <button 
            onClick={(e) => toggleTheme(e)}
            className="p-2 text-text-muted hover:text-primary rounded-lg transition-colors"
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-4 lg:p-8 w-full max-w-7xl mx-auto">
          <AnimatePresence mode="wait">
            <Outlet />
          </AnimatePresence>
        </div>
      </main>

      <MobileNav />
    </div>
  );
}
