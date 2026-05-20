// Connection line overlay component - shared between ProcessGroupBox and ProcessGroupBoxClean
import React from 'react';
import { createPortal } from 'react-dom';

interface ConnectionLineOverlayProps {
  isDragging: boolean;
  position: { x: number; y: number } | null;
  arrowBoxRef: React.RefObject<HTMLElement | null>;
}

export const ConnectionLineOverlay: React.FC<ConnectionLineOverlayProps> = ({
  isDragging,
  position,
  arrowBoxRef,
}) => {
  if (!isDragging || !position || !arrowBoxRef.current || typeof document === 'undefined') {
    return null;
  }

  const rect = arrowBoxRef.current.getBoundingClientRect();
  // Use +12 offset to match the original implementation (icon center position)
  const x1 = rect.left + 12;
  const y1 = rect.top + 12;

  return createPortal(
    <svg
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 9999,
      }}
    >
      <defs>
        <marker id="arrow-mid-overlay" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="8" markerHeight="8" orient="auto" markerUnits="strokeWidth">
          <path d="M 0 0 L 10 5 L 0 10 z" fill="#1976d2" />
        </marker>
      </defs>
      {
        // Draw a stepped path with explicit midpoint so markerMid appears in the middle
      }
      <path
        d={`M ${x1} ${y1} L ${(x1 + position.x) / 2} ${(y1 + position.y) / 2} L ${position.x} ${position.y}`}
        stroke="#1976d2"
        strokeWidth="2"
        strokeDasharray="0"
        fill="none"
        markerMid="url(#arrow-mid-overlay)"
        style={{ color: '#1976d2' }}
      />
    </svg>,
    document.body
  );
};

