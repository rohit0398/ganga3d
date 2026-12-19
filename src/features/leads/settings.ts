import 'server-only';
import { localMode, uploadsEnabled } from '@/server/env';
export function formSettings() {
  return {
    siteKey: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || '',
    localPreview: localMode(),
    uploads: uploadsEnabled(),
  };
}
