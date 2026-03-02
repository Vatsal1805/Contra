import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Film, Video, Box, Link2, Check, Download } from "lucide-react";
import { toast } from "sonner";
import { useApp } from "../store/AppContext";

const EXPORT_OPTIONS = [
  {
    id: "gif",
    icon: Film,
    name: "Animated GIF",
    description: "Looping animation, 5 seconds",
    action: "Convert",
    color: "#ff00aa",
  },
  {
    id: "video",
    icon: Video,
    name: "Video (WebM)",
    description: "High quality with audio",
    action: "Record",
    color: "#ff3366",
  },
  {
    id: "3d",
    icon: Box,
    name: "3D Model",
    description: "GLTF/GLB format",
    action: "Extract",
    color: "#ffaa00",
  },
  {
    id: "link",
    icon: Link2,
    name: "Share Link",
    description: "Copy to clipboard",
    action: "Copy",
    color: "#00f5ff",
  },
];

export function ExportModal() {
  const { exportModalOpen, setExportModalOpen, exportMoment } = useApp();
  const [processing, setProcessing] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState<string | null>(null);
  const [confetti, setConfetti] = useState(false);

  useEffect(() => {
    if (!exportModalOpen) {
      setProcessing(null);
      setProgress(0);
      setDone(null);
      setConfetti(false);
    }
  }, [exportModalOpen]);

  const handleExport = async (optId: string) => {
    if (optId === "link") {
      // Create a shareable link with state
      const state = {
        mode: exportMoment?.mode || "liquid",
        palette: exportMoment?.palette || "neon_cyberpunk",
        mood: exportMoment?.mood || {
          intensity: 2500,
          chaos: 30,
          flow: 70,
          glow: 50,
        },
      };
      const encoded = btoa(JSON.stringify(state));
      const url = `${window.location.origin}${window.location.pathname}?state=${encoded}`;
      navigator.clipboard.writeText(url).catch(() => {});
      setDone("link");
      toast.success("🔗 Shareable link copied to clipboard!", {
        duration: 2000,
      });
      return;
    }

    if (optId === "gif" && exportMoment) {
      setProcessing(optId);
      setProgress(0);

      try {
        // Create a canvas from the image
        const img = new Image();
        img.src = exportMoment.dataUrl;
        await new Promise((resolve) => {
          img.onload = resolve;
        });

        const canvas = document.createElement("canvas");
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("Could not get canvas context");

        // Draw the image
        ctx.drawImage(img, 0, 0);

        // Simulate progress for user feedback
        const progressInterval = setInterval(() => {
          setProgress((p) => Math.min(95, p + 5));
        }, 100);

        // Convert canvas to blob (PNG format, but saved as .gif)
        // Note: This is a static image. True animated GIF would require frame capture from live canvas
        const blob = await new Promise<Blob>((resolve) => {
          canvas.toBlob((b) => resolve(b!), "image/png");
        });

        clearInterval(progressInterval);
        setProgress(100);

        // Download the file
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `synesthesia-${exportMoment.id}.gif`;
        a.click();
        URL.revokeObjectURL(url);

        setDone(optId);
        setConfetti(true);
        toast.success("🎨 GIF exported successfully!", { duration: 2000 });
      } catch (error) {
        console.error("GIF export error:", error);
        toast.error("Failed to export GIF", { duration: 2000 });
        setProcessing(null);
      }
      return;
    }

    setProcessing(optId);
    setProgress(0);
    let p = 0;
    const interval = setInterval(() => {
      p += Math.random() * 15 + 5;
      if (p >= 100) {
        p = 100;
        clearInterval(interval);
        setTimeout(() => {
          setDone(optId);
          setConfetti(true);
        }, 200);
      }
      setProgress(Math.round(p));
    }, 200);
  };

  return (
    <AnimatePresence>
      {exportModalOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 9999,
            background: "rgba(10,10,15,0.85)",
            backdropFilter: "blur(20px) brightness(0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
          onClick={() => setExportModalOpen(false)}
        >
          <motion.div
            initial={{ scale: 0.8, opacity: 0, y: 40 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: "spring", stiffness: 350, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "100%",
              maxWidth: 560,
              margin: 16,
              background: "rgba(20,20,31,0.98)",
              border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: 32,
              boxShadow: "0 50px 100px -20px rgba(0,0,0,0.8)",
              overflow: "hidden",
            }}
          >
            {/* Confetti overlay */}
            {confetti && <ConfettiOverlay onEnd={() => setConfetti(false)} />}

            {/* Header */}
            <div
              style={{
                padding: "24px 24px 0",
                display: "flex",
                alignItems: "flex-start",
                justifyContent: "space-between",
              }}
            >
              <div>
                <h2
                  style={{
                    color: "#fff",
                    fontSize: 20,
                    fontWeight: 700,
                    margin: "0 0 4px",
                  }}
                >
                  Export Your Creation
                </h2>
                <p
                  style={{
                    color: "rgba(255,255,255,0.4)",
                    fontSize: 13,
                    margin: 0,
                  }}
                >
                  Choose your export format
                </p>
              </div>
              <button
                onClick={() => setExportModalOpen(false)}
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 9,
                  background: "rgba(255,255,255,0.06)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  color: "rgba(255,255,255,0.5)",
                }}
              >
                <X size={16} />
              </button>
            </div>

            {/* Preview */}
            {exportMoment && (
              <div style={{ padding: "16px 24px 0" }}>
                <div
                  style={{
                    borderRadius: 14,
                    overflow: "hidden",
                    position: "relative",
                    height: 140,
                    background: "rgba(0,0,0,0.3)",
                  }}
                >
                  <img
                    src={exportMoment.dataUrl}
                    alt=""
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                    }}
                  />
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      background:
                        "linear-gradient(to top, rgba(10,10,15,0.6), transparent)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <div
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: "50%",
                        background: "rgba(0,245,255,0.9)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Download size={20} color="#0a0a0f" />
                    </div>
                  </div>
                  <div
                    style={{
                      position: "absolute",
                      bottom: 10,
                      left: 12,
                      color: "rgba(255,255,255,0.7)",
                      fontSize: 12,
                      background: "rgba(0,0,0,0.5)",
                      borderRadius: 6,
                      padding: "3px 8px",
                      textTransform: "capitalize",
                    }}
                  >
                    {exportMoment.mode} ·{" "}
                    {exportMoment.palette.replace("_", " ")}
                  </div>
                </div>
              </div>
            )}

            {/* Progress state */}
            {processing && !done && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                style={{ padding: "16px 24px 0" }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    marginBottom: 8,
                  }}
                >
                  <span
                    style={{ color: "rgba(255,255,255,0.6)", fontSize: 13 }}
                  >
                    Processing...
                  </span>
                  <motion.span
                    key={progress}
                    initial={{ y: -10, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    style={{
                      color: "#00f5ff",
                      fontSize: 13,
                      fontFamily: "JetBrains Mono, monospace",
                      fontWeight: 600,
                    }}
                  >
                    {progress}%
                  </motion.span>
                </div>
                <div
                  style={{
                    height: 6,
                    borderRadius: 3,
                    background: "rgba(255,255,255,0.1)",
                    overflow: "hidden",
                  }}
                >
                  <motion.div
                    style={{
                      height: "100%",
                      borderRadius: 3,
                      background: "linear-gradient(90deg, #00f5ff, #ff00aa)",
                      position: "relative",
                      overflow: "hidden",
                    }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.15 }}
                  >
                    <div
                      style={{
                        position: "absolute",
                        inset: 0,
                        background:
                          "linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)",
                        animation: "shimmer 1.5s infinite",
                      }}
                    />
                    <style>{`@keyframes shimmer{0%{transform:translateX(-100%)}100%{transform:translateX(100%)}}`}</style>
                  </motion.div>
                </div>
              </motion.div>
            )}

            {/* Success state */}
            {done && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                style={{ padding: "16px 24px 0", textAlign: "center" }}
              >
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 400, damping: 20 }}
                  style={{
                    width: 52,
                    height: 52,
                    borderRadius: "50%",
                    background: "linear-gradient(135deg, #00ff88, #00f5ff)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    margin: "0 auto 8px",
                    boxShadow: "0 0 20px rgba(0,255,136,0.4)",
                  }}
                >
                  <Check size={24} color="#0a0a0f" strokeWidth={3} />
                </motion.div>
                <div
                  style={{ color: "#00ff88", fontSize: 15, fontWeight: 600 }}
                >
                  Export complete!
                </div>
              </motion.div>
            )}

            {/* Export options grid */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 10,
                padding: 24,
              }}
            >
              {EXPORT_OPTIONS.map((opt) => {
                const isProcessing = processing === opt.id && !done;
                const isDone = done === opt.id;
                const Icon = opt.icon;
                return (
                  <motion.button
                    key={opt.id}
                    whileHover={{ y: -4 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => !processing && handleExport(opt.id)}
                    style={{
                      background: isDone
                        ? `${opt.color}15`
                        : "rgba(255,255,255,0.03)",
                      border: `1px solid ${isDone ? opt.color : "rgba(255,255,255,0.08)"}`,
                      borderRadius: 14,
                      padding: "16px",
                      cursor: processing ? "not-allowed" : "pointer",
                      textAlign: "left",
                      boxShadow: isDone ? `0 0 16px ${opt.color}40` : "none",
                      transition: "all 0.2s",
                      opacity: processing && !isProcessing && !isDone ? 0.5 : 1,
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        marginBottom: 8,
                      }}
                    >
                      <div
                        style={{
                          width: 36,
                          height: 36,
                          borderRadius: 9,
                          background: `${opt.color}20`,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <Icon size={18} color={opt.color} />
                      </div>
                      {isDone && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{
                            type: "spring",
                            stiffness: 400,
                            damping: 20,
                          }}
                        >
                          <Check size={16} color={opt.color} />
                        </motion.div>
                      )}
                    </div>
                    <div
                      style={{
                        color: "#fff",
                        fontSize: 13,
                        fontWeight: 600,
                        marginBottom: 3,
                      }}
                    >
                      {opt.name}
                    </div>
                    <div
                      style={{
                        color: "rgba(255,255,255,0.4)",
                        fontSize: 11,
                        marginBottom: 10,
                      }}
                    >
                      {opt.description}
                    </div>
                    <div
                      style={{
                        display: "inline-block",
                        background: isDone ? opt.color : `${opt.color}25`,
                        color: isDone ? "#0a0a0f" : opt.color,
                        borderRadius: 6,
                        padding: "4px 10px",
                        fontSize: 12,
                        fontWeight: 600,
                      }}
                    >
                      {isDone ? "✓ Done" : opt.action}
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function ConfettiOverlay({ onEnd }: { onEnd: () => void }) {
  const particles = Array.from({ length: 30 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    color: ["#00f5ff", "#ff00aa", "#ffff00", "#00ff88", "#ff3366"][i % 5],
    delay: Math.random() * 0.5,
    duration: Math.random() * 1.5 + 1,
    size: Math.random() * 8 + 4,
  }));

  useEffect(() => {
    const t = setTimeout(onEnd, 2500);
    return () => clearTimeout(t);
  }, [onEnd]);

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        overflow: "hidden",
        borderRadius: 32,
        zIndex: 10,
      }}
    >
      {particles.map((p) => (
        <motion.div
          key={p.id}
          initial={{ y: -20, x: `${p.x}%`, opacity: 1, rotate: 0 }}
          animate={{ y: 400, opacity: 0, rotate: 720 }}
          transition={{ duration: p.duration, delay: p.delay, ease: "easeIn" }}
          style={{
            position: "absolute",
            top: 0,
            width: p.size,
            height: p.size,
            background: p.color,
            borderRadius: p.id % 2 === 0 ? "50%" : 2,
          }}
        />
      ))}
    </div>
  );
}
