import { Outlet, useNavigate, useLocation } from 'react-router';
import { useEffect } from 'react';
import { Sidebar } from '../components/Sidebar';
import { useApp } from '../store/AppContext';

export function Root() {
  const { partyMode, setCurrentPage } = useApp();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const page = location.pathname.replace('/', '') || 'studio';
    setCurrentPage(page);
  }, [location.pathname, setCurrentPage]);

  // If someone lands at /app root, redirect to studio
  useEffect(() => {
    if (location.pathname === '/') navigate('/studio', { replace: true });
  }, [location.pathname, navigate]);

  return (
    <div style={{
      width: '100%',
      minHeight: '100vh',
      background: '#0a0a0f',
      display: 'flex',
      overflow: 'hidden',
      fontFamily: "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      position: 'relative',
    }}>
      {/* Party mode overlay */}
      {partyMode && (
        <div style={{
          position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 9990,
          animation: 'party-hue 0.3s infinite alternate',
        }}>
          <style>{`
            @keyframes party-hue {
              from { background: rgba(0,245,255,0.04); }
              to { background: rgba(255,0,170,0.04); }
            }
          `}</style>
        </div>
      )}

      <Sidebar />

      <main style={{
        flex: 1,
        overflow: 'auto',
        minWidth: 0,
      }}>
        <Outlet />
      </main>
    </div>
  );
}
