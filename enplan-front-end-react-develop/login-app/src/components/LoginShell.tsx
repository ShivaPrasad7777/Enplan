import React, { useEffect, useState } from 'react';
import { Box } from '@mui/material';
import {ENPLLogo} from 'commonApp/common';
import images from '../constants/backgroundImages';
import getIconUrl from 'commonApp/iconUtils';

/*
  LoginShell
  - Similar to `AuthShell` but includes a robust `getAssetUrl` helper to
  - resolve background image URLs coming from multiple sources:
    - absolute URLs (returned as-is),
    - the shared `commonApp` static asset resolver (`getIconUrl`/`resolveCommonBase`),
    - various public path globals injected by bundlers or microfrontends,
    - script tag locations (useful when the remote was loaded via a script),
    - and a final fallback to `window.location`.
  - This function is defensive: it swallows helper errors and invalid bases
    to avoid breaking the visual shell when an asset cannot be resolved.
*/

const getAssetUrl = (src: string) => {
  // If the URL is already absolute (e.g., from common-app), return it as-is
  if (/^https?:\/\//i.test(src)) {
    return src;
  }

  const cleaned = src.replace(/^\/icons\//, '');

  const tryGetFromCommon = (path: string): string | null => {
    try {
      // Try the common app icon resolver (may be undefined in some hosts).
      const maybe = (getIconUrl as any)(path);
      if (maybe) return maybe;
    } catch (e) {
      // ignore errors from remote helper
    }
    return null;
  };

  const tryFromPublicPaths = (originalSrc: string): string | null => {
    const publicPaths = [
      (window as any).__INJECTED_PUBLIC_PATH_BY_QIANKUN__,
      (window as any).__webpack_public_path__,
      (process.env as any).PUBLIC_URL,
      (process.env as any).REACT_APP_BASE_URL,
    ];

    for (const p of publicPaths) {
      if (p && typeof p === 'string') {
        try {
          // If bundlers expose a public base, construct an absolute URL.
          return new URL(originalSrc.replace(/^\//, ''), p).toString();
        } catch (err) {
          // ignore invalid base
        }
      }
    }
    return null;
  };

  const tryFromScriptTags = (originalSrc: string): string | null => {
    try {
      const scripts = Array.from(document.getElementsByTagName('script'));
      for (const s of scripts) {
        const ssrc = s.getAttribute('src') ?? '';
        if (ssrc && (ssrc.includes('login-app') || ssrc.includes('remoteEntry') || ssrc.includes('login'))) {
          try {
            const base = new URL(ssrc, window.location.href);
            const basePath = base.origin + (base.pathname ? base.pathname.replace(/\/[^/]*$/, '/') : '/');
            // When served from a script bundle, resolve the image relative
            // to the script's directory so remote assets can be found.
            return new URL(originalSrc.replace(/^\//, ''), basePath).toString();
          } catch (err) {
            // ignore invalid script base
          }
        }
      }
    } catch (e) {
      // ignore DOM access errors
    }
    return null;
  };

  const tryFallback = (originalSrc: string): string => {
    try {
      const url = new URL(originalSrc, window.location.href).toString();
      // Final fallback: resolve relative to current location. Helpful for
      // local development or when other resolution strategies fail.
      if (process.env.NODE_ENV === 'development') console.debug('LoginShell.getAssetUrl fallback', originalSrc, '->', url);
      return url;
    } catch (e) {
      return originalSrc;
    }
  };

  // Guarded resolution sequence
  const fromCommon = tryGetFromCommon(cleaned);
  if (fromCommon) return fromCommon;

  const fromPublic = tryFromPublicPaths(src);
  if (fromPublic) return fromPublic;

  const fromScript = tryFromScriptTags(src);
  if (fromScript) return fromScript;

  return tryFallback(src);
};

interface Props {
  children: React.ReactNode;
  gridTemplateColumns?: string;
}

const LoginShell: React.FC<Props> = ({ children, gridTemplateColumns }) => {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    images.forEach((src) => {
      const img = new Image();
      img.src = getAssetUrl(src);
    });
  }, []);

  useEffect(() => {
    const t = setInterval(() => setIndex((i) => (i + 1) % images.length), 4000);
    return () => clearInterval(t);
  }, []);

  return (
    <Box sx={{ width: '100vw', height: '100vh', position: 'relative', overflow: 'hidden' }}>
      <Box sx={{ position: 'absolute', inset: 0, zIndex: 0 }}>
        {images.map((src, i) => (
          <Box
            key={src}
            sx={{
              position: 'absolute',
              inset: 0,
              width: '100vw',
              height: '100vh',
              backgroundImage: `url(${getAssetUrl(src)})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              backgroundRepeat: 'no-repeat',
              opacity: index === i ? 0.65 : 0,
              transition: 'opacity 1s ease-in-out',
              willChange: 'opacity',
              filter: index === i ? 'brightness(0.95) contrast(0.98)' : undefined
            }}
            aria-hidden
          />
        ))}
        <Box sx={{ position: 'absolute', inset: 0, background: 'rgba(255,255,255,0.02)' }} aria-hidden />
      </Box>

      <Box sx={{ position: 'relative', zIndex: 1, display: 'grid', gridTemplateColumns: gridTemplateColumns ?? '1fr 1fr', width: '100%', height: '100vh', alignItems: 'center', justifyContent: 'center' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
          <Box sx={{ textAlign: 'center' }}>
            <ENPLLogo height={70} ariaLabel="ENPL logo" />
          </Box>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
          {children}
        </Box>
      </Box>
    </Box>
  );
};

export default LoginShell;
