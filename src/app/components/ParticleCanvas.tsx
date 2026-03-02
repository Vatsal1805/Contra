import {
  useRef,
  useEffect,
  useCallback,
  forwardRef,
  useImperativeHandle,
} from "react";
import { toast } from "sonner";
import { useApp } from "../store/AppContext";
import type { PaletteId } from "../store/AppContext";

const PALETTES: Record<PaletteId, string[]> = {
  chromatic: ["#ff0000", "#ff8800", "#ffff00", "#00ff00", "#0088ff", "#ff00ff"],
  warm_sunset: [
    "#ff6b35",
    "#f7931e",
    "#ffd23f",
    "#ff006e",
    "#8338ec",
    "#ff4d6d",
  ],
  ocean_deep: [
    "#0077b6",
    "#00b4d8",
    "#90e0ef",
    "#caf0f8",
    "#48cae4",
    "#023e8a",
  ],
  neon_cyberpunk: [
    "#ff00ff",
    "#00ffff",
    "#ffff00",
    "#ff0080",
    "#8000ff",
    "#00ff80",
  ],
  monochrome: [
    "#ffffff",
    "#dddddd",
    "#aaaaaa",
    "#888888",
    "#555555",
    "#333333",
  ],
};

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  colorIdx: number;
  alpha: number;
  life: number;
  maxLife: number;
  phase: number;
  ax: number;
  ay: number;
}

function createParticle(w: number, h: number, nColors: number): Particle {
  const angle = Math.random() * Math.PI * 2;
  const speed = Math.random() * 1.5 + 0.5;
  return {
    x: Math.random() * w,
    y: Math.random() * h,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    size: Math.random() * 3 + 1,
    colorIdx: Math.floor(Math.random() * nColors),
    alpha: Math.random() * 0.7 + 0.3,
    life: Math.random() * 200 + 100,
    maxLife: 300,
    phase: Math.random() * Math.PI * 2,
    ax: 0,
    ay: 0,
  };
}

export interface ParticleCanvasHandle {
  capture: () => string | null;
}

const ParticleCanvas = forwardRef<
  ParticleCanvasHandle,
  { onFps?: (fps: number) => void }
