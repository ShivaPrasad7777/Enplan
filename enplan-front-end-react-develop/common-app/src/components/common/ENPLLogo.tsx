import React from 'react';
import getIconUrl, { resolveCommonBase } from '../../utils/iconUtils';

type Props = {
  /** Height of the logo in pixels (keeps SVG aspect ratio) */
  height?: number | string;
  /** Optional CSS class applied to the wrapper */
  className?: string;
  /** Optional aria-label for accessibility */
  ariaLabel?: string;
  /** Optional gap between SVGs (CSS length value) */
  gap?: number | string;
};

/**
 * ENPLLogo
 * Renders the ENPL wordmark by composing the letter SVGs and the logmark.
 * The component loads the SVGs from the public/icons folder so they can be
 * reused across microfrontends without bundling the assets again.
 */
const ENPLLogo: React.FC<Props> = ({
  height = 32,
  className,
  ariaLabel = 'ENPL logo',
  gap = 4,
}) => {
  const commonBase = resolveCommonBase();

  const icons = [
    { src: commonBase ? `${commonBase}/icons/ELetter.svg` : getIconUrl('ELetter.svg'), alt: 'E' },
    { src: commonBase ? `${commonBase}/icons/NLetter.svg` : getIconUrl('NLetter.svg'), alt: 'N' },
    { src: commonBase ? `${commonBase}/icons/PLetter.svg` : getIconUrl('PLetter.svg'), alt: 'P' },
    { src: commonBase ? `${commonBase}/icons/LLetter.svg` : getIconUrl('LLetter.svg'), alt: 'L' },
    { src: commonBase ? `${commonBase}/icons/Logo.svg` : getIconUrl('Logo.svg'), alt: 'logmark' },
    { src: commonBase ? `${commonBase}/icons/NLetter.svg` : getIconUrl('NLetter.svg'), alt: 'N' },
  ];

  const wrapperStyle: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: typeof gap === 'number' ? `${gap}px` : gap,
    height: typeof height === 'number' ? `${height}px` : height,
  };

  const imgStyle: React.CSSProperties = {
    height: '100%',
    width: 'auto',
    display: 'block',
  };

  return (
    <span className={className} style={wrapperStyle} aria-label={ariaLabel}>
      {icons.map((it) => {
        // derive stable key from filename in src
        const key = (() => {
          try {
            const url = new URL(it.src, window.location.href).pathname;
            return url.replace(/^.*\//, '');
          } catch (e) {
            return String(it.src);
          }
        })();

        return (
          <img
            key={key}
            src={it.src}
            alt={it.alt}
            style={imgStyle}
            loading="lazy"
            decoding="async"
            onError={(e) => {
              const target = e.currentTarget as HTMLImageElement;
              const fallback = getIconUrl((() => {
                // map alt back to filename
                if (it.alt === 'logmark') return 'Logo.svg';
                return `${it.alt}Letter.svg`;
              })());
              if (target.src !== fallback) target.src = fallback;
            }}
          />
        );
      })}
    </span>
  );
};

export default ENPLLogo;
