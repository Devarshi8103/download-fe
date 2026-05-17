import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { BottomNav } from './components/layout/BottomNav';
import { SplashScreen } from './pages/SplashScreen';
import { HomePage } from './pages/Home';
import { YouTubePage } from './pages/YouTube';
import { InstagramPage } from './pages/Instagram';
import { WhatsAppPage } from './pages/WhatsApp';
import { GalleryPage } from './pages/Gallery';
import { PreviewPage } from './pages/Preview';
import { SettingsPage } from './pages/Settings';

export default function App() {
  return (
    <BrowserRouter>
      <Toaster
        position="top-center"
        toastOptions={{
          duration: 3000,
          style: {
            background: '#1a1a27',
            color: '#fff',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: '12px',
            fontSize: '14px',
            fontWeight: '500',
            boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
          },
          success: { iconTheme: { primary: '#22c55e', secondary: '#fff' } },
          error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
        }}
      />

      <Routes>
        {/* Splash screen — no bottom nav */}
        <Route path="/splash" element={<SplashScreen />} />

        {/* Main app routes with bottom nav */}
        <Route
          path="/*"
          element={
            <div className="relative min-h-screen bg-surface-900">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/youtube" element={<YouTubePage />} />
                <Route path="/instagram" element={<InstagramPage />} />
                <Route path="/whatsapp" element={<WhatsAppPage />} />
                <Route path="/gallery" element={<GalleryPage />} />
                <Route path="/preview/:downloadId" element={<PreviewPage />} />
                <Route path="/settings" element={<SettingsPage />} />
              </Routes>
              <BottomNav />
            </div>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
