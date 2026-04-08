import React, { useEffect, useState } from 'react';
import { Wifi, WifiOff } from 'lucide-react';

const OnlineStatus: React.FC = () => {
  const [online, setOnline] = useState(navigator.onLine);
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    const handleOnline = () => { setOnline(true); setShowBanner(true); setTimeout(() => setShowBanner(false), 3000); };
    const handleOffline = () => { setOnline(false); setShowBanner(true); };
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => { window.removeEventListener('online', handleOnline); window.removeEventListener('offline', handleOffline); };
  }, []);

  if (!showBanner && online) return null;

  return (
    <div className={`fixed bottom-4 left-1/2 -translate-x-1/2 z-[60] px-4 py-2 rounded-full flex items-center gap-2 text-sm font-medium shadow-lg transition-all duration-300 ${
      online
        ? 'bg-green-900/90 text-green-100 border border-green-700'
        : 'bg-destructive/90 text-destructive-foreground border border-destructive animate-pulse'
    }`}>
      {online ? <Wifi className="w-4 h-4" /> : <WifiOff className="w-4 h-4" />}
      {online ? 'Back online — content updated' : 'You are offline'}
    </div>
  );
};

export default OnlineStatus;
