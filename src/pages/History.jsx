import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Clock, ChevronRight, Video, Trash2, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { SessionAPI } from '../services/api';
import { Skeleton } from 'boneyard-js/react';
import toast from 'react-hot-toast';
import Dialog from '../components/ui/Dialog';

export default function History() {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [deleteId, setDeleteId] = useState(null);
  const navigate = useNavigate();

  const fetchSessions = async () => {
    try {
      setLoading(true);
      const data = await SessionAPI.getSessions(50, 0);
      if (data.success) {
        setSessions(data.sessions);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSessions();
  }, []);

  const promptDelete = (e, id) => {
    e.stopPropagation();
    setDeleteId(id);
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    
    try {
      const res = await SessionAPI.deleteSession(deleteId);
      if (res.success) {
        toast.success("Session deleted");
        setSessions(s => s.filter(x => x.id !== deleteId));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setDeleteId(null);
    }
  };

  const filtered = sessions.filter(s => 
    (s.className || '').toLowerCase().includes(search.toLowerCase())
  );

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
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-text-main tracking-tight">Session History</h1>
          <p className="text-text-muted mt-1 text-sm">View and analyze past monitoring sessions.</p>
        </div>
        
        {/* Search */}
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
          <input
            type="text"
            placeholder="Search sessions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 pr-4 py-2 bg-bg-surface border border-border-main rounded-xl text-sm text-text-main placeholder:text-text-muted outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary w-full sm:w-64 transition-all"
          />
        </div>
      </div>

      {/* ─── Session Table ─── */}
      <Skeleton name="history-table" loading={loading}>
        <div className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-border-main">
                  <th className="px-5 py-3.5 text-xs font-semibold text-text-muted uppercase tracking-wider">Session</th>
                  <th className="px-5 py-3.5 text-xs font-semibold text-text-muted uppercase tracking-wider">Date</th>
                  <th className="px-5 py-3.5 text-xs font-semibold text-text-muted uppercase tracking-wider">Duration</th>
                  <th className="px-5 py-3.5 text-xs font-semibold text-text-muted uppercase tracking-wider">Avg. Attention</th>
                  <th className="px-5 py-3.5 text-xs font-semibold text-text-muted uppercase tracking-wider text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-main">
                {!loading && filtered.length === 0 && (
                   <tr><td colSpan="5" className="text-center p-8 text-text-muted text-sm">
                     {search ? 'No sessions matching your search.' : 'No sessions found. Start monitoring to see stats!'}
                   </td></tr>
                )}
              {filtered.map((session, i) => {
                const totalScore = (session.overallScores || []).reduce((acc, curr) => acc + (curr.score || 0), 0);
                const avgScore = session.overallScores?.length > 0 ? Math.round(totalScore / session.overallScores.length) : 0;
                const d = new Date(session.createdAt);

                return (
                  <motion.tr 
                    key={session.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.03 }}
                    className="hover:bg-bg-subtle transition-colors group cursor-pointer"
                    onClick={() => navigate(`/analytics?session=${session.id}`)}
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-primary/8 dark:bg-primary/10 text-primary rounded-lg">
                          <Video size={16} />
                        </div>
                        <div>
                          <p className="font-medium text-sm text-text-main group-hover:text-primary transition-colors">{session.className}</p>
                          <p className="text-[11px] text-text-muted mt-0.5">Max {session.maxStudentsDetected} students</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-1.5 text-sm text-text-muted">
                        <Calendar size={13} /> {d.toLocaleDateString()}
                      </div>
                      <div className="text-[11px] text-text-muted mt-0.5 ml-5">{d.toLocaleTimeString()}</div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-1.5 text-sm text-text-muted">
                        <Clock size={13} /> {Math.floor(session.duration / 60)}m {Math.floor(session.duration % 60)}s
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2.5">
                        <div className="w-16 h-1.5 bg-bg-subtle rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full transition-all ${avgScore >= 70 ? 'bg-success' : avgScore >= 50 ? 'bg-warning' : 'bg-danger'}`} 
                            style={{ width: `${avgScore}%` }}
                          ></div>
                        </div>
                        <span className="text-sm font-semibold text-text-main">{avgScore}%</span>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="flex items-center justify-end">
                        <button 
                          onClick={(e) => promptDelete(e, session.id)} 
                          className="p-1.5 text-text-muted hover:text-danger hover:bg-danger/10 rounded-lg transition-all"
                          title="Delete Session"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                );
              })}
              </tbody>
            </table>
          </div>
        </div>
      </Skeleton>
      
      {/* ─── Delete Confirmation Dialog ─── */}
      <Dialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        title="Delete Session"
        type="danger"
        actions={
          <>
            <button 
              onClick={() => setDeleteId(null)}
              className="px-4 py-2 text-sm font-medium text-text-main hover:bg-bg-surface border border-transparent hover:border-border-main rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button 
              onClick={confirmDelete}
              className="px-4 py-2 text-sm font-medium text-white bg-danger hover:bg-red-700 rounded-xl transition-colors"
            >
              Delete
            </button>
          </>
        }
      >
        <p className="text-sm text-text-muted">
          Are you sure you want to delete this session? This action cannot be undone and all analytics data will be permanently lost.
        </p>
      </Dialog>
    </motion.div>
  );
}
