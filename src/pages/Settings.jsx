import { useState } from 'react';
import { motion } from 'framer-motion';
import { Save, Camera, RotateCcw, Monitor, Shield } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Settings() {
  const [autoSave, setAutoSave] = useState(true);
  const [privacyMode, setPrivacyMode] = useState(false);
  const [anonAnalytics, setAnonAnalytics] = useState(true);
  const [sensitivity, setSensitivity] = useState(5);
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="space-y-6 w-full"
    >
      <div>
        <h1 className="text-2xl lg:text-3xl font-bold text-text-main tracking-tight">Settings</h1>
        <p className="text-text-muted mt-1 text-sm">Configure your monitoring preferences.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {/* General Settings */}
        <div className="glass-card p-5 space-y-5">
          <div className="flex items-center gap-3 pb-4 border-b border-border-main">
            <div className="p-2 bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-lg">
              <Monitor size={18} />
            </div>
            <h2 className="font-semibold text-sm text-text-main">General</h2>
          </div>
          
          <div className="space-y-5">
            <label className="flex items-center justify-between cursor-pointer" onClick={() => setAutoSave(!autoSave)}>
              <div>
                <p className="font-medium text-sm text-text-main">Auto-Save Sessions</p>
                <p className="text-xs text-text-muted mt-0.5">Automatically save session data upon ending.</p>
              </div>
              <div className={`relative inline-block w-10 h-5 rounded-full transition-colors ${autoSave ? 'bg-primary' : 'bg-bg-subtle border border-border-main'}`}>
                <span className={`absolute top-0.5 bg-white w-4 h-4 rounded-full transition-all shadow-sm ${autoSave ? 'left-0.5 transform translate-x-5' : 'left-0.5 dark:bg-text-muted'}`}></span>
              </div>
            </label>

            <div>
              <label className="block text-sm font-medium text-text-main mb-1.5">Data Retention</label>
              <select defaultValue="1 Year" className="w-full bg-bg-subtle border border-border-main rounded-xl px-3.5 py-2.5 text-sm text-text-main outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all">
                <option value="30 Days">30 Days</option>
                <option value="90 Days">90 Days</option>
                <option value="1 Year">1 Year</option>
                <option value="Forever">Forever</option>
              </select>
            </div>
          </div>
        </div>

        {/* Monitoring Settings */}
        <div className="glass-card p-5 space-y-5">
          <div className="flex items-center gap-3 pb-4 border-b border-border-main">
            <div className="p-2 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-lg">
              <Camera size={18} />
            </div>
            <h2 className="font-semibold text-sm text-text-main">Monitoring</h2>
          </div>
          
          <div className="space-y-5">
            <div>
              <div className="flex justify-between mb-2">
                <label className="text-sm font-medium text-text-main">Detection Sensitivity</label>
                <span className="text-primary text-xs font-semibold">Medium</span>
              </div>
              <input 
                type="range" 
                className="w-full h-1.5 bg-bg-subtle rounded-lg appearance-none cursor-pointer accent-primary" 
                min="1" max="10" value={sensitivity} onChange={(e) => setSensitivity(e.target.value)}
              />
            </div>

            <label className="flex items-center justify-between cursor-pointer" onClick={() => setPrivacyMode(!privacyMode)}>
              <div>
                <p className="font-medium text-sm text-text-main">Privacy Mode</p>
                <p className="text-xs text-text-muted mt-0.5">Only record aggregate data, mask faces.</p>
              </div>
              <div className={`relative inline-block w-10 h-5 rounded-full transition-colors ${privacyMode ? 'bg-primary' : 'bg-bg-subtle border border-border-main'}`}>
                <span className={`absolute top-0.5 bg-white w-4 h-4 rounded-full transition-all shadow-sm ${privacyMode ? 'left-0.5 transform translate-x-5' : 'left-0.5 dark:bg-text-muted'}`}></span>
              </div>
            </label>
          </div>
        </div>

        {/* Privacy */}
        <div className="glass-card p-5 space-y-5 md:col-span-2 lg:col-span-1">
          <div className="flex items-center gap-3 pb-4 border-b border-border-main">
            <div className="p-2 bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 rounded-lg">
              <Shield size={18} />
            </div>
            <h2 className="font-semibold text-sm text-text-main">Privacy & Data</h2>
          </div>
          
          <label className="flex items-center justify-between cursor-pointer" onClick={() => setAnonAnalytics(!anonAnalytics)}>
            <div>
              <p className="font-medium text-sm text-text-main">Anonymous Analytics</p>
              <p className="text-xs text-text-muted mt-0.5">Share usage statistics to help improve EduCheck.</p>
            </div>
            <div className={`relative inline-block w-10 h-5 rounded-full transition-colors ${anonAnalytics ? 'bg-primary' : 'bg-bg-subtle border border-border-main'}`}>
              <span className={`absolute top-0.5 bg-white w-4 h-4 rounded-full transition-all shadow-sm ${anonAnalytics ? 'left-0.5 transform translate-x-5' : 'left-0.5 dark:bg-text-muted'}`}></span>
            </div>
          </label>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-end gap-3 pt-2">
        <button 
          onClick={() => toast('Settings reset', { icon: '🔄' })}
          className="px-4 py-2 bg-bg-surface border border-border-main rounded-xl text-sm font-medium text-text-muted hover:text-text-main hover:bg-bg-subtle transition-colors flex items-center gap-2"
        >
          <RotateCcw size={14} /> Reset
        </button>
        <button 
          onClick={() => toast.success('Settings saved successfully')}
          className="px-4 py-2 bg-primary text-white rounded-xl text-sm font-medium hover:bg-primary-hover transition-colors flex items-center gap-2"
        >
          <Save size={14} /> Save Changes
        </button>
      </div>
    </motion.div>
  );
}
