import { RouterProvider } from 'react-router';
import { Toaster } from 'sonner';
import { router } from './routes';
import { AppProvider } from './store/AppContext';
import { CustomCursor } from './components/CustomCursor';

export default function App() {
  return (
    <AppProvider>
      <div style={{ fontFamily: "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" }}>
        <RouterProvider router={router} />
        <CustomCursor />
        <Toaster
          position="top-right"
          theme="dark"
          toastOptions={{
            style: {
              background: 'rgba(20,20,31,0.97)',
              border: '1px solid rgba(0,245,255,0.2)',
              color: '#fff',
              backdropFilter: 'blur(12px)',
              borderRadius: 12,
            },
          }}
        />
      </div>
    </AppProvider>
  );
}
