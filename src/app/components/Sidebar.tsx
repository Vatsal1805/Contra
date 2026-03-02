import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router';
import { motion, AnimatePresence } from 'motion/react';
import { Zap, Palette, Settings, Menu, X, Music2 } from 'lucide-react';
import { useApp } from '../store/AppContext';

const NAV_ITEMS = [
  { id: 'studio', path: '/studio', icon: Zap, label: 'Studio', badge: null },
  { id: 'gallery', path: '/gallery', icon: Palette, label: 'Gallery', badge: '12' },
  { id: 'settings', path: '/settings', icon: Settings, label: 'Settings', badge: null },
];

export function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { sidebarOpen, setSidebarOpen, capturedMoments, handleLogoClick } = useApp();
  const [isMobile, setIsMobile] = useState(false);
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  const activePage = location.pathname.replace('/', '') || 'studio';

  const sidebarContent = (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      padding: 24,
    }}>
      {/* Logo */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.4 }}
        style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 40, cursor: 'pointer' }}
        onClick={handleLogoClick}
      >
        <div style={{
          width: 40, height: 40, borderRadius: '50%',
          background: 'linear-gradient(135deg, #00f5ff, #ff00aa)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0,
          boxShadow: '0 0 20px rgba(0,245,255,0.3)',
        }}>
          <Music2 size={20} color="#0a0a0f" strokeWidth={2.5} />
        </div>
        <div>
          <div style={{
            background: 'linear-gradient(90deg, #00f5ff, #ff00aa)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            fontSize: 16, fontWeight: 700, lineHeight: 1.2,
          }}>
            Synesthesia
          </div>
          <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: 11, letterSpacing: '0.08em' }}>STUDIO</div>
        </div>
      </motion.div>

      {/* Nav items */}
      <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
        {NAV_ITEMS.map((item, i) => {
          const isActive = activePage === item.id;
          const Icon = item.icon;
          const isHovered = hoveredItem === item.id;
          const displayBadge = item.id === 'gallery' ? capturedMoments.length || item.badge : item.badge;

          return (
            <motion.button
              key={item.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 + i * 0.08, duration: 0.4 }}
              onClick={() => { navigate(item.path); if (isMobile) setSidebarOpen(false); }}
              onMouseEnter={() => setHoveredItem(item.id)}
              onMouseLeave={() => setHoveredItem(null)}
              style={{
                display: 'flex', alignItems: 'center', gap: 12,
                padding: '12px 16px',
                borderRadius: 12,
                border: 'none',
                background: isActive ? 'rgba(0,245,255,0.1)' : isHovered ? 'rgba(255,255,255,0.05)' : 'transparent',
                borderLeft: isActive ? '3px solid #00f5ff' : '3px solid transparent',
                boxShadow: isActive ? '0 0 10px rgba(0,245,255,0.15)' : 'none',
                cursor: 'pointer',
                width: '100%',
                textAlign: 'left',
                transform: isHovered && !isActive ? 'translateX(4px)' : 'translateX(0)',
                transition: 'all 0.25s cubic-bezier(0.4,0,0.2,1)',
              }}
            >
              <Icon
                size={18}
                color={isActive ? '#00f5ff' : isHovered ? '#00f5ff' : 'rgba(255,255,255,0.5)'}
                style={{ transition: 'color 0.2s', flexShrink: 0 }}
              />
              <span style={{
                color: isActive ? '#fff' : 'rgba(255,255,255,0.6)',
                fontSize: 14, fontWeight: isActive ? 600 : 400,
                flex: 1, transition: 'color 0.2s',
              }}>
                {item.label}
              </span>
              {displayBadge && (
                <span style={{
                  background: isActive ? '#00f5ff' : 'rgba(255,255,255,0.15)',
                  color: isActive ? '#0a0a0f' : 'rgba(255,255,255,0.7)',
                  borderRadius: 100, fontSize: 11, fontWeight: 600,
                  padding: '2px 8px', minWidth: 20, textAlign: 'center',
                }}>
                  {displayBadge}
                </span>
              )}
            </motion.button>
          );
        })}
      </nav>

      {/* User Profile Footer */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5, duration: 0.4 }}
        style={{
          borderTop: '1px solid rgba(255,255,255,0.08)',
          paddingTop: 20,
          display: 'flex',
          alignItems: 'center',
          gap: 12,
        }}
      >
        <div style={{
          width: 40, height: 40, borderRadius: '50%',
          background: 'linear-gradient(135deg, #ff00aa, #00f5ff)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 15, fontWeight: 700, color: '#0a0a0f',
          flexShrink: 0,
        }}>
          CU
        </div>
        <div>
          <div style={{ color: '#fff', fontSize: 14, fontWeight: 500 }}>Current User</div>
          <div style={{ color: '#00f5ff', fontSize: 12 }}>Pro Member</div>
        </div>
      </motion.div>
    </div>
  );

  if (isMobile) {
    return (
      <>
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          style={{
            position: 'fixed', top: 16, left: 16, zIndex: 1000,
            background: 'rgba(20,20,31,0.9)',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: 10, width: 44, height: 44,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer', color: '#fff', backdropFilter: 'blur(12px)',
          }}
        >
          {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
        </button>

        <AnimatePresence>
          {sidebarOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setSidebarOpen(false)}
                style={{
                  position: 'fixed', inset: 0, background: 'rgba(10,10,15,0.7)',
                  backdropFilter: 'blur(4px)', zIndex: 99,
                }}
              />
              <motion.aside
                initial={{ x: -280 }}
                animate={{ x: 0 }}
                exit={{ x: -280 }}
                transition={{ type: 'spring', stiffness: 400, damping: 40 }}
                style={{
                  position: 'fixed', top: 0, left: 0, bottom: 0,
                  width: 280, zIndex: 100,
                  background: 'rgba(20,20,31,0.97)',
                  backdropFilter: 'blur(20px)',
                  borderRight: '1px solid rgba(255,255,255,0.1)',
                }}
              >
                {sidebarContent}
              </motion.aside>
            </>
          )}
        </AnimatePresence>
      </>
    );
  }

  return (
    <motion.aside
      initial={{ x: -280 }}
      animate={{ x: 0 }}
      transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
      style={{
        width: 280, flexShrink: 0,
        background: 'linear-gradient(180deg, rgba(20,20,31,0.97), rgba(10,10,15,0.99))',
        backdropFilter: 'blur(20px)',
        borderRight: '1px solid rgba(255,255,255,0.08)',
        height: '100vh',
        position: 'sticky',
        top: 0,
      }}
    >
      {sidebarContent}
    </motion.aside>
  );
}
