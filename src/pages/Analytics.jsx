import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { 
  Share2, Download, Clock, TrendingUp, Users, Zap, 
  BrainCircuit, Sparkles, ArrowLeft, Activity, Target, Lightbulb
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine 
} from 'recharts';
import toast from 'react-hot-toast';
import { SessionAPI, AI_API } from '../services/api';

export default function Analytics() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [sessionId, setSessionId] = useState(searchParams.get('session'));
  const [sessionData, setSessionData] = useState(null);
  
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiReport, setAiReport] = useState(null);

  useEffect(() => {
    const fetchSession = async () => {
      if (!sessionId) {
        try {
          const res = await SessionAPI.getSessions(1, 0);
          if (res.success && res.sessions.length > 0) {
            const firstSession = res.sessions[0];
            setSessionId(firstSession.id || firstSession._id);
            setSessionData(firstSession);
          }
        } catch (err) {
          console.error("Failed to load initial session", err);
        }
      } else {
        try {
          const res = await SessionAPI.getSessionById(sessionId);
          if (res.success) {
            setSessionData(res);
          } else {
            toast.error("Session data not found.");
          }
        } catch (err) {
          console.error("Failed to fetch session details", err);
        }
      }
    };
    fetchSession();
  }, [sessionId]);

  const chartData = sessionData?.overallScores?.length > 0 
    ? sessionData.overallScores.map(score => ({
        time: score.time.toString(),
        attention: score.score
      }))
    : [];

  const handleGenerateAi = async () => {
    if (!sessionId) {
      toast.error("No session selected to analyze.");
      return;
    }
    
    setIsAiLoading(true);
    try {
      const res = await AI_API.getQuickInsights(sessionData);
      if (res.success) {
        const insights = res.quick_insights || "";
        const lines = insights.split('\n').filter(l => l.includes('•')).map(l => l.replace('•', '').trim());
        
        let perf = "Data not available";
        let obs = "Data not available";
        let rec = "Data not available";

        lines.forEach(l => {
          const lower = l.toLowerCase();
          if (lower.includes('performance:')) perf = l.substring(l.indexOf(':') + 1).trim() || l;
          else if (lower.includes('observation:')) obs = l.substring(l.indexOf(':') + 1).trim() || l;
          else if (lower.includes('recommendation:')) rec = l.substring(l.indexOf(':') + 1).trim() || l;
          else if (perf === "Data not available") perf = l;
        });
        
        setAiReport({
          performance: perf,
          observation: obs,
          recommendation: rec
        });
        toast.success('AI Insights Generated');
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to generate insights.');
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success('Link copied to clipboard!');
  };

  const handleExport = () => {
    if (!sessionData || !sessionData.overallScores) {
      toast.error('No data available to export');
      return;
    }
    
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Time,Attention Score\n";
    
    sessionData.overallScores.forEach(score => {
      csvContent += `${score.time},${score.score}\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    
    const safeName = sessionData.className ? sessionData.className.replace(/\s+/g, '_') : 'session';
    link.setAttribute("download", `${safeName}_analytics.csv`);
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast.success('Session data exported');
  };

  const durationMin = sessionData ? Math.floor(sessionData.duration / 60) : 0;
  const durationSec = sessionData ? Math.floor(sessionData.duration % 60) : 0;
  
  const avgAttention = sessionData?.overallScores?.length > 0
    ? Math.round(sessionData.overallScores.reduce((acc, s) => acc + (s.score || 0), 0) / sessionData.overallScores.length)
    : 0;

  const dynamicStats = [
    { label: 'Duration', value: `${durationMin}m ${durationSec}s`, icon: Clock, color: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-50 dark:bg-blue-500/10' },
    { label: 'Avg. Attention', value: `${avgAttention}%`, icon: TrendingUp, color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-500/10' },
    { label: 'Peak Students', value: sessionData?.maxStudentsDetected || '0', icon: Users, color: 'text-violet-600 dark:text-violet-400', bg: 'bg-violet-50 dark:bg-violet-500/10' },
    { label: 'Engagement', value: avgAttention > 80 ? 'High' : avgAttention > 60 ? 'Medium' : 'Low', icon: Zap, color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-500/10' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="space-y-6"
    >
      {/* ─── Header ─── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => navigate('/history')}
            className="p-2 rounded-lg text-text-muted hover:text-text-main hover:bg-bg-subtle transition-colors"
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-text-main tracking-tight">Session Analytics</h1>
            <p className="text-text-muted text-sm mt-0.5">{sessionData ? sessionData.className : 'Loading...'}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={handleShare}
            className="flex items-center gap-2 px-3.5 py-2 bg-bg-surface border border-border-main rounded-xl text-sm font-medium text-text-main hover:bg-bg-subtle transition-colors"
          >
            <Share2 size={15} />
            <span className="hidden sm:inline">Share</span>
          </button>
          <button 
            onClick={handleExport}
            className="flex items-center gap-2 px-3.5 py-2 bg-primary hover:bg-primary-hover text-white rounded-xl text-sm font-medium transition-colors"
          >
            <Download size={15} />
            <span className="hidden sm:inline">Export</span>
          </button>
        </div>
      </div>

      {/* ─── KPI Cards ─── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
        {dynamicStats.map((stat, i) => (
          <div key={i} className="glass-card p-5">
            <div className={`p-2 rounded-lg ${stat.bg} w-fit mb-3`}>
              <stat.icon size={18} strokeWidth={2} className={stat.color} />
            </div>
            <p className="text-2xl font-bold text-text-main tracking-tight">{stat.value}</p>
            <p className="text-xs font-medium text-text-muted mt-0.5">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* ─── Attention Chart ─── */}
      <div className="glass-card p-5 lg:p-6">
        <div className="flex justify-between items-center mb-5">
          <h3 className="font-semibold text-sm text-text-main">Attention Timeline</h3>
          <span className="text-xs text-text-muted">Score over time</span>
        </div>
        <div className="h-[280px] w-full">
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorAttention" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="var(--primary)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-main)" opacity={0.5} />
                <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{fill: 'var(--text-muted)', fontSize: 11}} dy={8} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: 'var(--text-muted)', fontSize: 11}} domain={[0, 100]} />
                <Tooltip 
                  contentStyle={{ borderRadius: '10px', border: '1px solid var(--border-main)', background: 'var(--bg-surface)', color: 'var(--text-main)', fontSize: '13px' }}
                  itemStyle={{ color: 'var(--primary)', fontWeight: '600' }}
                />
                <ReferenceLine y={60} stroke="var(--danger)" strokeDasharray="4 4" opacity={0.4} />
                <Area 
                  type="monotone" 
                  dataKey="attention" 
                  stroke="var(--primary)" 
                  strokeWidth={2.5}
                  fillOpacity={1} 
                  fill="url(#colorAttention)" 
                  activeDot={{ r: 5, fill: 'var(--primary)', stroke: 'var(--bg-surface)', strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full w-full flex items-center justify-center text-text-muted text-sm">
              No timeline data available for this session.
            </div>
          )}
        </div>
      </div>

      {/* ─── AI Insights Section ─── */}
      <div className="glass-card overflow-hidden">
        <div className="p-5 lg:p-6 flex flex-col">
          
          <div className="flex items-center gap-2.5 mb-3">
            <h2 className="text-lg font-bold text-text-main">AI-Powered Insights</h2>
          </div>

          {!aiReport && !isAiLoading && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4 py-4 w-full">
              <p className="text-text-muted text-sm">
                Get AI-generated recommendations about engagement patterns and instructional strategies.
              </p>
              <button 
                onClick={handleGenerateAi}
                disabled={!sessionId}
                className="bg-primary hover:bg-primary-hover text-white font-semibold py-2.5 px-5 rounded-xl flex items-center justify-center gap-2 transition-colors text-sm disabled:opacity-50 w-fit"
              >
                <Sparkles size={16} /> Generate Analysis
              </button>
            </motion.div>
          )}

          {isAiLoading && (
            <div className="flex flex-col space-y-3 py-8">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div>
              <p className="text-text-muted text-sm animate-pulse">Analyzing session via Gemini AI...</p>
            </div>
          )}

          {aiReport && !isAiLoading && (
            <motion.div 
              initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} 
              className="w-full text-left border-t border-border-main pt-6 mt-4"
            >
              <div className="grid md:grid-cols-3 gap-4">
                <div className="bg-bg-surface/50 border border-primary/20 rounded-2xl p-4 hover:border-primary/40 transition-colors">
                  <div className="flex items-center gap-2 mb-2">
                    <Activity size={16} className="text-primary" />
                    <h4 className="font-semibold text-sm text-text-main">Performance</h4>
                  </div>
                  <p className="text-text-muted text-sm leading-relaxed">{aiReport.performance}</p>
                </div>
                
                <div className="bg-bg-surface/50 border border-blue-500/20 rounded-2xl p-4 hover:border-blue-500/40 transition-colors">
                  <div className="flex items-center gap-2 mb-2">
                    <Target size={16} className="text-blue-500" />
                    <h4 className="font-semibold text-sm text-text-main">Key Observation</h4>
                  </div>
                  <p className="text-text-muted text-sm leading-relaxed">{aiReport.observation}</p>
                </div>

                <div className="bg-bg-surface/50 border border-secondary/20 rounded-2xl p-4 hover:border-secondary/40 transition-colors">
                  <div className="flex items-center gap-2 mb-2">
                    <Lightbulb size={16} className="text-secondary" />
                    <h4 className="font-semibold text-sm text-text-main">Recommendation</h4>
                  </div>
                  <p className="text-text-muted text-sm leading-relaxed">{aiReport.recommendation}</p>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