>(({ onFps }, ref) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const rafRef = useRef<number>(0);
  const lastFpsTime = useRef(0);
  const frameCount = useRef(0);
  const mouseRef = useRef({
    x: -1000,
    y: -1000,
    clicked: false,
    clickX: 0,
    clickY: 0,
  });
  const simTime = useRef(0);
  const zoomRef = useRef(1); // Add zoom state
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const dataArrayRef = useRef<Uint8Array | null>(null);

  const {
    selectedPalette,
    selectedMode,
    mood,
    audioActive,
    audioEnabled,
    setAudioEnabled,
    setAudioActive,
  } = useApp();

  // Mirror state into a ref so the animation loop always reads fresh values
  const stateRef = useRef({
    selectedPalette,
    selectedMode,
    mood,
    audioActive,
    audioEnabled,
  });
  useEffect(() => {
    stateRef.current = {
      selectedPalette,
      selectedMode,
      mood,
      audioActive,
      audioEnabled,
    };
  }, [selectedPalette, selectedMode, mood, audioActive, audioEnabled]);

  // Expose capture via forwardRef
  useImperativeHandle(ref, () => ({
    capture: () => canvasRef.current?.toDataURL("image/png") ?? null,
  }));

  // Web Audio API setup
  useEffect(() => {
    if (audioActive && !audioEnabled) {
      navigator.mediaDevices
        .getUserMedia({ audio: true, video: false })
        .then((stream) => {
          const ctx = new AudioContext();
          const src = ctx.createMediaStreamSource(stream);
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 256;
          src.connect(analyser);
          const arr = new Uint8Array(analyser.frequencyBinCount);
          audioCtxRef.current = ctx;
          analyserRef.current = analyser;
          dataArrayRef.current = arr;
          setAudioEnabled(true);
        })
        .catch(() => {
          setAudioActive(false);
          toast.error(
            "🎤 Microphone access denied. Enable it in browser settings.",
            { duration: 4000 },
          );
        });
    }
    if (!audioActive && audioCtxRef.current) {
      audioCtxRef.current.close();
      audioCtxRef.current = null;
      analyserRef.current = null;
      dataArrayRef.current = null;
      setAudioEnabled(false);
    }
  }, [audioActive, audioEnabled, setAudioEnabled, setAudioActive]);

  const getFrequencies = useCallback((t: number) => {
    if (
      analyserRef.current &&
      dataArrayRef.current &&
      stateRef.current.audioEnabled
    ) {
      analyserRef.current.getByteFrequencyData(dataArrayRef.current);
      const d = dataArrayRef.current;
      const avg = (a: number, b: number) => {
        let s = 0;
        for (let i = a; i < b && i < d.length; i++) s += d[i];
        return s / (b - a) / 255;
      };
      return { bass: avg(0, 8), mid: avg(8, 40), treble: avg(40, 100) };
    }
    // Simulated breathing animation
    return {
      bass: Math.pow(Math.sin(t * 0.7) * 0.5 + 0.5, 2) * 0.5 + 0.15,
      mid: (Math.sin(t * 1.1 + 1) * 0.5 + 0.5) * 0.35 + 0.1,
      treble: (Math.sin(t * 2.3 + 2) * 0.5 + 0.5) * 0.25 + 0.05,
    };
  }, []);

  // Main animation loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const initParticles = () => {
      const { mood: m, selectedPalette: sp } = stateRef.current;
      const count = Math.min(m.intensity, 5000);
      const pal = PALETTES[sp];
      particlesRef.current = Array.from({ length: count }, () =>
        createParticle(canvas.width, canvas.height, pal.length),
      );
    };

    const resize = () => {
      const rect = canvas.parentElement!.getBoundingClientRect();
      canvas.width = Math.max(1, rect.width);
      canvas.height = Math.max(1, rect.height);
      initParticles();
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas.parentElement!);

    const onMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouseRef.current.x = e.clientX - rect.left;
      mouseRef.current.y = e.clientY - rect.top;
    };
    const onClick = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouseRef.current.clicked = true;
      mouseRef.current.clickX = e.clientX - rect.left;
      mouseRef.current.clickY = e.clientY - rect.top;
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const delta = e.deltaY > 0 ? 0.95 : 1.05;
      zoomRef.current = Math.max(0.5, Math.min(3, zoomRef.current * delta));
    };
    canvas.addEventListener("mousemove", onMouseMove);
    canvas.addEventListener("click", onClick);
    canvas.addEventListener("wheel", onWheel, { passive: false });

    let lastTime = 0;

    const animate = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      simTime.current += dt;
      const t = simTime.current;

      frameCount.current++;
      if (now - lastFpsTime.current > 1000) {
        onFps?.(frameCount.current);
        frameCount.current = 0;
        lastFpsTime.current = now;
      }

      const {
        selectedPalette: sp,
        selectedMode: sm,
        mood: m,
        audioActive: aa,
      } = stateRef.current;
      const palette = PALETTES[sp];
      const freq = getFrequencies(t);
      const intensityScale = m.intensity / 2500;
      const chaosScale = m.chaos / 100;
      const flowScale = m.flow / 100;
      const glowScale = m.glow / 100;

      const ctx = canvas.getContext("2d")!;
      const W = canvas.width,
        H = canvas.height;

      // Apply zoom transformation
      ctx.save();
      ctx.translate(W / 2, H / 2);
      ctx.scale(zoomRef.current, zoomRef.current);
      ctx.translate(-W / 2, -H / 2);

      // Fade trails
      const trailAlpha = aa ? 0.06 + freq.bass * 0.04 : 0.08;
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = `rgba(10,10,15,${trailAlpha})`;
      ctx.fillRect(0, 0, W, H);

      ctx.globalCompositeOperation = "lighter";

      const particles = particlesRef.current;

      // Dynamic particle count
      const targetCount = Math.min(m.intensity, 5000);
      while (particles.length < targetCount) {
        particles.push(createParticle(W, H, palette.length));
      }
      if (particles.length > targetCount) {
        particles.splice(targetCount);
      }

      const mx = mouseRef.current.x;
      const my = mouseRef.current.y;
      const clicked = mouseRef.current.clicked;
      const cx = mouseRef.current.clickX;
      const cy = mouseRef.current.clickY;
      if (clicked) mouseRef.current.clicked = false;

      // Burst on click
      if (clicked) {
        for (let i = 0; i < 60; i++) {
          const angle = (i / 60) * Math.PI * 2;
          const speed = Math.random() * 8 + 4;
          const p = createParticle(W, H, palette.length);
          p.x = cx;
          p.y = cy;
          p.vx = Math.cos(angle) * speed;
          p.vy = Math.sin(angle) * speed;
          p.size = Math.random() * 4 + 2;
          p.life = Math.random() * 80 + 40;
          p.maxLife = 120;
          particles.push(p);
        }
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.phase += dt;

        if (sm === "liquid") {
          updateLiquid(
            p,
            t,
            dt,
            W,
            H,
            freq,
            flowScale,
            chaosScale,
            intensityScale,
            mx,
            my,
          );
        } else if (sm === "fireworks") {
          updateFireworks(p, t, dt, W, H, freq, chaosScale, intensityScale);
        } else if (sm === "constellation") {
          updateConstellation(p, t, dt, W, H, freq, flowScale, mx, my);
        } else {
          updateBiological(
            p,
            i,
            particles,
            dt,
            W,
            H,
            freq,
            flowScale,
            chaosScale,
          );
        }

        p.life -= dt * 60;
        if (
          p.life <= 0 ||
          p.x < -50 ||
          p.x > W + 50 ||
          p.y < -50 ||
          p.y > H + 50
        ) {
          particles[i] = createParticle(W, H, palette.length);
          continue;
        }

        const lifeRatio = Math.min(p.life / p.maxLife, 1);
        const baseAlpha = p.alpha * lifeRatio * (1 + freq.bass * 0.5);
        const color = palette[p.colorIdx % palette.length];
        const size = p.size * (1 + freq.bass * intensityScale * 0.8);
        const glowSize = Math.max(0.5, size * (1 + glowScale * 2.5));

        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, glowSize);
        grad.addColorStop(0, hexToRgba(color, Math.min(baseAlpha, 1)));
        grad.addColorStop(0.4, hexToRgba(color, baseAlpha * 0.5));
        grad.addColorStop(1, hexToRgba(color, 0));
        ctx.beginPath();
        ctx.arc(p.x, p.y, glowSize, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();

        // Constellation lines
        if (sm === "constellation" && i % 3 === 0) {
          for (let j = i + 1; j < Math.min(i + 20, particles.length); j++) {
            const p2 = particles[j];
            const dx = p2.x - p.x,
              dy = p2.y - p.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            const maxDist = 80 + freq.mid * 60;
            if (dist < maxDist) {
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(p2.x, p2.y);
              ctx.strokeStyle = hexToRgba(
                color,
                (1 - dist / maxDist) * 0.25 * baseAlpha,
              );
              ctx.lineWidth = 0.5;
              ctx.restore(); // Restore canvas state after zoom

              ctx.stroke();
            }
          }
        }
      }

      rafRef.current = requestAnimationFrame(animate);
    };
    canvas.removeEventListener("wheel", onWheel);

    rafRef.current = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafRef.current);
      ro.disconnect();
      canvas.removeEventListener("mousemove", onMouseMove);
      canvas.removeEventListener("click", onClick);
    };
  }, [getFrequencies, onFps]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        width: "100%",
        height: "100%",
        display: "block",
        cursor: "crosshair",
      }}
    />
  );
});

