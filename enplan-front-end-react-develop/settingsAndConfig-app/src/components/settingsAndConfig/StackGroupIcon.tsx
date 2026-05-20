import React from 'react';

interface Props { size?: number; color?: string; src?: string; alt?: string }

// Component renders either a provided image (preferred for accessibility)
// or an inline SVG fallback. Using an <img> with an explicit alt improves
// accessibility and addresses Sonar's "img role" recommendation.
const StackGroupIcon: React.FC<Props> = ({ size = 18, color = '#667085', src, alt = 'Stack group icon' }) => {
  if (src) {
    return (
      <img
        src={src}
        alt={alt}
        width={size}
        height={size}
        style={{ display: 'inline-block' }}
      />
    );
  }

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 -960 960 960"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M412.31-100q-29.92 0-51.12-21.19Q340-142.39 340-172.31V-340H172.31q-29.92 0-51.12-21.19Q100-382.39 100-412.31v-375.38q0-29.92 21.19-51.12Q142.39-860 172.31-860h375.38q29.92 0 51.12 21.19Q620-817.61 620-787.69V-620h167.69q29.92 0 51.12 21.19Q860-577.61 860-547.69v375.38q0 29.92-21.19 51.12Q817.61-100 787.69-100H412.31Zm0-60h375.38q5.39 0 8.85-3.46t3.46-8.85v-375.38q0-5.39-3.46-8.85t-8.85-3.46H560v-227.69q0-5.39-3.46-8.85t-8.85-3.46H172.31q-5.39 0-8.85 3.46t-3.46 8.85v375.38q0 5.39 3.46 8.85t8.85 3.46H400v227.69q0 5.39 3.46 8.85t8.85 3.46ZM480-480Z"
        fill={color}
      />
    </svg>
  );
};

export default StackGroupIcon;
