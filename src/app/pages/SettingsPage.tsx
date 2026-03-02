import { useState } from 'react';
import { motion } from 'motion/react';
import { Mic, Monitor, Zap, Info } from 'lucide-react';
import { toast } from 'sonner';
import { useApp } from '../store/AppContext';

function SettingToggle({ label, description, value, onChange }: {
  label: string; description?: string; value: boolean; onChange: (v: boolean) => void;
}) {
  return (
    <div style={{
      display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between',
      padding: '14px 0',
      borderBottom: '1px solid rgba(255,255,255,0.05)',
    }}>
      <div style={{ flex: 1, paddingRight: 20 }}>
        <div style={{ color: '#fff', fontSize: 14, fontWeight: 500 }}>{label}</div>
        {description && <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: 12, marginTop: 3 }}>{description}</div>}
      </div>
      <button
        onClick={() => onChange(!value)}
        style={{
          width: 48, height: 26, borderRadius: 13, flexShrink: 0,
          background: value ? 'linear-gradient(90deg, #00f5ff, #00d4e6)' : 'rgba(255,255,255,0.1)',
          border: 'none', cursor: 'pointer', position: 'relative',
          transition: 'background 0.3s cubic-bezier(0.34,1.56,0.64,1)',
        }}
      >
        <div style={{
          position: 'absolute', top: 3,
          left: value ? 'calc(100% - 23px)' : 3,
          width: 20, height: 20, borderRadius: '50%',
          background: '#fff', boxShadow: '0 2px 6px rgba(0,0,0,0.3)',
          transition: 'left 0.3s cubic-bezier(0.34,1.56,0.64,1)',
        }} />
      </button>
    </div>
  );
}

function SettingSlider({ label, value, min, max, step, onChange }: {
  label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void;
}) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div style={{ padding: '14px 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
        <span style={{ color: '#fff', fontSize: 14, fontWeight: 500 }}>{label}</span>
        <span style={{ color: '#00f5ff', fontSize: 13, fontFamily: 'JetBrains Mono, monospace' }}>{value}</span>
      </div>
      <div style={{ position: 'relative', height: 6, borderRadius: 3, background: 'rgba(255,255,255,0.1)' }}>
        <div style={{
          position: 'absolute', left: 0, top: 0, bottom: 0,
          width: `${pct}%`, borderRadius: 3,
          background: 'linear-gradient(90deg, #00f5ff, #ff00aa)',
        }} />
        <input
          type="range" min={min} max={max} step={step} value={value}
          onChange={e => onChange(Number(e.target.value))}
          style={{ position: 'absolute', inset: 0, opacity: 0, cursor: 'pointer', width: '100%' }}
        />
      </div>
    </div>
  );
}

function SettingSelect({ label, value, options, onChange }: {
  label: string; value: string; options: string[]; onChange: (v: string) => void;
}) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '14px 0', borderBottom: '1px solid rgba(255,255,255,0.05)',
    }}>
      <span style={{ color: '#fff', fontSize: 14, fontWeight: 500 }}>{label}</span>
      <select
        value={value}
        onChange={e => onChange(e.target.value)}
        style={{
          background: 'rgba(255,255,255,0.05)',
          border: '1px solid rgba(0,245,255,0.2)',
          borderRadius: 8, padding: '6px 12px',
          color: '#00f5ff', fontSize: 13, cursor: 'pointer',
          outline: 'none',
        }}
      >
        {options.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  );
}

const TABS = [
  { id: 'audio', label: 'Audio', icon: Mic },
  { id: 'display', label: 'Display', icon: Monitor },
  { id: 'performance', label: 'Performance', icon: Zap },
  { id: 'about', label: 'About', icon: Info },
];

