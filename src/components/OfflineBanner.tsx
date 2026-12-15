import React from 'react';
import {WifiOff} from 'lucide-react';
import {useOnlineStatus} from '../hooks/useOnlineStatus';
import type {Language} from '../types/calendar';

interface OfflineBannerProps {
  language: Language;
}

export const OfflineBanner: React.FC<OfflineBannerProps> = ({language}) => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="no-print fixed right-4 bottom-16 z-40 flex items-center gap-2 rounded-lg border border-amber-700/30 bg-amber-600 px-3.5 py-2 text-xs font-medium text-white shadow-lg md:bottom-4"
    >
      <WifiOff className="h-3.5 w-3.5 shrink-0" />
      <span>
        {language === 'ne'
          ? 'अफलाइन मोड — क्यास गरिएको पात्रो र पञ्चाङ्ग सक्रिय छ'
          : 'Offline mode — cached calendar & Panchang active'}
      </span>
    </div>
  );
};
