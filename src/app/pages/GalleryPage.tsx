import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { motion, AnimatePresence } from 'motion/react';
import { Grid, Clock, Play, Download, Share2, Trash2, Camera, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { useApp } from '../store/AppContext';
import type { CapturedMoment } from '../store/AppContext';

const MODE_COLORS: Record<string, string> = {
  liquid: '#00f5ff', fireworks: '#ff00aa', constellation: '#ffff00', biological: '#00ff88',
};

function MomentCard({ moment, index, onDelete, onExport }: {
  moment: CapturedMoment;
  index: number;
  onDelete: (id: string) => void;
  onExport: (moment: CapturedMoment) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const obs = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setVisible(true); obs.disconnect(); }
    }, { threshold: 0.2 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  const onMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = ref.current!.getBoundingClientRect();
    const x = ((e.clientY - rect.top) / rect.height - 0.5) * 10;
    const y = -((e.clientX - rect.left) / rect.width - 0.5) * 10;
    setTilt({ x, y });
  };

  const modeColor = MODE_COLORS[moment.mode] || '#00f5ff';
  const timeStr = moment.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const dateStr = moment.timestamp.toLocaleDateString([], { month: 'short', day: 'numeric' });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 40, scale: 0.95 }}
      animate={visible ? { opacity: 1, y: 0, scale: 1 } : {}}
      transition={{ duration: 0.5, delay: index * 0.08, ease: [0.4, 0, 0.2, 1] }}
      style={{
        borderRadius: 16, overflow: 'hidden',
        background: 'rgba(20,20,31,0.8)',
        border: '1px solid rgba(255,255,255,0.06)',
        cursor: 'pointer', position: 'relative',
        transform: hovered ? `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) translateY(-8px)` : 'none',
        boxShadow: hovered ? '0 30px 60px rgba(0,0,0,0.5)' : '0 8px 24px rgba(0,0,0,0.3)',
        transition: 'transform 0.2s ease, box-shadow 0.2s ease',
        willChange: 'transform',
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => { setHovered(false); setTilt({ x: 0, y: 0 }); }}
      onMouseMove={onMouseMove}
    >
      {/* Thumbnail */}
      <div style={{ position: 'relative', aspectRatio: '4/3', overflow: 'hidden' }}>
        <img
          src={moment.dataUrl}
          alt={`Moment ${moment.id}`}
          style={{
            width: '100%', height: '100%', objectFit: 'cover',
            transform: hovered ? 'scale(1.05)' : 'scale(1)',
            transition: 'transform 0.3s ease',
          }}
        />

        {/* Overlay */}
        <div style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(to bottom, transparent 40%, rgba(10,10,15,0.9))',
        }} />

        {/* Top info */}
        <div style={{ position: 'absolute', top: 10, left: 10 }}>
          <div style={{
            background: 'rgba(10,10,15,0.7)', backdropFilter: 'blur(8px)',
            borderRadius: 6, padding: '3px 8px',
            color: 'rgba(255,255,255,0.6)', fontSize: 11,
          }}>
            {timeStr} · {dateStr}
          </div>
        </div>
        <div style={{ position: 'absolute', top: 10, right: 10 }}>
          <div style={{
            background: `${modeColor}22`,
            border: `1px solid ${modeColor}66`,
            borderRadius: 6, padding: '3px 8px',
            color: modeColor, fontSize: 11, fontWeight: 500, textTransform: 'capitalize',
          }}>
            {moment.mode}
          </div>
        </div>

        {/* Play button on hover */}
        <AnimatePresence>
          {hovered && (
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 400, damping: 25 }}
              style={{
                position: 'absolute', inset: 0,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}
            >
              <div style={{
                width: 48, height: 48, borderRadius: '50%',
                background: 'rgba(0,245,255,0.9)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: '0 0 20px rgba(0,245,255,0.4)',
              }}>
                <Play size={20} color="#0a0a0f" fill="#0a0a0f" />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Card footer */}
      <div style={{ padding: '10px 12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: 12, textTransform: 'capitalize' }}>
            {moment.palette.replace('_', ' ')} · {moment.mode}
          </div>
          <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: 11, marginTop: 2 }}>
            {moment.mood.intensity} particles
          </div>
        </div>
        <div style={{ display: 'flex', gap: 4 }}>
          <ActionBtn icon={Share2} onClick={() => onExport(moment)} color="#00f5ff" />
          <ActionBtn icon={Download} onClick={() => {
            const a = document.createElement('a');
            a.href = moment.dataUrl;
            a.download = `synesthesia-${moment.id}.png`;
            a.click();
            toast.success('Downloaded!', { duration: 1500 });
          }} color="#00ff88" />
          <ActionBtn icon={Trash2} onClick={() => onDelete(moment.id)} color="#ff3366" />
        </div>
      </div>
    </motion.div>
  );
}

