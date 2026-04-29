import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Play, Clock, TrendingUp, Users, Lightbulb, ChevronRight, ArrowUpRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { SessionAPI } from '../services/api';
import { Skeleton } from 'boneyard-js/react';

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.06 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 400, damping: 28 } }
};

export default function Home() {
  const navigate = useNavigate();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [className, setClassName] = useState('');
  const [globalStats, setGlobalStats] = useState({
    totalClasses: 0,
    totalDuration: 0,
    avgStudents: 0,
    insightsGenerated: 0
  });

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const sessionRes = await SessionAPI.getSessions(5, 0);
        if (sessionRes.success) setSessions(sessionRes.sessions);
      } catch (err) {
        console.error("Failed to fetch sessions", err);
      }

      try {
        const statsRes = await SessionAPI.getGlobalStats();
        if (statsRes.success) setGlobalStats(statsRes);
      } catch (err) {
        // Stats are optional — silently fail
        console.warn("Stats unavailable", err);
      }

      setLoading(false);
    };
    fetchData();
  }, []);

  const handleStartSession = (e) => {
    e.preventDefault();
    if (className.trim()) {
      navigate(`/live?class=${encodeURIComponent(className)}`);
    }
  };

  const stats = [
    { 
      label: 'Total Time', 
      value: `${Math.floor(globalStats.totalDuration / 3600)}h ${Math.floor((globalStats.totalDuration % 3600) / 60)}m`, 
      icon: Clock, 
      color: 'text-blue-600 dark:text-blue-400',
      bg: 'bg-blue-50 dark:bg-blue-500/10'
    },
    { 
      label: 'Avg. Students', 
      value: globalStats.avgStudents, 
      icon: Users, 
      color: 'text-emerald-600 dark:text-emerald-400',
      bg: 'bg-emerald-50 dark:bg-emerald-500/10'
    },
    { 
      label: 'Classes', 
      value: globalStats.totalClasses, 
      icon: TrendingUp, 
      color: 'text-violet-600 dark:text-violet-400',
      bg: 'bg-violet-50 dark:bg-violet-500/10'
    },
    { 
      label: 'Insights', 
      value: globalStats.insightsGenerated, 
      icon: Lightbulb, 
      color: 'text-amber-600 dark:text-amber-400',
      bg: 'bg-amber-50 dark:bg-amber-500/10'
    },
  ];

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      exit={{ opacity: 0, transition: { duration: 0.15 } }}
      className="space-y-6"
    >
      {/* ─── Page Header ─── */}
      <motion.div variants={itemVariants}>
        <h1 className="text-2xl lg:text-3xl font-bold text-text-main tracking-tight">
          Dashboard
        </h1>
        <p className="text-text-muted mt-1 text-sm">
          Monitor classroom engagement and track session analytics.
        </p>
      </motion.div>

      {/* ─── KPI Row ─── */}
      <Skeleton name="dashboard-kpis" loading={loading}>
        <motion.div variants={itemVariants} className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
          {stats.map((stat, i) => (
            <div key={i} className="glass-card p-5 group">
              <div className="flex items-center justify-between mb-3">
                <div className={`p-2 rounded-lg ${stat.bg}`}>
                  <stat.icon size={18} strokeWidth={2} className={stat.color} />
                </div>
                <ArrowUpRight size={14} className="text-text-muted opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
              <p className="text-2xl font-bold text-text-main tracking-tight">{stat.value}</p>
              <p className="text-xs font-medium text-text-muted mt-0.5">{stat.label}</p>
            </div>
          ))}
        </motion.div>
      </Skeleton>

      {/* ─── Main Content Grid ─── */}
      <div className="grid lg:grid-cols-5 gap-4 lg:gap-6">
        
        {/* Start Session — Spans 3 cols */}
        <motion.div variants={itemVariants} className="lg:col-span-3">
          <div className="relative overflow-hidden rounded-2xl p-7 lg:p-8 text-white">
            {/* Gradient Background */}
            <div className="absolute inset-0 bg-linear-to-br from-primary via-rose-500 to-secondary dark:from-primary dark:via-rose-400 dark:to-amber-500 z-0"></div>
            
            {/* Subtle pattern overlay */}
            <div className="absolute inset-0 opacity-10 z-0" style={{
              backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)',
              backgroundSize: '24px 24px'
            }}></div>

            <div className="relative z-10">
              <p className="text-white/70 text-xs font-semibold uppercase tracking-widest mb-2">Quick Start</p>
              <h2 className="text-xl lg:text-2xl font-bold mb-2">Start New Session</h2>
              <p className="text-white/80 mb-6 text-sm max-w-md">
                Enter your class name and begin AI-powered attention tracking instantly.
              </p>

              <form onSubmit={handleStartSession} className="flex items-center gap-2 bg-white/15 backdrop-blur-sm rounded-xl p-1.5 pl-4 border border-white/20">
                <input
                  type="text"
                  placeholder="e.g., Computer Science 101"
                  value={className}
                  onChange={(e) => {
                    const val = e.target.value;
                    setClassName(val.charAt(0).toUpperCase() + val.slice(1));
                  }}
                  className="flex-1 bg-transparent border-none outline-none text-white placeholder:text-white/50 text-sm py-2"
                  required
                />
                <button
                  type="submit"
                  className="bg-white text-primary hover:bg-white/90 font-semibold py-2.5 px-5 rounded-lg flex items-center gap-2 transition-all active:scale-[0.98] text-sm shadow-sm"
                >
                  <Play size={15} fill="currentColor" />
                  <span className="hidden sm:inline">Start</span>
                </button>
              </form>
            </div>
          </div>
        </motion.div>

        {/* Recent Sessions — Spans 2 cols */}
        <motion.div variants={itemVariants} className="lg:col-span-2">
          <div className="glass-card h-full flex flex-col">
            <div className="px-5 py-4 border-b border-border-main flex justify-between items-center">
              <h3 className="font-semibold text-sm text-text-main">Recent Sessions</h3>
              <button onClick={() => navigate('/history')} className="text-primary hover:text-primary-hover text-xs font-semibold flex items-center gap-0.5 group">
                View All <ChevronRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>
            <div className="p-2 flex-1 overflow-y-auto custom-scrollbar">
              <Skeleton name="recent-sessions" loading={loading}>
                {sessions.length === 0 ? (
                  <div className="p-6 text-center text-text-muted text-sm">No sessions yet. Start monitoring!</div>
                ) : sessions.map((session, index) => {
                  const totalScore = (session.overallScores || []).reduce((acc, curr) => acc + (curr.score || 0), 0);
                  const avgScore = session.overallScores?.length > 0 ? Math.round(totalScore / session.overallScores.length) : 0;
                  
                  return (
                    <div 
                      key={session.id || index} 
                      onClick={() => navigate(`/analytics?session=${session.id}`)}
                      className="px-3 py-3 flex items-center justify-between hover:bg-bg-subtle rounded-xl transition-colors cursor-pointer group"
                    >
                      <div className="min-w-0">
                        <h4 className="font-medium text-sm text-text-main group-hover:text-primary transition-colors truncate">{session.className || 'Unknown'}</h4>
                        <p className="text-[11px] text-text-muted mt-0.5">{new Date(session.createdAt).toLocaleDateString()} · {Math.floor(session.duration / 60)}m</p>
                      </div>
                      <div className={`text-xs font-bold px-2 py-0.5 rounded-md ${
                        avgScore >= 70 
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400' 
                          : avgScore >= 50 
                            ? 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400' 
                            : 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400'
                      }`}>
                        {avgScore}%
                      </div>
                    </div>
                  );
                })}
              </Skeleton>
            </div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
