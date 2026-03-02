import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';
import { useApp } from '../store/AppContext';

export function GlobalKeyboardHandler() {
  const app = useApp();
  const navigate = useNavigate();
  const konamiRef = useRef<string[]>([]);
  const konamiSequence = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName;
      const inInput = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

      // Konami code
      konamiRef.current.push(e.key);
      if (konamiRef.current.length > konamiSequence.length) {
        konamiRef.current.shift();
      }
      if (JSON.stringify(konamiRef.current) === JSON.stringify(konamiSequence)) {
        app.setPartyMode(true);
        toast.success('🎉 PARTY MODE ACTIVATED!', { duration: 3000 });
        setTimeout(() => app.setPartyMode(false), 10000);
        konamiRef.current = [];
        return;
      }

      if (inInput) return;

      switch (e.key) {
        case '?':
          app.setShortcutsModalOpen(true);
          break;
        case ' ':
          e.preventDefault();
          app.setAudioActive(!app.audioActive);
          toast.info(app.audioActive ? '⏸ Audio paused' : '▶ Audio active', { duration: 1500 });
          break;
        case 'ArrowLeft':
          e.preventDefault();
          {
            const modes: Array<typeof app.selectedMode> = ['liquid','fireworks','constellation','biological'];
            const idx = modes.indexOf(app.selectedMode);
            app.setSelectedMode(modes[(idx - 1 + modes.length) % modes.length]);
          }
          break;
        case 'ArrowRight':
          e.preventDefault();
          {
            const modes: Array<typeof app.selectedMode> = ['liquid','fireworks','constellation','biological'];
            const idx = modes.indexOf(app.selectedMode);
            app.setSelectedMode(modes[(idx + 1) % modes.length]);
          }
          break;
        case 'c':
        case 'C':
          if (app.captureCanvasRef.current) {
            app.captureCanvasRef.current();
            // Toast is shown by handleCapture in StudioPage
          }
          break;
        case 'e':
        case 'E':
          app.setExportModalOpen(true, app.capturedMoments[0] || null);
          break;
        case 'g':
        case 'G':
          navigate('/gallery');
          break;
        case 's':
        case 'S':
          navigate('/studio');
          break;
        case '1':
          app.setSelectedPalette('chromatic');
          toast.info('Palette: Chromatic', { duration: 1000 });
          break;
        case '2':
          app.setSelectedPalette('warm_sunset');
          toast.info('Palette: Warm Sunset', { duration: 1000 });
          break;
        case '3':
          app.setSelectedPalette('ocean_deep');
          toast.info('Palette: Ocean Deep', { duration: 1000 });
          break;
        case '4':
          app.setSelectedPalette('neon_cyberpunk');
          toast.info('Palette: Neon Cyberpunk', { duration: 1000 });
          break;
        case 'Escape':
          app.setExportModalOpen(false);
          app.setShortcutsModalOpen(false);
          app.setSidebarOpen(false);
          break;
      }
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [app, navigate]);

  return null;
}