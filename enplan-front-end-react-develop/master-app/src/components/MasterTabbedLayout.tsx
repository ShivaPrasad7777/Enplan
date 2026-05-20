import React, { useRef, useEffect } from 'react';
import { Box } from '@mui/material';
import { masterHomeStyles, masterHomeTabs } from '../constants/masterHomeConstants';
import { createTabStyles } from '../utils/tabUtils';

// Props for the tabbed layout component
type Props = {
  children: React.ReactNode;
  onTabClick: (index: number) => void;
};

// Determine the active tab index from the current pathname.
// This is a simple helper that maps a known route segment to the
// tab index used by this layout. It returns 1 for the "add-new-master"
// route and 0 for the default (list) view.
const getActiveTabFromPath = (pathname: string): number => {
  const pathSegments = pathname.split('/').filter(Boolean);
  const lastSegment = pathSegments[pathSegments.length - 1];

  if (lastSegment === 'add-new-master') return 1;
  return 0;
};

const MasterTabbedLayout: React.FC<Props> = ({ children, onTabClick }) => {
  // Ref to the container holding the tab elements. Used to compute
  // positioning for the animated underline element.
  const tabsWrapperRef = useRef<HTMLDivElement | null>(null);
  // Ref to the underline indicator element that visually highlights
  // the active tab by translating and resizing it.
  const underlineRef = useRef<HTMLDivElement | null>(null);

  // Compute active tab from the current URL path. This component
  // reads `window.location.pathname` because it is used in the shell
  // layout (not tied to a single router prop here).
  const activeTab = getActiveTabFromPath(window.location.pathname);

  // Position and animate the underline whenever the active tab changes.
  // The logic finds the active tab element inside the wrapper, computes
  // its offset relative to the wrapper, then updates the underline's
  // transform and width. We briefly disable transition so the initial
  // placement is instantaneous, then re-enable the transition for
  // smooth moves.
  useEffect(() => {
    const wrapper = tabsWrapperRef.current;
    const underline = underlineRef.current;
    if (!wrapper || !underline) return;

    const activeEl = wrapper.querySelector(`[data-tab-index="${activeTab}"]`);
    if (!activeEl) {
      // No active element found: hide the underline.
      underline.style.opacity = '0';
      return;
    }

    const rect = (activeEl as HTMLElement).getBoundingClientRect();
    const wrapperRect = wrapper.getBoundingClientRect();

    const left = rect.left - wrapperRect.left;
    const width = rect.width;

    // Snap underline to new position without animation, then trigger
    // the animated transition for subsequent moves.
    underline.style.transition = 'none';
    underline.style.transform = `translateX(${left}px)`;
    underline.style.width = `${width}px`;
    underline.style.opacity = '1';

    // Force layout then re-enable transition for smooth animation.
    underline.getBoundingClientRect();
    underline.style.transition = 'transform 0.18s ease, width 0.18s ease';
  }, [activeTab]);

  return (
    <Box sx={{ ...masterHomeStyles.container, position: 'relative' }}>
      <Box sx={masterHomeStyles.contentBox}>
        <Box sx={masterHomeStyles.navigationBar}>
          <Box sx={masterHomeStyles.navigationLeft}>
            <Box sx={{ position: 'relative' }} ref={tabsWrapperRef}>
              <Box sx={masterHomeStyles.tabContainer}>
                {masterHomeTabs.map(({ label, index, marginLeft }) => (
                  // Each tab is a simple Box with a `data-tab-index` attribute
                  // so the effect above can find the active tab DOM node.
                  <Box
                    key={index}
                    data-tab-index={index}
                    sx={[createTabStyles(activeTab === index, marginLeft), { '&::after': { background: 'transparent !important' } }]}
                    onClick={() => onTabClick(index)}
                  >
                    {label}
                  </Box>
                ))}
              </Box>

              {/* Visual underline used to indicate the active tab. Positioned
                  absolutely inside the tabs wrapper and manipulated via refs
                  for smooth transforms. */}
              <Box
                ref={underlineRef}
                aria-hidden="true"
                sx={{ position: 'absolute', bottom: '-4px', height: '2px', backgroundColor: 'rgba(0, 111, 230, 1)', transform: 'translateX(0px)', width: 0, opacity: 0, transition: 'transform 0.18s ease, width 0.18s ease' }}
              />
            </Box>
          </Box>
        </Box>

        <Box sx={masterHomeStyles.tabContent}>{children}</Box>
      </Box>
    </Box>
  );
};

export default MasterTabbedLayout;
