import { Outlet } from 'react-router';
import { GlobalKeyboardHandler } from '../components/GlobalKeyboardHandler';
import { KeyboardShortcutsModal } from '../components/KeyboardShortcutsModal';
import { ExportModal } from '../components/ExportModal';

/**
 * Top-level shell inside the router context.
 * Gives GlobalKeyboardHandler (useNavigate) access to routing.
 * Modal overlays live here so they're available on all pages.
 */
export function AppShell() {
  return (
    <>
      <GlobalKeyboardHandler />
      <KeyboardShortcutsModal />
      <ExportModal />
      <Outlet />
    </>
  );
}
