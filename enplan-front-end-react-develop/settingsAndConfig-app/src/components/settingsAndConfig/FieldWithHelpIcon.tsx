import React, { useRef, useEffect, useState, Suspense } from 'react';
import { Box } from '@mui/material';
import { HelpFilled } from '@carbon/icons-react';

// Module Federation import for shared IconWithTooltip
const IconWithTooltip = React.lazy(() => import('commonApp/IconWithTooltip'));

interface FieldWithHelpIconProps {
  children: React.ReactNode;
  tooltipText?: string;
}

const FieldWithHelpIcon: React.FC<FieldWithHelpIconProps> = ({ 
  children, 
  tooltipText = 'Help information' 
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [iconLeft, setIconLeft] = useState(0);
  const [iconTop, setIconTop] = useState(0);

  const updateIconPosition = () => {
    if (containerRef.current) {
      const label = containerRef.current.querySelector('.form-field__label') as HTMLLabelElement;
      if (label && containerRef.current) {
        // Create a temporary span to measure the actual text width
        const labelText = label.textContent?.trim() ?? '';
        const tempSpan = document.createElement('span');
        tempSpan.style.visibility = 'hidden';
        tempSpan.style.position = 'absolute';
        tempSpan.style.whiteSpace = 'nowrap';
        tempSpan.style.fontSize = window.getComputedStyle(label).fontSize;
        tempSpan.style.fontFamily = window.getComputedStyle(label).fontFamily;
        tempSpan.style.fontWeight = window.getComputedStyle(label).fontWeight;
        tempSpan.textContent = labelText;
        document.body.appendChild(tempSpan);
        
        const textWidth = tempSpan.offsetWidth;
        document.body.removeChild(tempSpan);
        
        const labelRect = label.getBoundingClientRect();
        const containerRect = containerRef.current.getBoundingClientRect();
        
        // Calculate horizontal position based on label's left edge + actual text width
        const leftPosition = labelRect.left - containerRect.left + textWidth + 4; // 4px spacing after label text
        
        // Calculate vertical position to align with label text center
        const labelTop = labelRect.top - containerRect.top;
        const labelHeight = labelRect.height;
        const iconHeight = 16; // Container height
        // Center the icon vertically with the label text
        // Position icon so its center aligns with the label's vertical center
        const topPosition = labelTop + (labelHeight / 2) - (iconHeight / 2);
        
        setIconLeft(leftPosition);
        setIconTop(topPosition);
      }
    }
  };

  useEffect(() => {
    // Try multiple times to ensure DOM is ready
    const attemptUpdate = () => {
      updateIconPosition();
    };

    // Initial attempts with increasing delays
    const timers = [
      setTimeout(attemptUpdate, 0),
      setTimeout(attemptUpdate, 50),
      setTimeout(attemptUpdate, 100),
      setTimeout(attemptUpdate, 200),
    ];

    // Update on window resize
    window.addEventListener('resize', updateIconPosition);
    
    // Use MutationObserver to detect when label is added
    let mutationObserver: MutationObserver | null = null;
    if (containerRef.current) {
      mutationObserver = new MutationObserver(() => {
        updateIconPosition();
      });
      mutationObserver.observe(containerRef.current, {
        childList: true,
        subtree: true,
      });
    }

    // Use ResizeObserver to detect label size changes
    let resizeObserver: ResizeObserver | null = null;
    const label = containerRef.current?.querySelector('.form-field__label') as HTMLLabelElement;
    if (label) {
      resizeObserver = new ResizeObserver(updateIconPosition);
      resizeObserver.observe(label);
    }

    return () => {
      timers.forEach(timer => clearTimeout(timer));
      window.removeEventListener('resize', updateIconPosition);
      if (mutationObserver) {
        mutationObserver.disconnect();
      }
      if (resizeObserver) {
        resizeObserver.disconnect();
      }
    };
  }, [children]);

  // Also update when children change
  useEffect(() => {
    const timer = setTimeout(updateIconPosition, 100);
    return () => clearTimeout(timer);
  }, [children]);

  return (
    <Box 
      ref={containerRef}
      sx={{ 
        position: 'relative', 
        width: '100%',
        '& .form-field__label': {
          display: 'inline-block',
          position: 'relative',
        }
      }}
    >
      {children}
      {/* Help circle icon positioned immediately after the label with 4px spacing */}
      {iconLeft > 0 && (
        <Box
          sx={{
            position: 'absolute',
            top: `${iconTop}px`,
            left: `${iconLeft}px`,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            height: '16px',
            pointerEvents: 'auto',
            zIndex: 1000,
          }}
        >
          <Suspense fallback={<div /> }>
            <IconWithTooltip
              title={tooltipText}
              placement="top"
              icon={(
                <Box
                  component="button"
                  type="button"
                  sx={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '16px',
                    height: '16px',
                    borderRadius: '50%',
                    backgroundColor: 'transparent',
                    transition: 'all 0.2s ease',
                    pointerEvents: 'auto',
                    cursor: 'default',
                    border: 'none',
                    padding: 0,
                    '&:hover svg': {
                      fill: 'rgba(51, 181, 229) !important',
                    }
                  }}
                >
                  <HelpFilled size={14} style={{ fill: '#6c757d', transition: 'fill 0.2s ease' }} />
                </Box>
              )}
            />
          </Suspense>
        </Box>
      )}
    </Box>
  );
};

export default FieldWithHelpIcon;

