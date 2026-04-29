import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster, ToastBar } from 'react-hot-toast';
import Layout from './components/layout/Layout';
import Home from './pages/Home';
import LiveSession from './pages/LiveSession';
import Analytics from './pages/Analytics';
import History from './pages/History';
import Settings from './pages/Settings';

function App() {
  return (
    <Router>
      <Toaster position="top-right">
        {(t) => (
          <ToastBar 
            toast={t}
            style={{
              ...t.style,
              animation: t.visible ? 'slideInRight 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards' : 'slideOutRight 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards',
            }}
          />
        )}
      </Toaster>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="live" element={<LiveSession />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="history" element={<History />} />
          <Route path="settings" element={<Settings />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
