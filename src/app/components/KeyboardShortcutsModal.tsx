import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useApp } from '../store/AppContext';

const shortcuts = [
  { key: '?', action: 'Show this shortcuts panel' },
  { key: 'Space', action: 'Toggle audio playback' },
  { key: '← →', action: 'Switch synesthesia mode' },
  { key: 'C', action: 'Capture current moment' },
  { key: 'E', action: 'Open export modal' },
  { key: 'G', action: 'Navigate to Gallery' },
  { key: 'S', action: 'Navigate to Studio' },
  { key: '1-4', action: 'Select color palette' },
  { key: 'Esc', action: 'Close modals / stop audio' },
  { key: '↑↑↓↓←→←→BA', action: '🎉 Party mode!' },
];

export function KeyboardShortcutsModal() {
  const { shortcutsModalOpen, setShortcutsModalOpen } = useApp();
  const [revealed, setRevealed] = useState<number[]>([]);

  useEffect(() => {
    if (shortcutsModalOpen) {
      setRevealed([]);
      shortcuts.forEach((_, i) => {
        setTimeout(() => setRevealed(prev => [...prev, i]), i * 60);
      });
    }
  }, [shortcutsModalOpen]);

  return (
    <AnimatePresence>
      {shortcutsModalOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          style={{
            position: 'fixed', inset: 0,
            background: 'rgba(10,10,15,0.85)',
            backdropFilter: 'blur(12px)',
            zIndex: 10000,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
          onClick={() => setShortcutsModalOpen(false)}
        >
          <motion.div
            initial={{ scale: 0.85, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            onClick={e => e.stopPropagation()}
            style={{
              background: 'rgba(20,20,31,0.98)',
              border: '1px solid rgba(0,245,255,0.2)',
              borderRadius: 24,
              padding: 32,
              width: '100%',
              maxWidth: 480,
              margin: 16,
              boxShadow: '0 50px 100px rgba(0,0,0,0.7), 0 0 0 1px rgba(0,245,255,0.1)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
              <div>
                <h2 style={{ color: '#fff', fontSize: 20, fontWeight: 700, margin: 0 }}>Keyboard Shortcuts</h2>
                <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 13, marginTop: 4, margin: 0 }}>Navigate at the speed of thought</p>
              </div>
              <button
                onClick={() => setShortcutsModalOpen(false)}
                style={{
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: 8, width: 36, height: 36,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  cursor: 'pointer', color: 'rgba(255,255,255,0.5)',
                }}
              >
                <X size={16} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {shortcuts.map((s, i) => (
                <motion.div
                  key={s.key}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: revealed.includes(i) ? 1 : 0, x: revealed.includes(i) ? 0 : -20 }}
                  transition={{ duration: 0.3 }}
                  style={{
                    display: 'flex', alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 14px',
                    background: 'rgba(255,255,255,0.02)',
                    borderRadius: 10,
                    border: '1px solid rgba(255,255,255,0.05)',
                  }}
                >
                  <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: 14 }}>{s.action}</span>
                  <kbd style={{
                    background: 'rgba(0,245,255,0.1)',
                    border: '1px solid rgba(0,245,255,0.3)',
                    borderRadius: 6, padding: '3px 8px',
                    fontSize: 12, fontFamily: 'JetBrains Mono, monospace',
                    color: '#00f5ff', whiteSpace: 'nowrap',
                  }}>{s.key}</kbd>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