function ActionBtn({ icon: Icon, onClick, color }: { icon: React.ComponentType<{ size?: number; color?: string }>; onClick: () => void; color: string }) {
  return (
    <button
      onClick={e => { e.stopPropagation(); onClick(); }}
      style={{
        width: 28, height: 28, borderRadius: 6, border: 'none',
        background: `${color}15`, cursor: 'pointer',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        transition: 'background 0.15s, transform 0.1s',
      }}
      onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = `${color}30`; }}
      onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = `${color}15`; }}
    >
      <Icon size={13} color={color} />
    </button>
  );
}

function TimelineView({ moments, onDelete, onExport }: {
  moments: CapturedMoment[];
  onDelete: (id: string) => void;
  onExport: (m: CapturedMoment) => void;
}) {
  return (
    <div style={{ position: 'relative', paddingLeft: 40 }}>
      {/* Vertical line */}
      <div style={{
        position: 'absolute', left: 16, top: 0, bottom: 0,
        width: 2, background: 'linear-gradient(180deg, #00f5ff, #ff00aa, transparent)',
      }} />

      {moments.map((moment, i) => {
        const modeColor = MODE_COLORS[moment.mode] || '#00f5ff';
        return (
          <motion.div
            key={moment.id}
            initial={{ opacity: 0, x: i % 2 === 0 ? -20 : 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1, duration: 0.4 }}
            style={{
              display: 'flex', alignItems: 'flex-start', gap: 16,
              marginBottom: 32, position: 'relative',
            }}
          >
            {/* Dot */}
            <div style={{
              position: 'absolute', left: -32, top: 16,
              width: 12, height: 12, borderRadius: '50%',
              background: modeColor,
              boxShadow: `0 0 10px ${modeColor}`,
              flexShrink: 0,
            }} />

            <div style={{
              borderRadius: 16, overflow: 'hidden',
              background: 'rgba(20,20,31,0.8)',
              border: '1px solid rgba(255,255,255,0.06)',
              display: 'flex', gap: 0, width: '100%', maxWidth: 600,
            }}>
              <img src={moment.dataUrl} alt="" style={{ width: 120, height: 80, objectFit: 'cover', flexShrink: 0 }} />
              <div style={{ padding: '12px 16px', flex: 1 }}>
                <div style={{ color: '#fff', fontSize: 14, fontWeight: 600, textTransform: 'capitalize' }}>
                  {moment.mode} · {moment.palette.replace('_', ' ')}
                </div>
                <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: 12, marginTop: 4 }}>
                  {moment.timestamp.toLocaleString()}
                </div>
                <div style={{ display: 'flex', gap: 6, marginTop: 10 }}>
                  <ActionBtn icon={Share2} onClick={() => onExport(moment)} color="#00f5ff" />
                  <ActionBtn icon={Trash2} onClick={() => onDelete(moment.id)} color="#ff3366" />
                </div>
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}

export function GalleryPage() {
  const { capturedMoments, deleteMoment, galleryView, setGalleryView, setExportModalOpen } = useApp();
  const navigate = useNavigate();
  const [sort, setSort] = useState<'newest' | 'oldest'>('newest');

  const sorted = [...capturedMoments].sort((a, b) =>
    sort === 'newest' ? b.timestamp.getTime() - a.timestamp.getTime() : a.timestamp.getTime() - b.timestamp.getTime()
  );

  const handleDelete = (id: string) => {
    deleteMoment(id);
    toast.success('Moment deleted', { duration: 1500 });
  };

  const handleExport = (moment: CapturedMoment) => {
    setExportModalOpen(true, moment);
  };

  return (
    <div style={{ minHeight: '100vh', background: '#0a0a0f', padding: '0 0 60px' }}>
      {/* Header */}
      <div style={{
        position: 'sticky', top: 0, zIndex: 50,
        background: 'rgba(10,10,15,0.95)', backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        padding: '16px 24px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        flexWrap: 'wrap', gap: 12,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <h1 style={{ color: '#fff', fontSize: 22, fontWeight: 700, margin: 0 }}>Your Moments</h1>
          <motion.div
            key={capturedMoments.length}
            initial={{ scale: 0.5 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 400, damping: 20 }}
            style={{
              background: 'rgba(0,245,255,0.1)',
              border: '1px solid rgba(0,245,255,0.2)',
              borderRadius: 100, padding: '3px 12px',
              color: '#00f5ff', fontSize: 13, fontWeight: 600,
            }}
          >
            {capturedMoments.length}
          </motion.div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {/* View toggle */}
          <div style={{
            display: 'flex', background: 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, overflow: 'hidden',
          }}>
            {[
              { id: 'grid', icon: Grid, label: 'Grid' },
              { id: 'timeline', icon: Clock, label: 'Timeline' },
            ].map(v => (
              <button
                key={v.id}
                onClick={() => setGalleryView(v.id as 'grid' | 'timeline')}
                style={{
                  display: 'flex', alignItems: 'center', gap: 6, padding: '7px 14px',
                  background: galleryView === v.id ? 'rgba(0,245,255,0.15)' : 'transparent',
                  border: 'none', cursor: 'pointer',
                  color: galleryView === v.id ? '#00f5ff' : 'rgba(255,255,255,0.5)',
                  fontSize: 13, fontWeight: galleryView === v.id ? 600 : 400,
                  transition: 'all 0.2s',
                }}
              >
                <v.icon size={14} />
                {v.label}
              </button>
            ))}
          </div>

          {/* Sort */}
          <select
            value={sort}
            onChange={e => setSort(e.target.value as 'newest' | 'oldest')}
            style={{
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: 8, padding: '7px 12px',
              color: 'rgba(255,255,255,0.7)', fontSize: 13, cursor: 'pointer',
            }}
          >
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>
          </select>
        </div>
      </div>

      <div style={{ padding: 24 }}>
        {sorted.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            style={{ textAlign: 'center', paddingTop: 80 }}
          >
            <div style={{ fontSize: 64, marginBottom: 20 }}>🎨</div>
            <h2 style={{ color: 'rgba(255,255,255,0.6)', fontSize: 22, fontWeight: 600, margin: '0 0 12px' }}>
              No moments yet
            </h2>
            <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: 15, margin: '0 0 28px' }}>
              Head to Studio and capture your first synesthetic moment
            </p>
            <button
              onClick={() => navigate('/studio')}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 8,
                background: 'linear-gradient(90deg, #00f5ff, #00d4e6)',
                color: '#0a0a0f', border: 'none', borderRadius: 9999,
                padding: '14px 28px', fontSize: 15, fontWeight: 700, cursor: 'pointer',
              }}
            >
              <Camera size={18} />
              Open Studio
            </button>
          </motion.div>
        ) : galleryView === 'grid' ? (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: 16,
          }}>
            {sorted.map((moment, i) => (
              <MomentCard
                key={moment.id}
                moment={moment}
                index={i}
                onDelete={handleDelete}
                onExport={handleExport}
              />
            ))}
          </div>
        ) : (
          <TimelineView moments={sorted} onDelete={handleDelete} onExport={handleExport} />
        )}
      </div>
    </div>
  );
}