// ---- Mode physics ----

function updateLiquid(
  p: Particle,
  t: number,
  dt: number,
  W: number,
  H: number,
  freq: { bass: number; mid: number; treble: number },
  flowScale: number,
  chaosScale: number,
  intensityScale: number,
  mx: number,
  my: number,
) {
  const nx = p.x / W,
    ny = p.y / H;
  const curl =
    Math.sin(nx * 6 + t * 0.8 + p.phase) * Math.cos(ny * 4 + t * 0.5);
  const forceMag = (0.3 + freq.bass * 1.5) * intensityScale;
  p.ax = curl * forceMag * (1 + chaosScale);
  p.ay = Math.cos(nx * 5 + t * 0.6) * Math.sin(ny * 7 + t * 0.9) * forceMag;

  const dx = mx - p.x,
    dy = my - p.y;
  const dist = Math.sqrt(dx * dx + dy * dy) + 1;
  if (dist < 120) {
    p.ax += (dx / dist) * 0.8 * flowScale;
    p.ay += (dy / dist) * 0.8 * flowScale;
  }

  const friction = 0.95 + flowScale * 0.04;
  p.vx = p.vx * friction + p.ax * dt * 60;
  p.vy = p.vy * friction + p.ay * dt * 60;

  const sp = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
  const maxSpeed = 3 + freq.bass * 4 + chaosScale * 3;
  if (sp > maxSpeed) {
    p.vx *= maxSpeed / sp;
    p.vy *= maxSpeed / sp;
  }

  p.x += p.vx;
  p.y += p.vy;
  if (p.x < 0) p.x = W;
  if (p.x > W) p.x = 0;
  if (p.y < 0) p.y = H;
  if (p.y > H) p.y = 0;
  p.life = 9999;
  p.maxLife = 9999;
}

