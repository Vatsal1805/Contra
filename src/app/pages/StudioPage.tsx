import { useRef, useCallback, useEffect } from "react";
import { useNavigate } from "react-router";
import { motion } from "motion/react";
import { Cpu, Wifi } from "lucide-react";
import { toast } from "sonner";
import { ParticleCanvas } from "../components/ParticleCanvas";
import { ControlDeck } from "../components/ControlDeck";
import { useApp } from "../store/AppContext";

export function StudioPage() {
  const {
    addMoment,
    selectedPalette,
    selectedMode,
    mood,
    fps,
    setFps,
    devMode,
    captureCanvasRef,
  } = useApp();
  const canvasRef = useRef<{ capture: () => string | null }>(null);
  const navigate = useNavigate();

  const handleCapture = useCallback(() => {
    if (!canvasRef.current) return;
    const dataUrl = canvasRef.current.capture();
    if (!dataUrl) return;

    const moment = {
      id: `moment-${Date.now()}`,
      dataUrl,
      timestamp: new Date(),
      mode: selectedMode,
      palette: selectedPalette,
      mood: { ...mood },
      width: 800,
      height: 600,
    };
    addMoment(moment);
    toast.success("📸 Moment captured! View in Gallery", {
      duration: 3000,
      action: { label: "Gallery", onClick: () => navigate("/gallery") },
    });
  }, [addMoment, selectedMode, selectedPalette, mood, navigate]);

  // Register the capture function in the global context
  useEffect(() => {
    captureCanvasRef.current = handleCapture;
  }, [captureCanvasRef, handleCapture]);

  return (
    <div
      style={{
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        background: "#0a0a0f",
        overflow: "hidden",
      }}
    >
      {/* Top bar */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "12px 24px",
          borderBottom: "1px solid rgba(255,255,255,0.06)",
          flexShrink: 0,
        }}
      >
        <div>
          <h1
            style={{
              color: "#fff",
              fontSize: 20,
              fontWeight: 700,
              margin: 0,
              lineHeight: 1.2,
            }}
          >
            Studio
          </h1>
          <p
            style={{
              color: "rgba(255,255,255,0.4)",
              fontSize: 12,
              margin: "2px 0 0",
            }}
          >
            Real-time audio visualization
          </p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          {devMode && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                background: "rgba(0,245,255,0.08)",
                border: "1px solid rgba(0,245,255,0.2)",
                borderRadius: 8,
                padding: "6px 12px",
              }}
            >
              <Cpu size={12} color="#00f5ff" />
              <span
                style={{
                  color: "#00f5ff",
                  fontSize: 12,
                  fontFamily: "JetBrains Mono, monospace",
                }}
              >
                {fps} fps
              </span>
              <Wifi size={12} color="#00ff88" />
              <span
                style={{
                  color: "#00ff88",
                  fontSize: 12,
                  fontFamily: "JetBrains Mono, monospace",
                }}
              >
                {Math.round(mood.intensity)} P
              </span>
            </motion.div>
          )}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              color: "rgba(255,255,255,0.4)",
              fontSize: 12,
            }}
          >
            <kbd
              style={{
                background: "rgba(255,255,255,0.05)",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: 4,
                padding: "2px 6px",
                fontSize: 11,
                fontFamily: "JetBrains Mono, monospace",
              }}
            >
              ?
            </kbd>
            <span>Shortcuts</span>
          </div>
        </div>
      </div>

      {/* Main layout */}
      <div
        style={{
          flex: 1,
          display: "flex",
          gap: 20,
          padding: 20,
          overflow: "hidden",
          minHeight: 0,
        }}
      >
        {/* Canvas area */}
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
          style={{ flex: "0 0 60%", position: "relative", minHeight: 0 }}
        >
          {/* Rotating conic gradient border */}
          <div
            style={{
              position: "absolute",
              inset: -2,
              borderRadius: 26,
              zIndex: 0,
              background:
                "conic-gradient(from 0deg, transparent, #00f5ff, #ff00aa, #ffff00, transparent)",
              animation: "spin-conic 8s linear infinite",
            }}
          >
            <style>{`@keyframes spin-conic { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }`}</style>
          </div>

          <div
            style={{
              position: "relative",
              borderRadius: 24,
              overflow: "hidden",
              height: "100%",
              zIndex: 1,
              background:
                "radial-gradient(ellipse at center, #1a0a2e 0%, #0a0a0f 70%)",
              border: "1px solid rgba(255,255,255,0.08)",
              boxShadow:
                "0 25px 50px -12px rgba(0,0,0,0.5), inset 0 1px 1px rgba(255,255,255,0.05)",
            }}
          >
            <ParticleCanvas ref={canvasRef} onFps={setFps} />

            {/* Mode indicator */}
            <div
              style={{
                position: "absolute",
                top: 16,
                left: 16,
                background: "rgba(10,10,15,0.75)",
                backdropFilter: "blur(12px)",
                border: "1px solid rgba(0,245,255,0.2)",
                borderRadius: 8,
                padding: "6px 12px",
                color: "#00f5ff",
                fontSize: 12,
                fontWeight: 500,
                textTransform: "capitalize",
                pointerEvents: "none",
              }}
            >
              {selectedMode} · {selectedPalette.replace(/_/g, " ")}
            </div>

            {/* Click hint */}
            <div
              style={{
                position: "absolute",
                bottom: 16,
                right: 16,
                color: "rgba(255,255,255,0.3)",
                fontSize: 11,
                pointerEvents: "none",
              }}
            >
              Click canvas to burst · C to capture · Scroll to zoom
            </div>
          </div>
        </motion.div>

        {/* Control Deck */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, delay: 0.1, ease: [0.4, 0, 0.2, 1] }}
          style={{
            flex: "0 0 40%",
            minHeight: 0,
            background: "rgba(20,20,31,0.6)",
            backdropFilter: "blur(12px)",
            borderRadius: 24,
            padding: "20px",
            border: "1px solid rgba(255,255,255,0.05)",
            overflow: "hidden",
          }}
        >
          <ControlDeck onCapture={handleCapture} />
        </motion.div>
      </div>
    </div>
  );
}
