import React from 'react';
import {WifiOff} from 'lucide-react';
import {useOnlineStatus} from '../hooks/useOnlineStatus';
import {Dictionary} from '../i18n';

interface OfflineIndicatorProps {
  t: Dictionary;
}

export const OfflineIndicator: React.FC<OfflineIndicatorProps> = ({t}) => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="no-print fixed left-4 right-4 top-3 z-50 mx-auto flex max-w-md items-center justify-center gap-2 rounded-xl bg-amber-600 px-4 py-2.5 text-xs font-medium text-white shadow-lg"
    >
      <WifiOff className="h-4 w-4 shrink-0" />
      <span className="truncate">{t.offlineBanner}</span>
    </div>
  );
};
