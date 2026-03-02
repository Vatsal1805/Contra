import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useRef,
  useEffect,
} from "react";

export type SynMode = "liquid" | "fireworks" | "constellation" | "biological";
export type PaletteId =
  | "chromatic"
  | "warm_sunset"
  | "ocean_deep"
  | "neon_cyberpunk"
  | "monochrome";
export type GalleryView = "grid" | "timeline";

export interface MoodSettings {
  intensity: number;
  chaos: number;
  flow: number;
  glow: number;
}

export interface CapturedMoment {
  id: string;
  dataUrl: string;
  timestamp: Date;
  mode: SynMode;
  palette: PaletteId;
  mood: MoodSettings;
  width: number;
  height: number;
}

export interface AppState {
  audioActive: boolean;
  audioEnabled: boolean;
  selectedPalette: PaletteId;
  selectedMode: SynMode;
  mood: MoodSettings;
  capturedMoments: CapturedMoment[];
  sidebarOpen: boolean;
  galleryView: GalleryView;
  exportModalOpen: boolean;
  shortcutsModalOpen: boolean;
  exportMoment: CapturedMoment | null;
  partyMode: boolean;
  devMode: boolean;
  fps: number;
  currentPage: string;
  logoClickCount: number;
}

export interface AppActions {
  setAudioActive: (v: boolean) => void;
  setAudioEnabled: (v: boolean) => void;
  setSelectedPalette: (p: PaletteId) => void;
  setSelectedMode: (m: SynMode) => void;
  setMood: (m: Partial<MoodSettings>) => void;
  addMoment: (moment: CapturedMoment) => void;
  deleteMoment: (id: string) => void;
  setSidebarOpen: (v: boolean) => void;
  setGalleryView: (v: GalleryView) => void;
  setExportModalOpen: (v: boolean, moment?: CapturedMoment | null) => void;
  setShortcutsModalOpen: (v: boolean) => void;
  setPartyMode: (v: boolean) => void;
  setDevMode: (v: boolean) => void;
  setFps: (v: number) => void;
  setCurrentPage: (v: string) => void;
  handleLogoClick: () => void;
  captureCanvasRef: React.MutableRefObject<(() => void) | null>;
}

const defaultMood: MoodSettings = {
  intensity: 2500,
  chaos: 30,
  flow: 70,
  glow: 50,
};

const AppContext = createContext<(AppState & AppActions) | null>(null);

// Load captured moments from localStorage
function loadMomentsFromStorage(): CapturedMoment[] {
  try {
    const stored = localStorage.getItem("synesthesia_moments");
    if (!stored) return [];
    const parsed = JSON.parse(stored);
    return parsed.map((m: any) => ({
      ...m,
      timestamp: new Date(m.timestamp),
    }));
  } catch {
    return [];
  }
}

// Save captured moments to localStorage
function saveMomentsToStorage(moments: CapturedMoment[]) {
  try {
    localStorage.setItem("synesthesia_moments", JSON.stringify(moments));
  } catch (e) {
    console.warn("Failed to save moments to localStorage:", e);
  }
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [audioActive, setAudioActive] = useState(false);
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [selectedPalette, setSelectedPalette] =
    useState<PaletteId>("neon_cyberpunk");
  const [selectedMode, setSelectedMode] = useState<SynMode>("liquid");
  const [mood, _setMood] = useState<MoodSettings>(defaultMood);
  const [capturedMoments, setCapturedMoments] = useState<CapturedMoment[]>(
    loadMomentsFromStorage(),
  );
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [galleryView, setGalleryView] = useState<GalleryView>("grid");
  const [exportModalOpen, setExportModalOpenState] = useState(false);
  const [exportMoment, setExportMoment] = useState<CapturedMoment | null>(null);
  const [shortcutsModalOpen, setShortcutsModalOpen] = useState(false);
  const [partyMode, setPartyMode] = useState(false);
  const [devMode, setDevMode] = useState(false);
  const [fps, setFps] = useState(60);
  const [currentPage, setCurrentPage] = useState("studio");
  const [logoClickCount, setLogoClickCount] = useState(0);
  const captureCanvasRef = useRef<(() => void) | null>(null);

  const setMood = useCallback((m: Partial<MoodSettings>) => {
    _setMood((prev) => ({ ...prev, ...m }));
  }, []);

  const addMoment = useCallback((moment: CapturedMoment) => {
    setCapturedMoments((prev) => {
      const updated = [moment, ...prev];
      saveMomentsToStorage(updated);
      return updated;
    });
  }, []);

  const deleteMoment = useCallback((id: string) => {
    setCapturedMoments((prev) => {
      const updated = prev.filter((m) => m.id !== id);
      saveMomentsToStorage(updated);
      return updated;
    });
  }, []);

  const setExportModalOpen = useCallback(
    (v: boolean, moment?: CapturedMoment | null) => {
      setExportModalOpenState(v);
      if (moment !== undefined) setExportMoment(moment);
    },
    [],
  );

  const handleLogoClick = useCallback(() => {
    setLogoClickCount((prev) => {
      const next = prev + 1;
      if (next >= 3) {
        setDevMode((d) => !d);
        return 0;
      }
      setTimeout(() => setLogoClickCount(0), 1000);
      return next;
    });
  }, []);

  return (
    <AppContext.Provider
      value={{
        audioActive,
        setAudioActive,
        audioEnabled,
        setAudioEnabled,
        selectedPalette,
        setSelectedPalette,
        selectedMode,
        setSelectedMode,
        mood,
        setMood,
        capturedMoments,
        addMoment,
        deleteMoment,
        sidebarOpen,
        setSidebarOpen,
        galleryView,
        setGalleryView,
        exportModalOpen,
        setExportModalOpen,
        exportMoment,
        shortcutsModalOpen,
        setShortcutsModalOpen,
        partyMode,
        setPartyMode,
        devMode,
        setDevMode,
        fps,
        setFps,
        currentPage,
        setCurrentPage,
        logoClickCount,
        handleLogoClick,
        captureCanvasRef,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
