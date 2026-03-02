import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronDown, Camera, Waves, Sparkles, Star, Dna, Check, Zap, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useApp } from '../store/AppContext';
import type { PaletteId, SynMode } from '../store/AppContext';

const PALETTES: Array<{ id: PaletteId; name: string; colors: string[]; description: string }> = [
  { id: 'chromatic', name: 'Chromatic', colors: ['#ff0000','#ff8800','#ffff00','#00ff00','#0000ff'], description: 'Full spectrum response' },
  { id: 'warm_sunset', name: 'Warm Sunset', colors: ['#ff6b35','#f7931e','#ffd23f','#ff006e','#8338ec'], description: 'Evening warmth vibes' },
  { id: 'ocean_deep', name: 'Ocean Deep', colors: ['#03045e','#0077b6','#00b4d8','#90e0ef','#caf0f8'], description: 'Underwater tranquility' },
  { id: 'neon_cyberpunk', name: 'Neon Cyberpunk', colors: ['#ff00ff','#00ffff','#ffff00','#ff0080','#8000ff'], description: 'High contrast electric' },
  { id: 'monochrome', name: 'Monochrome', colors: ['#ffffff','#cccccc','#999999','#666666','#333333'], description: 'Classic elegance' },
];

const MODES: Array<{ id: SynMode; icon: React.ComponentType<{ size?: number; color?: string }>; name: string; description: string }> = [
  { id: 'liquid', icon: Waves, name: 'Liquid', description: 'Fluid dynamics simulation' },
  { id: 'fireworks', icon: Sparkles, name: 'Fireworks', description: 'Explosive beat-reactive bursts' },
  { id: 'constellation', icon: Star, name: 'Constellation', description: 'Geometric connecting lines' },
  { id: 'biological', icon: Dna, name: 'Biological', description: 'Swarming organic movement' },
];

const PRESETS = [
  { name: 'Chill', values: { intensity: 800, chaos: 15, flow: 85, glow: 60 } },
  { name: 'Party', values: { intensity: 4500, chaos: 80, flow: 50, glow: 90 } },
  { name: 'Focus', values: { intensity: 1500, chaos: 10, flow: 90, glow: 30 } },
  { name: 'Chaos', values: { intensity: 5000, chaos: 100, flow: 30, glow: 80 } },
];

function AccordionSection({ title, children, defaultOpen = true }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="accordion-section" style={{ borderRadius: 12, overflow: 'hidden', border: '1px solid rgba(255,255,255,0.06)' }}>
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className="accordion-header"
        style={{
          width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '14px 16px', background: 'rgba(255,255,255,0.03)',
          border: 'none', cursor: 'pointer', color: '#fff',
        }}
      >
        <span style={{ fontSize: 14, fontWeight: 600 }}>{title}</span>
        <motion.div animate={{ rotate: open ? 0 : -90 }} transition={{ duration: 0.2 }}>
          <ChevronDown size={16} color="rgba(255,255,255,0.5)" />
        </motion.div>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
            style={{ overflow: 'hidden' }}
          >
            <div style={{ padding: '12px 16px 16px' }}>{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function GlowSlider({ label, value, min, max, unit, onChange }: {
  label: string; value: number; min: number; max: number; unit: string; onChange: (v: number) => void;
}) {
  const [dragging, setDragging] = useState(false);
  const pct = ((value - min) / (max - min)) * 100;

  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
        <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: 13 }}>{label}</span>
        <span style={{ color: '#00f5ff', fontSize: 13, fontFamily: 'JetBrains Mono, monospace', fontWeight: 500 }}>
          {Math.round(value)}{unit}
        </span>
      </div>
      <div style={{ position: 'relative', height: 20, display: 'flex', alignItems: 'center' }}>
        <div style={{
          width: '100%', height: 6, borderRadius: 3,
          background: 'rgba(255,255,255,0.1)',
          boxShadow: dragging ? '0 0 10px rgba(0,245,255,0.2)' : 'none',
          transition: 'box-shadow 0.2s',
          position: 'relative', overflow: 'hidden',
        }}>
          <div style={{
            position: 'absolute', left: 0, top: 0, bottom: 0,
            width: `${pct}%`,
            background: 'linear-gradient(90deg, #00f5ff, #ff00aa)',
            borderRadius: 3, transition: dragging ? 'none' : 'width 0.1s',
          }} />
        </div>
        <input
          type="range"
          min={min} max={max} value={value}
          onMouseDown={() => setDragging(true)}
          onMouseUp={() => setDragging(false)}
          onChange={e => onChange(Number(e.target.value))}
          style={{
            position: 'absolute', left: 0, right: 0, opacity: 0,
            height: 20, cursor: 'pointer', width: '100%',
          }}
        />
        <div style={{
          position: 'absolute',
          left: `calc(${pct}% - 10px)`,
          width: dragging ? 24 : 20,
          height: dragging ? 24 : 20,
          borderRadius: '50%',
          background: '#fff',
          boxShadow: dragging ? '0 0 20px rgba(0,245,255,0.6)' : '0 2px 10px rgba(0,0,0,0.3)',
          pointerEvents: 'none',
          transition: 'width 0.15s, height 0.15s, left 0.05s, box-shadow 0.15s',
          transform: 'translateY(-50%)',
          top: '50%',
          marginLeft: 0,
        }} />
      </div>
    </div>
  );
}

