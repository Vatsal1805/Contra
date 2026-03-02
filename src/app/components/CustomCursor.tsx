import { useEffect, useRef, useState } from 'react';

export function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const [clicking, setClicking] = useState(false);
  const [hovering, setHovering] = useState(false);
  const pos = useRef({ x: 0, y: 0 });
  const ring = useRef({ x: 0, y: 0 });
  const rafRef = useRef<number>(0);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      pos.current = { x: e.clientX, y: e.clientY };
      if (dotRef.current) {
        dotRef.current.style.transform = `translate(${e.clientX - 6}px, ${e.clientY - 6}px)`;
      }
      const target = e.target as HTMLElement;
      const isClickable = target.closest('button,a,[role="button"],input,select,textarea,[tabindex]');
      setHovering(!!isClickable);
    };

    const onDown = () => setClicking(true);
    const onUp = () => setClicking(false);

    let last = 0;
    const animate = (t: number) => {
      if (t - last > 16) {
        ring.current.x += (pos.current.x - ring.current.x) * 0.12;
        ring.current.y += (pos.current.y - ring.current.y) * 0.12;
        if (ringRef.current) {
          ringRef.current.style.transform = `translate(${ring.current.x - 20}px, ${ring.current.y - 20}px)`;
        }
        last = t;
      }
      rafRef.current = requestAnimationFrame(animate);
    };
    rafRef.current = requestAnimationFrame(animate);

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mousedown', onDown);
    window.addEventListener('mouseup', onUp);

    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('mouseup', onUp);
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <>
      {/* Dot */}
      <div
        ref={dotRef}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: clicking ? 8 : 12,
          height: clicking ? 8 : 12,
          background: '#00f5ff',
          borderRadius: '50%',
          pointerEvents: 'none',
          zIndex: 99999,
          mixBlendMode: 'difference',
          transition: 'width 0.1s, height 0.1s',
          willChange: 'transform',
        }}
      />
      {/* Ring */}
      <div
        ref={ringRef}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: hovering ? 48 : clicking ? 32 : 40,
          height: hovering ? 48 : clicking ? 32 : 40,
          border: `2px solid ${hovering ? '#ff00aa' : '#00f5ff'}`,
          borderRadius: '50%',
          pointerEvents: 'none',
          zIndex: 99998,
          opacity: 0.7,
          transition: 'width 0.2s, height 0.2s, border-color 0.2s',
          willChange: 'transform',
          background: hovering ? 'rgba(255,0,170,0.05)' : 'transparent',
        }}
      />
    </>
  );
}