export function SettingsPage() {
  const { mood, setMood } = useApp();
  const [activeTab, setActiveTab] = useState('audio');

  const [audioSettings, setAudioSettings] = useState({
    inputDevice: 'Default Microphone',
    sensitivity: 75,
    noiseSuppression: true,
    backgroundViz: false,
  });
  const [displaySettings, setDisplaySettings] = useState({
    reducedMotion: false,
    highContrast: false,
    canvasResolution: 'HD (1080p)',
    showFps: false,
  });
  const [perfSettings, setPerfSettings] = useState({
    maxParticles: mood.intensity,
    batterySaver: false,
    hardwareAcceleration: true,
  });

  const save = () => {
    setMood({ intensity: perfSettings.maxParticles });
    toast.success('⚙️ Settings saved!', { duration: 2000 });
  };

  return (
    <div style={{ minHeight: '100vh', background: '#0a0a0f' }}>
      {/* Header */}
      <div style={{
        padding: '24px 32px',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
      }}>
        <h1 style={{ color: '#fff', fontSize: 24, fontWeight: 700, margin: '0 0 4px' }}>Settings</h1>
        <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 14, margin: 0 }}>
          Configure your Synesthesia Studio experience
        </p>
      </div>

      <div style={{ display: 'flex', gap: 0, maxWidth: 900, margin: '0 auto', padding: '32px 24px' }}>
        {/* Tabs */}
        <div style={{ width: 180, flexShrink: 0, marginRight: 32 }}>
          {TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                width: '100%', display: 'flex', alignItems: 'center', gap: 10,
                padding: '11px 14px', borderRadius: 10, border: 'none',
                background: activeTab === tab.id ? 'rgba(0,245,255,0.1)' : 'transparent',
                borderLeft: activeTab === tab.id ? '3px solid #00f5ff' : '3px solid transparent',
                color: activeTab === tab.id ? '#fff' : 'rgba(255,255,255,0.5)',
                cursor: 'pointer', fontSize: 14, fontWeight: activeTab === tab.id ? 600 : 400,
                marginBottom: 4, textAlign: 'left',
                transition: 'all 0.2s',
              }}
            >
              <tab.icon size={16} color={activeTab === tab.id ? '#00f5ff' : 'rgba(255,255,255,0.4)'} />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3 }}
          style={{
            flex: 1,
            background: 'rgba(20,20,31,0.6)',
            backdropFilter: 'blur(12px)',
            borderRadius: 16,
            border: '1px solid rgba(255,255,255,0.06)',
            padding: 24,
          }}
        >
          {activeTab === 'audio' && (
            <div>
              <h3 style={{ color: '#fff', fontSize: 16, fontWeight: 600, margin: '0 0 4px' }}>Audio Settings</h3>
              <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 13, margin: '0 0 20px' }}>Configure microphone and audio input</p>
              <SettingSelect label="Input Device" value={audioSettings.inputDevice}
                options={['Default Microphone', 'Built-in Microphone', 'External USB Mic']}
                onChange={v => setAudioSettings(s => ({ ...s, inputDevice: v }))} />
              <SettingSlider label="Input Sensitivity" value={audioSettings.sensitivity}
                min={0} max={100} step={1}
                onChange={v => setAudioSettings(s => ({ ...s, sensitivity: v }))} />
              <SettingToggle label="Noise Suppression"
                description="Filter out background noise for cleaner visualization"
                value={audioSettings.noiseSuppression}
                onChange={v => setAudioSettings(s => ({ ...s, noiseSuppression: v }))} />
              <SettingToggle label="Background Visualization"
                description="Continue visualizing audio when in other tabs"
                value={audioSettings.backgroundViz}
                onChange={v => setAudioSettings(s => ({ ...s, backgroundViz: v }))} />
            </div>
          )}

          {activeTab === 'display' && (
            <div>
              <h3 style={{ color: '#fff', fontSize: 16, fontWeight: 600, margin: '0 0 4px' }}>Display Settings</h3>
              <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 13, margin: '0 0 20px' }}>Visual appearance and accessibility options</p>
              <SettingToggle label="Reduced Motion"
                description="Disable animations for accessibility and performance"
                value={displaySettings.reducedMotion}
                onChange={v => setDisplaySettings(s => ({ ...s, reducedMotion: v }))} />
              <SettingToggle label="High Contrast Mode"
                description="Increase border widths and remove transparencies"
                value={displaySettings.highContrast}
                onChange={v => setDisplaySettings(s => ({ ...s, highContrast: v }))} />
              <SettingSelect label="Canvas Resolution" value={displaySettings.canvasResolution}
                options={['SD (720p)', 'HD (1080p)', '4K (2160p)']}
                onChange={v => setDisplaySettings(s => ({ ...s, canvasResolution: v }))} />
              <SettingToggle label="Show FPS Counter"
                description="Display frame rate in the Studio (triple-click logo to toggle)"
                value={displaySettings.showFps}
                onChange={v => setDisplaySettings(s => ({ ...s, showFps: v }))} />
            </div>
          )}

          {activeTab === 'performance' && (
            <div>
              <h3 style={{ color: '#fff', fontSize: 16, fontWeight: 600, margin: '0 0 4px' }}>Performance Settings</h3>
              <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 13, margin: '0 0 20px' }}>Optimize for your device</p>
              <SettingSlider label="Max Particle Count" value={perfSettings.maxParticles}
                min={500} max={5000} step={500}
                onChange={v => setPerfSettings(s => ({ ...s, maxParticles: v }))} />
              <SettingToggle label="Battery Saver Mode"
                description="Reduces visual effects when unplugged"
                value={perfSettings.batterySaver}
                onChange={v => setPerfSettings(s => ({ ...s, batterySaver: v }))} />
              <SettingToggle label="Hardware Acceleration"
                description="Use GPU for rendering (recommended)"
                value={perfSettings.hardwareAcceleration}
                onChange={v => setPerfSettings(s => ({ ...s, hardwareAcceleration: v }))} />
            </div>
          )}

          {activeTab === 'about' && (
            <div>
              <div style={{ textAlign: 'center', padding: '20px 0 30px' }}>
                <div style={{
                  width: 72, height: 72, borderRadius: '50%',
                  background: 'linear-gradient(135deg, #00f5ff, #ff00aa)',
                  margin: '0 auto 16px',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 32, boxShadow: '0 0 30px rgba(0,245,255,0.3)',
                }}>🎵</div>
                <div style={{ color: '#fff', fontSize: 22, fontWeight: 800, marginBottom: 4 }}>Synesthesia Studio</div>
                <div style={{ color: '#00f5ff', fontSize: 14, marginBottom: 16 }}>v1.0.0 — Where Sound Becomes Sight</div>
                <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: 14, lineHeight: 1.7, maxWidth: 400, margin: '0 auto' }}>
                  A real-time audio visualization tool combining Web Audio API, particle physics, and generative art. Created for the Figma Make-a-thon.
                </div>
              </div>
              {[
                { label: 'Tech Stack', value: 'React 18 · Canvas 2D · Web Audio API · Motion' },
                { label: 'Visual Modes', value: 'Liquid · Fireworks · Constellation · Biological' },
                { label: 'Color Palettes', value: '5 curated palettes' },
                { label: 'Easter Eggs', value: 'Konami Code · Triple Logo Click' },
                { label: 'Keyboard shortcuts', value: 'Press ? to view all' },
              ].map(item => (
                <div key={item.label} style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,0.05)',
                }}>
                  <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: 13 }}>{item.label}</span>
                  <span style={{ color: '#fff', fontSize: 13 }}>{item.value}</span>
                </div>
              ))}
            </div>
          )}

          {activeTab !== 'about' && (
            <div style={{ paddingTop: 24 }}>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={save}
                style={{
                  background: 'linear-gradient(90deg, #00f5ff, #00d4e6)',
                  color: '#0a0a0f', border: 'none', borderRadius: 10,
                  padding: '12px 28px', fontSize: 14, fontWeight: 700,
                  cursor: 'pointer',
                  boxShadow: '0 0 20px rgba(0,245,255,0.3)',
                }}
              >
                Save Settings
              </motion.button>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