export function ControlDeck({ onCapture }: { onCapture: () => void }) {
  const { selectedPalette, setSelectedPalette, selectedMode, setSelectedMode,
    mood, setMood, audioActive, setAudioActive, capturedMoments } = useApp();
  const [captureFlash, setCaptureFlash] = useState(false);
  const [presetAnimating, setPresetAnimating] = useState<string | null>(null);
  const [audioRequesting, setAudioRequesting] = useState(false);

  const handleCapture = () => {
    onCapture();
    setCaptureFlash(true);
    setTimeout(() => setCaptureFlash(false), 300);
  };

  const applyPreset = (preset: typeof PRESETS[0]) => {
    setPresetAnimating(preset.name);
    setMood(preset.values);
    setTimeout(() => setPresetAnimating(null), 600);
    toast.success(`🎛️ ${preset.name} preset applied`, { duration: 1500 });
  };

  const handleAudioToggle = async () => {
    if (!audioActive) {
      setAudioRequesting(true);
      try {
        // Check / request permission — stop immediately; ParticleCanvas sets up the real AudioContext
        const testStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        testStream.getTracks().forEach(t => t.stop());
        setAudioActive(true);
        toast.success('🎤 Microphone connected — visualizing live audio!', { duration: 2000 });
      } catch {
        toast.error('🎤 Microphone access denied. Please allow access in your browser settings.', { duration: 4000 });
      } finally {
        setAudioRequesting(false);
      }
    } else {
      setAudioActive(false);
      toast.info('🔇 Audio input disabled — using simulated mode.', { duration: 1500 });
    }
  };

  return (
    <div
      className="hidden-scrollbar"
      style={{
        height: '100%', overflowY: 'auto',
        display: 'flex', flexDirection: 'column', gap: 12,
      }}
    >
      <style>{`
        .hidden-scrollbar::-webkit-scrollbar { width: 4px; }
        .hidden-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .hidden-scrollbar::-webkit-scrollbar-thumb { background: rgba(0,245,255,0.2); border-radius: 2px; }
        .power-led { animation: led-pulse 2s infinite; }
        @keyframes led-pulse { 0%,100%{box-shadow:0 0 6px #00f5ff} 50%{box-shadow:0 0 16px #00f5ff,0 0 30px rgba(0,245,255,0.4)} }
        @keyframes spin-ring { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        .capture-ring { animation: spin-ring 4s linear infinite; }
        .capture-ring-fast { animation: spin-ring 1s linear infinite; }
        .accordion-header:hover { background: rgba(255,255,255,0.06) !important; }
        .toggle-track {
          width: 48px; height: 26px; border-radius: 13px; border: none; cursor: pointer;
          position: relative; transition: background 0.3s cubic-bezier(0.34,1.56,0.64,1);
          flex-shrink: 0;
        }
        .toggle-track.on { background: linear-gradient(90deg, #00f5ff, #00d4e6); box-shadow: 0 0 12px rgba(0,245,255,0.4); }
        .toggle-track.off { background: rgba(255,255,255,0.1); }
        .toggle-thumb {
          position: absolute; top: 3px; width: 20px; height: 20px;
          border-radius: 50%; background: #fff; box-shadow: 0 2px 6px rgba(0,0,0,0.3);
          transition: left 0.3s cubic-bezier(0.34,1.56,0.64,1);
        }
        .toggle-track.on .toggle-thumb { left: calc(100% - 23px); }
        .toggle-track.off .toggle-thumb { left: 3px; }
        .toggle-track:disabled { opacity: 0.6; cursor: not-allowed; }
      `}</style>

      {/* Power Switch */}
      <div style={{
        background: 'rgba(255,255,255,0.03)',
        border: '1px solid rgba(255,255,255,0.06)',
        borderRadius: 12, padding: '14px 16px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Zap size={16} color={audioActive ? '#00f5ff' : 'rgba(255,255,255,0.4)'} />
          <div>
            <div style={{ color: '#fff', fontSize: 13, fontWeight: 600 }}>Audio Input</div>
            <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: 11, marginTop: 1 }}>
              {audioRequesting ? 'Requesting mic access…' : audioActive ? 'Listening live' : 'Simulated mode'}
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {audioActive && !audioRequesting && (
            <div className="power-led" style={{
              width: 8, height: 8, borderRadius: '50%', background: '#00f5ff',
            }} />
          )}
          {audioRequesting && (
            <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}>
              <Loader2 size={14} color="#00f5ff" />
            </motion.div>
          )}
          <button
            type="button"
            onClick={handleAudioToggle}
            disabled={audioRequesting}
            className={`toggle-track ${audioActive ? 'on' : 'off'}`}
            aria-label={audioActive ? 'Disable audio input' : 'Enable audio input'}
          >
            <div className="toggle-thumb" />
          </button>
        </div>
      </div>

      {/* Color Harmonies */}
      <AccordionSection title="🎵 Color Harmonies">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {PALETTES.map((pal, i) => {
            const isActive = selectedPalette === pal.id;
            return (
              <motion.button
                key={pal.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                whileHover={{ y: -4, scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setSelectedPalette(pal.id)}
                style={{
                  background: isActive ? 'rgba(0,245,255,0.08)' : 'rgba(255,255,255,0.02)',
                  border: isActive ? '2px solid rgba(0,245,255,0.6)' : '1px solid rgba(255,255,255,0.06)',
                  borderRadius: 12, padding: '12px 14px',
                  cursor: 'pointer', textAlign: 'left', width: '100%',
                  boxShadow: isActive ? '0 0 20px rgba(0,245,255,0.2)' : 'none',
                  transition: 'border 0.2s, box-shadow 0.2s, background 0.2s',
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                }}
              >
                <div>
                  <div style={{ color: '#fff', fontSize: 13, fontWeight: 500, marginBottom: 4 }}>{pal.name}</div>
                  <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: 11 }}>{pal.description}</div>
                  <div style={{ display: 'flex', gap: 4, marginTop: 6 }}>
                    {pal.colors.map((c, ci) => (
                      <motion.div
                        key={ci}
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: i * 0.05 + ci * 0.04, type: 'spring', stiffness: 400, damping: 20 }}
                        style={{
                          width: 14, height: 14, borderRadius: '50%',
                          background: c, flexShrink: 0,
                          boxShadow: isActive ? `0 0 6px ${c}` : 'none',
                        }}
                      />
                    ))}
                  </div>
                </div>
                {isActive && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 25 }}
                    style={{
                      width: 22, height: 22, borderRadius: '50%',
                      background: '#00f5ff',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <Check size={12} color="#0a0a0f" strokeWidth={3} />
                  </motion.div>
                )}
              </motion.button>
            );
          })}
        </div>
      </AccordionSection>

      {/* Mood Mixer */}
      <AccordionSection title="🎚️ Mood Mixer">
        {/* Presets */}
        <div style={{ display: 'flex', gap: 6, marginBottom: 16, flexWrap: 'wrap' }}>
          {PRESETS.map(preset => (
            <motion.button
              key={preset.name}
              animate={presetAnimating === preset.name ? { scale: [1, 0.9, 1.1, 1] } : {}}
              transition={{ duration: 0.4, ease: [0.68, -0.55, 0.265, 1.55] }}
              onClick={() => applyPreset(preset)}
              style={{
                background: 'rgba(0,245,255,0.08)',
                border: '1px solid rgba(0,245,255,0.2)',
                borderRadius: 8, padding: '6px 12px',
                color: '#00f5ff', fontSize: 12, fontWeight: 500,
                cursor: 'pointer',
              }}
            >
              {preset.name}
            </motion.button>
          ))}
        </div>

        <GlowSlider label="Intensity" value={mood.intensity} min={100} max={5000} unit=" particles"
          onChange={v => setMood({ intensity: v })} />
        <GlowSlider label="Chaos" value={mood.chaos} min={0} max={100} unit="%"
          onChange={v => setMood({ chaos: v })} />
        <GlowSlider label="Flow" value={mood.flow} min={0} max={100} unit="%"
          onChange={v => setMood({ flow: v })} />
        <GlowSlider label="Glow" value={mood.glow} min={0} max={100} unit="%"
          onChange={v => setMood({ glow: v })} />
      </AccordionSection>

      {/* Synesthesia Modes */}
      <AccordionSection title="🎭 Synesthesia Modes">
        <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 4 }}>
          {MODES.map(mode => {
            const isActive = selectedMode === mode.id;
            const Icon = mode.icon;
            return (
              <motion.button
                key={mode.id}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                animate={isActive ? { scale: 1.05 } : { scale: 1 }}
                onClick={() => {
                  setSelectedMode(mode.id);
                  toast.info(`Mode: ${mode.name}`, { duration: 1000 });
                }}
                style={{
                  flexShrink: 0,
                  width: 110, minHeight: 130,
                  background: isActive ? 'rgba(0,245,255,0.1)' : 'rgba(255,255,255,0.02)',
                  border: isActive ? '2px solid #00f5ff' : '1px solid rgba(255,255,255,0.08)',
                  borderRadius: 14,
                  cursor: 'pointer', padding: '14px 10px',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
                  boxShadow: isActive ? '0 0 20px rgba(0,245,255,0.25)' : 'none',
                  transition: 'border 0.2s, background 0.2s, box-shadow 0.2s',
                }}
              >
                <motion.div animate={isActive ? { y: [0, -3, 0] } : {}} transition={{ duration: 1.5, repeat: Infinity }}>
                  <Icon size={22} color={isActive ? '#00f5ff' : 'rgba(255,255,255,0.5)'} />
                </motion.div>
                <div style={{ color: isActive ? '#fff' : 'rgba(255,255,255,0.6)', fontSize: 12, fontWeight: 600, textAlign: 'center' }}>
                  {mode.name}
                </div>
                <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: 10, textAlign: 'center', lineHeight: 1.3 }}>
                  {mode.description}
                </div>
              </motion.button>
            );
          })}
        </div>
      </AccordionSection>

      {/* Capture Button */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '16px 0' }}>
        <div style={{ position: 'relative', width: 100, height: 100, marginBottom: 12 }}>
          {/* Rotating outer ring */}
          <div className={captureFlash ? 'capture-ring-fast' : 'capture-ring'}
            style={{
              position: 'absolute', inset: 0,
              borderRadius: '50%',
              background: 'conic-gradient(from 0deg, transparent, #00f5ff, #ff00aa, #ffff00, transparent)',
              padding: 2,
            }}
          >
            <div style={{ width: '100%', height: '100%', borderRadius: '50%', background: '#14141f' }} />
          </div>
          {/* Capture button */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.9 }}
            animate={captureFlash ? { scale: [1, 0.9, 1.1, 1] } : {}}
            transition={{ duration: 0.3, ease: [0.68, -0.55, 0.265, 1.55] }}
            onClick={handleCapture}
            style={{
              position: 'absolute', inset: 6,
              borderRadius: '50%',
              background: captureFlash
                ? 'linear-gradient(135deg, #ffffff, #00f5ff)'
                : 'linear-gradient(135deg, #00f5ff, #ff00aa)',
              border: 'none', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: captureFlash
                ? '0 0 40px rgba(255,255,255,0.6)'
                : '0 0 20px rgba(0,245,255,0.4)',
              transition: 'background 0.2s, box-shadow 0.2s',
            }}
          >
            <Camera size={24} color="#0a0a0f" strokeWidth={2.5} />
          </motion.button>
        </div>

        <div style={{ color: '#fff', fontSize: 13, fontWeight: 600, marginBottom: 4 }}>
          Capture Moment
        </div>
        <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: 11 }}>
          {capturedMoments.length} moment{capturedMoments.length !== 1 ? 's' : ''} saved · Press C
        </div>
      </div>
    </div>
  );
}