function updateFireworks(
  p: Particle,
  _t: number,
  _dt: number,
  W: number,
  H: number,
  freq: { bass: number; mid: number; treble: number },
  chaosScale: number,
  intensityScale: number,
) {
  const gravity = 0.15 + chaosScale * 0.1;
  p.vy += gravity;
  p.vx *= 0.98;
  p.vy *= 0.98;

  if (freq.bass > 0.6 && Math.random() < 0.02 * intensityScale) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 4 + freq.bass * 8;
    p.x = W / 2 + (Math.random() - 0.5) * W * 0.4;
    p.y = H / 2 + (Math.random() - 0.5) * H * 0.3;
    p.vx = Math.cos(angle) * speed;
    p.vy = Math.sin(angle) * speed - 3;
    p.life = 180 + Math.random() * 60;
    p.maxLife = p.life;
  }

  p.x += p.vx;
  p.y += p.vy;
  p.size *= 0.998;
}

function updateConstellation(
  p: Particle,
  _t: number,
  _dt: number,
  W: number,
  H: number,
  freq: { bass: number; mid: number; treble: number },
  flowScale: number,
  mx: number,
  my: number,
) {
  const drift = 0.3 + freq.mid * 0.5;
  p.vx += (Math.random() - 0.5) * 0.1 * drift;
  p.vy += (Math.random() - 0.5) * 0.1 * drift;
  p.vx *= 0.97;
  p.vy *= 0.97;

  const dx = mx - p.x,
    dy = my - p.y;
  const dist = Math.sqrt(dx * dx + dy * dy) + 1;
  if (dist < 150) {
    p.vx += (dx / dist) * 0.5 * flowScale;
    p.vy += (dy / dist) * 0.5 * flowScale;
  }

  p.x += p.vx;
  p.y += p.vy;
  if (p.x < 0) {
    p.x = 0;
    p.vx *= -1;
  }
  if (p.x > W) {
    p.x = W;
    p.vx *= -1;
  }
  if (p.y < 0) {
    p.y = 0;
    p.vy *= -1;
  }
  if (p.y > H) {
    p.y = H;
    p.vy *= -1;
  }
  p.life = 9999;
  p.maxLife = 9999;
}

function updateBiological(
  p: Particle,
  idx: number,
  particles: Particle[],
  _dt: number,
  W: number,
  H: number,
  freq: { bass: number; mid: number; treble: number },
  flowScale: number,
  chaosScale: number,
) {
  let sepX = 0,
    sepY = 0,
    cohX = 0,
    cohY = 0,
    aliX = 0,
    aliY = 0,
    count = 0;
  const sepRadius = 25,
    cohRadius = 80;

  for (
    let j = Math.max(0, idx - 30);
    j < Math.min(particles.length, idx + 30);
    j++
  ) {
    if (j === idx) continue;
    const n = particles[j];
    const dx = n.x - p.x,
      dy = n.y - p.y;
    const d = Math.sqrt(dx * dx + dy * dy) + 0.1;
    if (d < sepRadius) {
      sepX -= dx / d;
      sepY -= dy / d;
    }
    if (d < cohRadius) {
      cohX += n.x;
      cohY += n.y;
      aliX += n.vx;
      aliY += n.vy;
      count++;
    }
  }

  if (count > 0) {
    cohX = cohX / count - p.x;
    cohY = cohY / count - p.y;
    aliX /= count;
    aliY /= count;
  }

  const beat = 1 + freq.bass * 2;
  p.vx += (sepX * 0.04 + cohX * 0.001 + aliX * 0.01) * beat * (1 + chaosScale);
  p.vy += (sepY * 0.04 + cohY * 0.001 + aliY * 0.01) * beat * (1 + chaosScale);
  p.vx += (Math.random() - 0.5) * 0.2 * chaosScale;
  p.vy += (Math.random() - 0.5) * 0.2 * chaosScale;

  const sp = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
  const maxSp = 2 + freq.mid * 3 + flowScale * 2;
  if (sp > maxSp) {
    p.vx *= maxSp / sp;
    p.vy *= maxSp / sp;
  }

  p.x += p.vx;
  p.y += p.vy;
  if (p.x < 0) {
    p.x = 0;
    p.vx *= -1;
  }
  if (p.x > W) {
    p.x = W;
    p.vx *= -1;
  }
  if (p.y < 0) {
    p.y = 0;
    p.vy *= -1;
  }
  if (p.y > H) {
    p.y = H;
    p.vy *= -1;
  }
  p.life = 9999;
  p.maxLife = 9999;
}

function hexToRgba(hex: string, alpha: number): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r},${g},${b},${Math.max(0, Math.min(1, alpha))})`;
}

ParticleCanvas.displayName = "ParticleCanvas";
export { ParticleCanvas };
