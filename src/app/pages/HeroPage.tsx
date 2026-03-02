import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { Sparkles, ChevronDown } from 'lucide-react';
import { motion } from 'motion/react';

const TITLE = 'Synesthesia Studio';

function TypewriterTitle({ onDone }: { onDone: () => void }) {
  const [displayed, setDisplayed] = useState('');
  const [charIdx, setCharIdx] = useState(0);

  useEffect(() => {
    if (charIdx < TITLE.length) {
      const t = setTimeout(() => {
        setDisplayed(TITLE.slice(0, charIdx + 1));
        setCharIdx(i => i + 1);
      }, 40);
      return () => clearTimeout(t);
    } else {
      onDone();
    }
  }, [charIdx, onDone]);

  return (
    <span>
      {displayed}
      <span
        style={{
          display: 'inline-block',
          width: 3,
          height: '0.9em',
          background: '#00f5ff',
          marginLeft: 2,
          verticalAlign: 'middle',
          animation: charIdx < TITLE.length ? 'none' : 'blink 1s infinite',
        }}
      />
    </span>
  );
}

export function HeroPage() {
  const navigate = useNavigate();
  const [typewriterDone, setTypewriterDone] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      setMousePos({ x: e.clientX / window.innerWidth, y: e.clientY / window.innerHeight });
    };
    window.addEventListener('mousemove', onMove);
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  const px = mousePos.x - 0.5;
  const py = mousePos.y - 0.5;

  return (
    <div
      ref={containerRef}
      style={{
        width: '100%',
        minHeight: '100vh',
        background: `radial-gradient(ellipse at 20% 50%, rgba(26,10,46,0.9) 0%, transparent 50%),
                     radial-gradient(ellipse at 80% 50%, rgba(15,26,46,0.9) 0%, transparent 50%), #0a0a0f`,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        position: 'relative',
      }}
    >
      <style>{`
        @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0} }
        @keyframes float-slow {
          0%,100%{transform:translateY(0px) translateX(0px)}
          33%{transform:translateY(-30px) translateX(15px)}
          66%{transform:translateY(15px) translateX(-10px)}
        }
        @keyframes float-medium {
          0%,100%{transform:translateY(0px) rotate(0deg)}
          50%{transform:translateY(-40px) rotate(180deg)}
        }
        @keyframes float-fast {
          0%,100%{transform:translateY(0) scale(1)}
          50%{transform:translateY(-20px) scale(1.1)}
        }
        @keyframes pulse-glow {
          0%,100%{text-shadow:0 0 20px rgba(0,245,255,0.4), 0 0 60px rgba(255,0,170,0.2)}
          50%{text-shadow:0 0 40px rgba(0,245,255,0.7), 0 0 100px rgba(255,0,170,0.4), 0 0 160px rgba(255,255,0,0.15)}
        }
        @keyframes bounce-scroll {
          0%,100%{transform:translateY(0)}
          50%{transform:translateY(10px)}
        }
      `}</style>

      {/* Floating Background Shapes */}
      <div style={{
        position: 'absolute',
        width: 300, height: 300,
        borderRadius: '50%',
        background: 'rgba(0,245,255,0.04)',
        filter: 'blur(80px)',
        top: '10%', left: '10%',
        animation: 'float-slow 12s ease-in-out infinite',
        transform: `translateX(${px * -40}px) translateY(${py * -20}px)`,
        transition: 'transform 0.3s ease',
      }} />
      <div style={{
        position: 'absolute',
        width: 200, height: 200,
        background: 'rgba(255,0,170,0.04)',
        filter: 'blur(60px)',
        bottom: '15%', right: '15%',
        animation: 'float-medium 8s ease-in-out infinite',
        clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)',
        transform: `translateX(${px * -80}px) translateY(${py * -50}px)`,
        transition: 'transform 0.3s ease',
      }} />
      <div style={{
        position: 'absolute',
        width: 150, height: 150,
        background: 'rgba(255,255,0,0.03)',
        filter: 'blur(40px)',
        top: '60%', left: '60%',
        animation: 'float-fast 5s ease-in-out infinite',
        clipPath: 'polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)',
        transform: `translateX(${px * -120}px) translateY(${py * -80}px)`,
        transition: 'transform 0.3s ease',
      }} />

      {/* Extra ambient glows */}
      <div style={{
        position: 'absolute', inset: 0, pointerEvents: 'none',
        background: `radial-gradient(600px circle at ${mousePos.x * 100}% ${mousePos.y * 100}%, rgba(0,245,255,0.04) 0%, transparent 60%)`,
        transition: 'background 0.3s ease',
      }} />

      {/* Main Content */}
      <div style={{ textAlign: 'center', zIndex: 10, padding: '0 24px', maxWidth: 800 }}>

        {/* Logo badge */}
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.6, type: 'spring', stiffness: 300, damping: 20 }}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            background: 'rgba(0,245,255,0.08)',
            border: '1px solid rgba(0,245,255,0.2)',
            borderRadius: 100, padding: '6px 16px',
            marginBottom: 32,
          }}
        >
          <div style={{
            width: 8, height: 8, borderRadius: '50%',
            background: '#00f5ff',
            boxShadow: '0 0 10px #00f5ff',
            animation: 'pulse-glow 2s infinite',
          }} />
          <span style={{ color: '#00f5ff', fontSize: 13, letterSpacing: '0.08em', fontWeight: 500 }}>
            Creative Audio-Visual Tool
          </span>
        </motion.div>

        {/* Title */}
        <motion.h1
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.3 }}
          style={{
            fontSize: 'clamp(40px, 8vw, 72px)',
            fontWeight: 800,
            letterSpacing: '-0.02em',
            lineHeight: 1,
            background: 'linear-gradient(135deg, #00f5ff 0%, #ff00aa 50%, #ffff00 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            marginBottom: 0,
            animation: typewriterDone ? 'pulse-glow 2s infinite' : 'none',
          }}
        >
          <TypewriterTitle onDone={() => setTypewriterDone(true)} />
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
          style={{
            color: 'rgba(255,255,255,0.6)',
            fontSize: 'clamp(16px, 2.5vw, 20px)',
            lineHeight: 1.6,
            marginTop: 20,
            marginBottom: 0,
          }}
        >
          Where Sound Becomes Sight — real-time audio visualization meets<br />
          3D particle physics, generative art, and synesthetic magic.
        </motion.p>

        {/* Divider */}
        <motion.div
          initial={{ width: 0, opacity: 0 }}
          animate={{ width: 100, opacity: 1 }}
          transition={{ delay: 1.0, duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
          style={{
            height: 2,
            background: 'linear-gradient(90deg, #00f5ff, #ff00aa)',
            borderRadius: 1,
            margin: '28px auto',
          }}
        />

        {/* CTA Button */}
        <motion.button
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 1.2, duration: 0.5, type: 'spring', stiffness: 300, damping: 20 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate('/studio')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
            background: 'linear-gradient(90deg, #00f5ff, #00d4e6)',
            color: '#0a0a0f',
            border: 'none',
            borderRadius: 9999,
            padding: '18px 40px',
            fontSize: 17,
            fontWeight: 700,
            cursor: 'pointer',
            boxShadow: '0 0 30px rgba(0,245,255,0.4), inset 0 1px 0 rgba(255,255,255,0.3)',
            letterSpacing: '0.01em',
          }}
        >
          <Sparkles size={20} />
          Start Creating
        </motion.button>

        {/* Stats row */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            gap: 40, marginTop: 48,
          }}
        >
          {[
            { value: '5000', label: 'Max Particles' },
            { value: '4', label: 'Visual Modes' },
            { value: '60fps', label: 'Target Frame Rate' },
            { value: '∞', label: 'Creativity' },
          ].map(stat => (
            <div key={stat.label} style={{ textAlign: 'center' }}>
              <div style={{ color: '#00f5ff', fontSize: 22, fontWeight: 700 }}>{stat.value}</div>
              <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: 12, marginTop: 2 }}>{stat.label}</div>
            </div>
          ))}
        </motion.div>
      </div>

      {/* Scroll Indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5, duration: 0.5 }}
        style={{
          position: 'absolute',
          bottom: 40,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 6,
          animation: 'bounce-scroll 1.5s ease-in-out infinite',
          cursor: 'pointer',
        }}
        onClick={() => navigate('/studio')}
      >
        <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: 12, letterSpacing: '0.1em' }}>
          ENTER STUDIO
        </span>
        <ChevronDown size={20} color="rgba(255,255,255,0.4)" />
      </motion.div>
    </div>
  );
}
