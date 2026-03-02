import { createBrowserRouter } from 'react-router';
import { AppShell } from './pages/AppShell';
import { HeroPage } from './pages/HeroPage';
import { Root } from './pages/Root';
import { StudioPage } from './pages/StudioPage';
import { GalleryPage } from './pages/GalleryPage';
import { SettingsPage } from './pages/SettingsPage';

export const router = createBrowserRouter([
  {
    Component: AppShell,
    children: [
      { path: '/', Component: HeroPage },
      {
        Component: Root,
        children: [
          { path: 'studio', Component: StudioPage },
          { path: 'gallery', Component: GalleryPage },
          { path: 'settings', Component: SettingsPage },
        ],
      },
    ],
  },
]);
