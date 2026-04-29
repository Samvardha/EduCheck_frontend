import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { 
  StopCircle, Play, Pause, Radio, Users, 
  Smile, Frown, Smartphone, Activity 
} from 'lucide-react';
import toast from 'react-hot-toast';
import { SessionAPI, WS_URL } from '../services/api';
import { useRecording } from '../contexts/RecordingContext';

export default function LiveSession() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  
  const initialClass = searchParams.get('class') || '';
  const [className, setClassName] = useState(
    initialClass ? initialClass.charAt(0).toUpperCase() + initialClass.slice(1) : ''
  );
  const { setIsRecordingGlobal } = useRecording();
  
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [sessionTime, setSessionTime] = useState(0);

  // Core References
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const overlayCanvasRef = useRef(null);
  const wsRef = useRef(null);
  const intervalRef = useRef(null);
  const sessionTimeRef = useRef(0);

  // Scalable Session Data tracking
  const sessionDataRef = useRef({
    scores: [],
    maxStudents: 0,
    startTime: Date.now()
  });

  // Real-time UI data
  const [metrics, setMetrics] = useState({
    overallAttention: 0,
    studentsDetected: 0,
    attentive: 0,
    distracted: 0,
    usingPhone: 0
  });

  const [feed, setFeed] = useState([
    { id: 1, time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}), msg: 'Session initialized. Press Record to begin.' }
  ]);
  
  const isProcessingFrameRef = useRef(false);

  // Render bounding boxes over the video overlay
  const renderDetections = (persons) => {
    if (!overlayCanvasRef.current || !videoRef.current) return;
    const canvas = overlayCanvasRef.current;
    const ctx = canvas.getContext('2d');
    
    canvas.width = videoRef.current.clientWidth;
    canvas.height = videoRef.current.clientHeight;
    
    const scaleX = canvas.width / videoRef.current.videoWidth;
    const scaleY = canvas.height / videoRef.current.videoHeight;
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    persons.forEach(p => {
      const [x1, y1, x2, y2] = p.bbox || [0,0,0,0];
      
      const px = x1 * scaleX;
      const py = y1 * scaleY;
      const pw = (x2 - x1) * scaleX;
      const ph = (y2 - y1) * scaleY;

      ctx.lineWidth = 2;
      ctx.strokeStyle = p.status === 'ATTENTIVE' ? '#059669' : p.status === 'USING PHONE' ? '#dc2626' : '#d97706';
      
      const mirroredX = canvas.width - px - pw;
      ctx.strokeRect(mirroredX, py, pw, ph);

      ctx.fillStyle = ctx.strokeStyle;
      ctx.fillRect(mirroredX, py - 18, Math.max(90, pw), 18);

      ctx.fillStyle = '#ffffff';
      ctx.font = '11px "Inter", sans-serif';
      ctx.fillText(`${p.status} · ID:${p.id}`, mirroredX + 4, py - 4);
    });
  };

  useEffect(() => {
    let activeStream = null;
    let isMounted = true;

    navigator.mediaDevices.getUserMedia({ video: true })
      .then(stream => {
        if (!isMounted) {
          stream.getTracks().forEach(track => track.stop());
          return;
        }
        
        activeStream = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      })
      .catch(err => {
        if (isMounted) {
          toast.error('Camera access denied or unavailable.');
          console.error("Camera error:", err);
        }
      });

    wsRef.current = new WebSocket(WS_URL);
    wsRef.current.onopen = () => console.log("WebSocket linked to AI engine.");
    
    wsRef.current.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.error) {
           console.warn("Backend WS err:", data.error);
           return; 
        }
        
        const persons = data.persons || [];
        const overallScore = Math.round(data.overall_score || 0);
        
        const newDetected = persons.length;
        const newAttentive = persons.filter(p => p.status === "ATTENTIVE").length;
        const newUsingPhone = persons.filter(p => p.status === "USING PHONE").length;
        const newDistracted = persons.filter(p => p.status === "DROWSY" || p.status === "DISTRACTED").length;

        renderDetections(persons);

        setMetrics(prev => {
          if (prev.overallAttention > 70 && overallScore < 50) {
            addFeedMsg("Attention dropped significantly. AI Flagged.");
          }
          if (newUsingPhone > prev.usingPhone) {
            addFeedMsg(`Phone usage detected in classroom.`);
          }

          return {
            overallAttention: overallScore,
            studentsDetected: newDetected,
            attentive: newAttentive,
            distracted: newDistracted,
            usingPhone: newUsingPhone
          };
        });

        sessionDataRef.current.maxStudents = Math.max(sessionDataRef.current.maxStudents, newDetected);
        sessionDataRef.current.scores.push({
          time: sessionTimeRef.current,
          score: overallScore,
          timestamp: Date.now() / 1000.0
        });

      } catch (err) {
        console.warn("WebSocket parse error", err);
      } finally {
        isProcessingFrameRef.current = false;
      }
    };

    return () => {
      isMounted = false;
      if (activeStream) {
        activeStream.getTracks().forEach(track => {
          track.stop();
        });
      } else if (videoRef.current && videoRef.current.srcObject) {
        videoRef.current.srcObject.getTracks().forEach(track => track.stop());
      }
      
      if (wsRef.current) {
        wsRef.current.close();
      }
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  useEffect(() => {
    // Sync to global state for sidebar navigation guard
    setIsRecordingGlobal(isRecording);

    // Sync from URL if changed while mounted
    const classParam = searchParams.get('class');
    if (classParam && !isRecording && !className) {
      setClassName(classParam.charAt(0).toUpperCase() + classParam.slice(1));
    }

    // Guard against tab close / reload
    const handleBeforeUnload = (e) => {
      if (isRecording) {
        e.preventDefault();
        e.returnValue = '';
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      // Ensure we clear global state on unmount
      setIsRecordingGlobal(false);
    };
  }, [isRecording, setIsRecordingGlobal]);

  useEffect(() => {
    if (!isRecording || isPaused) return;
    
    const timer = setInterval(() => {
      setSessionTime(t => {
        const nt = t + 1;
        sessionTimeRef.current = nt;
        return nt;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isRecording, isPaused]);

  useEffect(() => {
    if (isRecording && !isPaused) {
      intervalRef.current = setInterval(() => {
        if (videoRef.current && wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
          const canvas = canvasRef.current;
          if (canvas && videoRef.current.videoWidth > 0 && !isProcessingFrameRef.current) {
            isProcessingFrameRef.current = true;
            canvas.width = videoRef.current.videoWidth;
            canvas.height = videoRef.current.videoHeight;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
            
            canvas.toBlob(blob => {
              if (blob) {
                wsRef.current.send(blob);
              } else {
                isProcessingFrameRef.current = false;
              }
            }, 'image/jpeg', 0.8);
          }
        }
      }, 500);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (overlayCanvasRef.current) {
         const ctx = overlayCanvasRef.current.getContext('2d');
         ctx.clearRect(0, 0, overlayCanvasRef.current.width, overlayCanvasRef.current.height);
      }
    }
    
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRecording, isPaused]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
    const secs = (seconds % 60).toString().padStart(2, '0');
    return `${mins}:${secs}`;
  };

  const handleEndSession = async () => {
    try {
      toast.loading("Saving session data...", { id: "save_session" });
      
      const payload = {
        className: className,
        duration: sessionTime,
        maxStudentsDetected: sessionDataRef.current.maxStudents,
        overallScores: sessionDataRef.current.scores,
        distractionEvents: [],
        createdAt: new Date().toISOString()
      };

      const res = await SessionAPI.createSession(payload);
      toast.success('Session saved!', { id: "save_session" });
      
      if (res.session_id) {
        navigate(`/analytics?session=${res.session_id}`);
      } else {
        navigate('/history');
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to save session.', { id: "save_session" });
    }
  };

  const addFeedMsg = (msg) => {
    setFeed(prev => [{ id: Date.now() + Math.random(), time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}), msg }, ...prev].slice(0, 15));
  };

  const metricItems = [
    { label: 'Detected', value: metrics.studentsDetected, icon: Users, color: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-50 dark:bg-blue-500/10' },
    { label: 'Attentive', value: metrics.attentive, icon: Smile, color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-500/10' },
    { label: 'Distracted', value: metrics.distracted, icon: Frown, color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-500/10' },
    { label: 'Phone', value: metrics.usingPhone, icon: Smartphone, color: 'text-red-600 dark:text-red-400', bg: 'bg-red-50 dark:bg-red-500/10' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="space-y-5"
    >
      <canvas ref={canvasRef} style={{ display: 'none' }} />

      {/* ─── Header ─── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h1 className="text-2xl lg:text-3xl font-bold text-text-main tracking-tight">Live Monitoring</h1>
        <div className="flex items-center gap-3">
          <div className="bg-bg-surface border border-border-main px-3.5 py-2 rounded-xl flex items-center gap-2.5">
            <span className="relative flex h-2.5 w-2.5">
              {(isRecording && !isPaused) && (
                 <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              )}
              <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${isRecording && !isPaused ? 'bg-emerald-500' : 'bg-text-muted'}`}></span>
            </span>
            <span className={`font-mono font-bold text-sm ${isRecording && !isPaused ? 'text-emerald-600 dark:text-emerald-400' : 'text-text-muted'}`}>
              {formatTime(sessionTime)}
            </span>
          </div>
          <button 
            onClick={handleEndSession}
            disabled={!isRecording && sessionTime === 0}
            className="bg-danger hover:bg-red-700 text-white px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2 transition-colors disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-danger"
          >
            <StopCircle size={16} />
            <span className="hidden sm:inline">End Session</span>
          </button>
        </div>
      </div>

      {/* ─── Session Name ─── */}
      {(!isRecording && sessionTime === 0) ? (
        <div className="glass-card p-4 flex items-center gap-4">
          <div className="p-2.5 bg-primary/10 text-primary rounded-xl shrink-0">
            <Radio size={20} />
          </div>
          <input 
            type="text"
            value={className}
            onChange={(e) => {
              const val = e.target.value;
              setClassName(val.charAt(0).toUpperCase() + val.slice(1));
            }}
            placeholder="Enter your class name — e.g. Computer Science 101"
            className="flex-1 bg-transparent text-text-main text-base font-medium placeholder:text-text-muted/60 outline-none"
            autoFocus
          />
          {className.trim() && (
            <span className="text-emerald-600 dark:text-emerald-400 text-xs font-semibold shrink-0">Ready</span>
          )}
        </div>
      ) : (
        <div className="flex items-center gap-2 text-primary text-sm font-semibold">
          <Radio size={14} className={isRecording && !isPaused ? "animate-pulse" : ""} />
          {className}
        </div>
      )}


      {/* ─── Main Grid ─── */}
      <div className="grid lg:grid-cols-3 gap-5">
        {/* Camera View */}
        <div className="lg:col-span-2 space-y-4">
          <div className="glass-card p-1.5 overflow-hidden">
            <div className="relative aspect-video bg-black rounded-xl overflow-hidden">
              <video 
                ref={videoRef}
                autoPlay 
                playsInline 
                muted 
                className="absolute inset-0 w-full h-full object-cover transform scale-x-[-1] z-0"
              />
              
              <canvas 
                ref={overlayCanvasRef}
                className="absolute inset-0 w-full h-full pointer-events-none z-10"
              />

              {/* HUD Overlay */}
              <div className="absolute inset-0 pointer-events-none p-3 flex flex-col justify-between z-20">
                <div className="flex justify-between">
                  {isRecording && (
                    <span className={`bg-danger/90 backdrop-blur-sm text-white text-[10px] font-bold px-2.5 py-1 rounded-md flex items-center gap-1.5 ${!isPaused ? 'animate-pulse-dot' : ''}`}>
                      <Radio size={12} /> {isPaused ? 'PAUSED' : 'REC'}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Controls */}
            <div className="flex justify-center gap-3 mt-3 mb-2 px-3">
              <button 
                onClick={() => {
                  setIsPaused(!isPaused);
                  addFeedMsg(!isPaused ? 'Analysis paused.' : 'Analysis resumed.');
                }}
                disabled={!isRecording}
                className={`p-3 rounded-xl flex items-center gap-2 transition-colors text-sm font-medium ${!isRecording ? 'opacity-40 cursor-not-allowed bg-bg-subtle' : isPaused ? 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400' : 'bg-bg-subtle text-text-main hover:text-primary'}`}
              >
                {isPaused ? <Play size={18} /> : <Pause size={18} />}
              </button>
              <button 
                onClick={() => {
                  if (!isRecording && !className.trim()) {
                    toast.error('Enter a session name before starting.');
                    return;
                  }
                  const newState = !isRecording;
                  setIsRecording(newState);
                  setIsPaused(false);
                  addFeedMsg(newState ? `AI tracking started — ${className}` : 'AI tracking stopped.');
                }}
                className={`px-6 py-3 rounded-xl flex items-center font-semibold gap-2 transition-colors text-sm ${isRecording ? 'bg-danger text-white hover:bg-red-700' : !className.trim() ? 'bg-primary/50 text-white cursor-not-allowed' : 'bg-primary text-white hover:bg-primary-hover'}`}
              >
                {isRecording ? <StopCircle size={18} /> : <Radio size={18} />}
                {isRecording ? 'Stop Recording' : 'Start Recording'}
              </button>
            </div>
          </div>
        </div>

        {/* Sidebar Stats */}
        <div className="space-y-4">
          {/* Attention Gauge */}
          <div className="glass-card p-5 text-center">
            <p className="text-text-muted text-xs font-medium mb-2">Overall Attention</p>
            <div className="text-4xl font-bold text-primary tracking-tight">
              {metrics.overallAttention}%
            </div>
            <div className="w-full bg-bg-subtle h-2 rounded-full mt-3 overflow-hidden">
              <motion.div 
                className="h-full rounded-full bg-primary"
                initial={{ width: 0 }}
                animate={{ width: `${metrics.overallAttention}%` }}
                transition={{ duration: 0.4 }}
              />
            </div>
          </div>

          {/* Breakdown */}
          <div className="glass-card p-5">
            <h3 className="font-semibold text-sm text-text-main mb-4 flex items-center gap-2">
              <Activity size={15} className="text-primary" /> Live Metrics
            </h3>
            <div className="space-y-3">
              {metricItems.map((item, i) => (
                <div key={i} className="flex justify-between items-center">
                  <div className="flex items-center gap-2.5">
                    <div className={`p-1.5 ${item.bg} rounded-lg`}>
                      <item.icon size={14} className={item.color} />
                    </div>
                    <span className="text-sm text-text-muted font-medium">{item.label}</span>
                  </div>
                  <span className="font-bold text-sm text-text-main">{item.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Activity Feed */}
          <div className="glass-card p-5 flex-1 flex flex-col max-h-[260px]">
            <h3 className="font-semibold text-sm text-text-main mb-3 flex items-center gap-2">
               <Radio size={14} className="text-primary animate-pulse-dot" /> Activity Feed
            </h3>
            <div className="flex-1 overflow-y-auto space-y-2 custom-scrollbar">
              {feed.map((item) => (
                <div key={item.id} className="flex gap-2.5 text-xs animate-fade-in-up border-b border-border-main pb-2 last:border-0">
                  <span className="text-primary font-mono shrink-0 font-medium">{item.time}</span>
                  <p className="text-text-muted">{item.msg}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
