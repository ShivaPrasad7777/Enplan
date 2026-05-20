import React, { useEffect, useState } from 'react';
import { Box } from '@mui/material';
import {ENPLLogo} from 'commonApp/common';
import backgroundImages from '../constants/backgroundImages';

/*
  AuthShell
  - Provides the authentication layout with a rotating background.
  - Background images are preloaded (see useEffect) to avoid flicker
    when switching slides and an interval advances the active image.
  - The left slot defaults to the `ENPLLogo` and the right slot is
    intended for login forms or other auth controls.
  - Accessibility: decorative background images are marked `aria-hidden`.
*/

const styles = {
  outer: {
    width: '100vw',
    height: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden'
  } as React.CSSProperties
};

type AuthShellProps = {
  left?: React.ReactNode;
  right?: React.ReactNode;
  gridTemplateColumns?: string;
};

const AuthShell: React.FC<AuthShellProps> = ({ left, right, gridTemplateColumns = '1fr 1fr' }) => {
  const [index, setIndex] = useState(0);
  const images = backgroundImages;

  useEffect(() => {
    // Preload background images so transitions appear smooth.
    images.forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }, []);

  useEffect(() => {
    // Cycle the active background image every 4s. Clearing the interval
    // on unmount prevents timer leaks.
    const t = setInterval(() => setIndex((i) => (i + 1) % images.length), 4000);
    return () => clearInterval(t);
  }, []);

  return (
    <Box style={styles.outer}>
      <Box sx={{ position: 'absolute', inset: 0, zIndex: 0 }}>
        {images.map((src, i) => (
          <Box
            key={src}
            sx={{
              position: 'absolute',
              inset: 0,
              width: '100vw',
              height: '100vh',
              // Use CSS background-image so the image covers the full area
              // and the opacity transition can be hardware-accelerated.
              backgroundImage: `url(${src})`,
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

      <Box sx={{ position: 'relative', zIndex: 1, display: 'grid', gridTemplateColumns, width: '100%', height: '100vh', alignItems: 'center', justifyContent: 'center' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
          <Box sx={{ textAlign: 'center' }}>{left ?? <ENPLLogo height={70} ariaLabel="ENPLAN logo" />}</Box>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>{right}</Box>
      </Box>
    </Box>
  );
};

export default AuthShell;
