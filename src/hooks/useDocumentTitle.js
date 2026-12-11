import { useEffect } from 'react';
import { APP_CONFIG } from '../config/appConfig';

export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | ${APP_CONFIG.appName}` : `${APP_CONFIG.appName} — ${APP_CONFIG.tagline}`;
  }, [title]);
}
