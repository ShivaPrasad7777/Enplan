import React, { useState, useRef, useEffect } from 'react';
// comment: React hooks used for zoom state, refs and lifecycle
import { useLocation } from 'react-router-dom';
import { Box, Typography } from '@mui/material';
import ButtonComposer, { ComposerButton } from '../common/ButtonComposer';
import { Renew, Subtract, Add } from '@carbon/icons-react';
// Hook that sets global zoom (updates CSS `--zoom` and emits `enplan:zoom`), used by Footer controls
import useZoom from '../../hooks/useZoom';

// ZoomInput component definition moved outside for performance optimization
// comment: Zoom slider props (current value, bounds, dragging state)
interface ZoomInputProps {
  zoom: number;
  setZoom: React.Dispatch<React.SetStateAction<number>>;
  zoomMin: number;
  zoomMax: number;
  draggingRef: { current: boolean };
}

const ZoomInput: React.FC<ZoomInputProps> = React.memo(({ zoom, setZoom, zoomMin, zoomMax, draggingRef }) => {
  return (
    <Box
      component="input"
      type="range"
      min={zoomMin}
      max={zoomMax}
      // comment: Slider step determines discrete zoom increments
      step={25}
      value={zoom}
      aria-valuemin={zoomMin}
      aria-valuemax={zoomMax}
      aria-valuenow={zoom}
      // comment: onChange handler snaps raw slider value to discrete steps
      onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
        const v = Number(e.target.value);
        // comment: snap to nearest 25% step relative to zoomMin
        const step = 25;
        // comment: compute snapped step value
        const snapped = Math.round((v - zoomMin) / step) * step + zoomMin;
        // comment: clamp snapped value within allowed min/max
        const clamped = Math.min(zoomMax, Math.max(zoomMin, snapped));
        setZoom(clamped);
      }}
      onPointerDown={(e: React.PointerEvent<HTMLInputElement>) => {
        (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
        draggingRef.current = true;
      }}
      sx={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: '50%',
        transform: 'translateY(-50%)',
        width: '100%',
        height: 24,
        p: 0,
        m: 0,
        background: 'transparent',
        appearance: 'none',
        '&:focus': {
          outline: 'none',
        },
        '&::-webkit-slider-runnable-track': {
          height: 4,
          background: 'transparent',
        },
        '&::-moz-range-track': {
          height: 4,
          background: 'transparent',
        },
        '&::-webkit-slider-thumb': {
          appearance: 'none',
          width: 8,
          height: 8,
          borderRadius: '50%',
          backgroundColor: '#6C6B6B',
          boxShadow: '0 1px 2px rgba(0,0,0,0.2)',
          margin: 0,
          transform: 'translateY(calc(-50% + 2px))',
          cursor: 'grab',
        },
        '&::-moz-range-thumb': {
          width: 8,
          height: 8,
          borderRadius: '50%',
          backgroundColor: '#6C6B6B',
          boxShadow: '0 1px 2px rgba(0,0,0,0.2)',
          margin: 0,
          transform: 'translateY(calc(-50% + 2px))',
          cursor: 'grab',
        }
      }}
    />
  );
});

ZoomInput.displayName = 'ZoomInput';

interface FooterProps {
  // User Management specific props
  totalUsers?: number;
  activeUsers?: number;
  inactiveUsers?: number;
  
  // Role Management specific props
  totalRoles?: number;
  activeRoles?: number;
  inactiveRoles?: number;
  
  // Group Management specific props
  totalGroups?: number;
  activeGroups?: number;
  inactiveGroups?: number;
  
  // Team Members Management specific props
  totalMembers?: number;
  activeMembers?: number;
  inactiveMembers?: number;
  
  // Entity Setup specific props (for backward compatibility)
  count?: number;
  label?: string;
  
  // Custom content props (for hierarchy/structure footers)
  // NOTE: added to allow module-level footers to provide their specific
  // UI without creating separate footer files. Consumers pass JSX into
  // `leftContent` / `rightContent` so Footer stays layout-only.
  leftContent?: React.ReactNode;
  rightContent?: React.ReactNode;
  justifyContent?: 'flex-start' | 'flex-end' | 'space-between' | 'center';
  
  // Test identifier
  // Preserve `data-testid` so existing tests referencing module footers
  // (e.g. reporting-structure-footer) continue to work after consolidation.
  testId?: string;
  
  // Common styling props
  height?: string;
  backgroundColor?: string;
  borderColor?: string;
  textColor?: string;
  fontSize?: string;
  fontWeight?: number;
  fontFamily?: string;
  paddingLeft?: number;
  zIndex?: number;
  // Optional right-side composer
  rightComposer?: boolean;
  onRefresh?: () => void;
  initialZoom?: number;
  // Optional selector of the element to apply zoom to (table wrapper)
  zoomTargetSelector?: string;
}

const Footer: React.FC<FooterProps> = ({
  // User Management props
  totalUsers,
  activeUsers,
  inactiveUsers,
  
  // Role Management props
  totalRoles,
  activeRoles,
  inactiveRoles,
  
  // Group Management props
  totalGroups,
  activeGroups,
  inactiveGroups,
  
  // Team Members Management props
  totalMembers,
  activeMembers,
  inactiveMembers,
  
  // Entity Setup props (for backward compatibility)
  count,
  label,
  
  // Custom content props
  leftContent,
  rightContent,
  justifyContent = 'flex-start',
  
  // Test identifier
  testId,
  
  // Common styling props
  height = '42px',
  backgroundColor = 'rgba(247, 247, 246, 1)',
  borderColor = 'rgba(240, 239, 239, 1)',
  textColor = '#5B6061',
  fontSize = '11px',
  fontWeight = 600,
  fontFamily = "'InterTight-Regular', 'Inter Tight', sans-serif",
  paddingLeft = 2,
  zIndex = 10,
  rightComposer = false,
  onRefresh,
  initialZoom = 100,
  // CSS selector for elements that the footer zoom controls should target (wrap tables in this class)
  zoomTargetSelector = '.zoom-target',
}) => {
  // Determine which display mode to use
  const isUserManagementMode = totalUsers !== undefined && activeUsers !== undefined && inactiveUsers !== undefined;
  const isRoleManagementMode = totalRoles !== undefined && activeRoles !== undefined && inactiveRoles !== undefined;
  const isGroupManagementMode = totalGroups !== undefined && activeGroups !== undefined && inactiveGroups !== undefined;
  const isTeamMembersMode = totalMembers !== undefined && activeMembers !== undefined && inactiveMembers !== undefined;
  const isEntitySetupMode = count !== undefined && label !== undefined;

  // Allowed discrete zoom levels used by the footer control
  const ALLOWED_LEVELS = [50, 75, 100, 125, 150];

  // comment: Find nearest allowed zoom level for arbitrary input
  const getClosestLevel = (v: number) => {
    let best = ALLOWED_LEVELS[0];
    let bestDiff = Math.abs(v - best);
    for (let i = 1; i < ALLOWED_LEVELS.length; i++) {
      const diff = Math.abs(v - ALLOWED_LEVELS[i]);
      if (diff < bestDiff) {
        best = ALLOWED_LEVELS[i];
        bestDiff = diff;
      }
    }
    return best;
  };

  // comment: Compute the next allowed level when stepping +/-
  const getNextLevel = (current: number, delta: number) => {
    const idx = ALLOWED_LEVELS.indexOf(getClosestLevel(current));
    const nextIdx = Math.max(0, Math.min(ALLOWED_LEVELS.length - 1, idx + delta));
    return ALLOWED_LEVELS[nextIdx];
  };

  // comment: Initialize zoom state to nearest allowed level (50-150)
  const [zoom, setZoom] = useState<number>(getClosestLevel(initialZoom));

  // Apply zoom to the provided selector so footer controls affect only the table.
  useZoom({ level: zoom, selector: zoomTargetSelector });

  // Reset zoom to the page default when navigating to a new route so each
  // page that includes a zoom adjustor starts at the initial value.
  const location = useLocation();
  useEffect(() => {
    setZoom(getClosestLevel(initialZoom));
  }, [location.pathname, initialZoom]);
  // Apply zoom to the provided selector so footer controls affect only the table.
  useZoom({ level: zoom, selector: zoomTargetSelector });

  const zoomMin = ALLOWED_LEVELS[0];
  const zoomMax = ALLOWED_LEVELS[ALLOWED_LEVELS.length - 1];

  // Percentage (0-100) for the default zoom indicator (relative to inner track)
  // Computed from the nearest allowed level for `initialZoom` and clamped into [0,100]
  const defaultIndicatorPct = Math.max(0, Math.min(100, ((getClosestLevel(initialZoom) - zoomMin) / (zoomMax - zoomMin)) * 100));

  // Step the zoom one discrete allowed level up/down (delta is -1 or +1)
  const changeZoom = (delta: number) => setZoom(z => getNextLevel(z, delta));

  const trackRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef<boolean>(false);
  
  // comment: handle pointer dragging to update zoom while user moves knob
  // comment: pointermove updates zoom based on cursor position over track
  useEffect(() => {
    const handlePointerMove = (ev: PointerEvent) => {
      if (!draggingRef.current) return;
      const rect = trackRef.current?.getBoundingClientRect();
      if (!rect) return;
      // account for 8px horizontal padding on both sides
      const innerWidth = Math.max(1, rect.width - 16);
      const x = ev.clientX - rect.left - 8;
      const pct = Math.max(0, Math.min(1, x / innerWidth));
      const raw = zoomMin + pct * (zoomMax - zoomMin);
      // Snap arbitrary raw percentage to the nearest allowed zoom level
      const snapped = getClosestLevel(raw);
      setZoom(snapped);
    };

    const handlePointerUp = () => {
      draggingRef.current = false;
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [zoomMin, zoomMax]);

  // Extract nested ternary into separate function
  const renderContent = () => {
    // If custom left content is provided, use it
    // If a consumer provided `leftContent`, render it directly. This keeps
    // the Footer implementation generic while preserving the exact content
    // and behavior previously implemented in module-specific footers.
    if (leftContent !== undefined) {
      return leftContent;
    }
    
    if (isTeamMembersMode) {
      return (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
          <Typography
            sx={{
              fontFamily,
              fontWeight,
              fontSize,
              color: textColor,
              textAlign: 'left',
            }}
          >
            Total Members: {totalMembers}
          </Typography>

          {/* Vertical Divider 1 */}
          <Box
            sx={{
              width: '1px',
              height: '25px',
              backgroundColor: 'rgba(200, 200, 200, 0.5)',
            }}
          />

          <Typography
            sx={{
              fontFamily,
              fontWeight,
              fontSize,
              color: textColor,
              textAlign: 'left',
            }}
          >
            Active Members: {activeMembers}
          </Typography>

          {/* Vertical Divider 2 */}
          <Box
            sx={{
              width: '1px',
              height: '25px',
              backgroundColor: 'rgba(200, 200, 200, 0.5)',
            }}
          />

          <Typography
            sx={{
              fontFamily,
              fontWeight,
              fontSize,
              color: textColor,
              textAlign: 'left',
            }}
          >
            Inactive Members: {inactiveMembers}
          </Typography>
        </Box>
      );
    }
    
    if (isGroupManagementMode) {
      return (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
          <Typography
            sx={{
              fontFamily,
              fontWeight,
              fontSize,
              color: textColor,
              textAlign: 'left',
            }}
          >
            Total Groups: {totalGroups}
          </Typography>

          {/* Vertical Divider 1 */}
          <Box
            sx={{
              width: '1px',
              height: '25px',
              backgroundColor: 'rgba(200, 200, 200, 0.5)',
            }}
          />

          <Typography
            sx={{
              fontFamily,
              fontWeight,
              fontSize,
              color: textColor,
              textAlign: 'left',
            }}
          >
            Active Groups: {activeGroups}
          </Typography>

          {/* Vertical Divider 2 */}
          <Box
            sx={{
              width: '1px',
              height: '25px',
              backgroundColor: 'rgba(200, 200, 200, 0.5)',
            }}
          />

          <Typography
            sx={{
              fontFamily,
              fontWeight,
              fontSize,
              color: textColor,
              textAlign: 'left',
            }}
          >
            Inactive Groups: {inactiveGroups}
          </Typography>
        </Box>
      );
    }
    
    if (isRoleManagementMode) {
      return (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
          <Typography
            sx={{
              fontFamily,
              fontWeight,
              fontSize,
              color: textColor,
              textAlign: 'left',
            }}
          >
            Total Roles: {totalRoles}
          </Typography>

          {/* Vertical Divider 1 */}
          <Box
            sx={{
              width: '1px',
              height: '25px',
              backgroundColor: 'rgba(200, 200, 200, 0.5)',
            }}
          />

          <Typography
            sx={{
              fontFamily,
              fontWeight,
              fontSize,
              color: textColor,
              textAlign: 'left',
            }}
          >
            Active Roles: {activeRoles}
          </Typography>

          {/* Vertical Divider 2 */}
          <Box
            sx={{
              width: '1px',
              height: '25px',
              backgroundColor: 'rgba(200, 200, 200, 0.5)',
            }}
          />

          <Typography
            sx={{
              fontFamily,
              fontWeight,
              fontSize,
              color: textColor,
              textAlign: 'left',
            }}
          >
            Inactive Roles: {inactiveRoles}
          </Typography>
        </Box>
      );
    }
    
    if (isUserManagementMode) {
      return (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
          <Typography
            sx={{
              fontFamily,
              fontWeight,
              fontSize,
              color: textColor,
              textAlign: 'left',
            }}
          >
            Total Users: {totalUsers}
          </Typography>

          {/* Vertical Divider 1 */}
          <Box
            sx={{
              width: '1px',
              height: '25px',
              backgroundColor: 'rgba(200, 200, 200, 0.5)',
            }}
          />

          <Typography
            sx={{
              fontFamily,
              fontWeight,
              fontSize,
              color: textColor,
              textAlign: 'left',
            }}
          >
            Active Users: {activeUsers}
          </Typography>

          {/* Vertical Divider 2 */}
          <Box
            sx={{
              width: '1px',
              height: '25px',
              backgroundColor: 'rgba(200, 200, 200, 0.5)',
            }}
          />

          <Typography
            sx={{
              fontFamily,
              fontWeight,
              fontSize,
              color: textColor,
              textAlign: 'left',
            }}
          >
            Inactive Users: {inactiveUsers}
          </Typography>
        </Box>
      );
    }
    
    if (isEntitySetupMode) {
      return (
        <Typography
          sx={{
            fontFamily,
            fontWeight,
            fontSize,
            color: textColor,
            textAlign: 'left',
          }}
        >
          {label}: {count}
        </Typography>
      );
    }
    
    return null;
  };

  return (
    <Box
    // Preserve `data-testid` for existing tests that reference module-specific footers (e.g. reporting-structure-footer)
      data-testid={testId}
      sx={{
        position: 'relative',
        width: '100%',
        height,
        background: 'inherit',
        backgroundColor,
        boxSizing: 'border-box',
        borderWidth: '1px',
        borderStyle: 'solid',
        borderColor,
        borderLeft: 0,
        borderRadius: 0,
        borderTopLeftRadius: 0,
        borderBottomRightRadius: 0,
        borderBottomLeftRadius: 0,
        boxShadow: 'none',
        fontFamily,
        fontWeight,
        fontSize,
        color: textColor,
        textAlign: 'left',
        display: 'flex',
        alignItems: 'center',
        // justifyContent is determined by prop but defaults to left-align if no content is provided
        justifyContent: (leftContent !== undefined || rightContent !== undefined) ? justifyContent : 'flex-start',
        pl: paddingLeft,
        zIndex,
      }}
    >
      {renderContent()}

      {/* Custom right content if provided */}
      {rightContent}

      {rightComposer && (
        <Box sx={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 0.5, pr: 2 }}>
          <ButtonComposer
            buttons={([
              { id: 'hiddenCols', variant: 'text-only', dividerAfter: true,
                // label with the count rendered inside a small box (styled per request)
                text: (
                  <Box sx={{ display: 'flex', alignItems: 'center', position: 'relative' }}>
                    <Box component="span" sx={{ fontSize: '11px', marginRight: '6px' }}>Hidden Column(s):</Box>
                    <Box sx={{
                      borderWidth: '0px',
                      position: 'relative',
                      width: '16px',
                      height: '16px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      transition: 'none',
                      transformOrigin: '50% 50%',
                      fontFamily: '"InterTight-Light", "Inter Tight Light", "Inter Tight", sans-serif',
                      fontWeight: 200,
                      fontStyle: 'normal',
                      fontSize: '12px',
                      color: '#D0F0FF',
                      lineHeight: '12px',
                      backgroundColor: 'rgba(0,111,230,1)',
                      borderRadius: '12px',
                    }}>0</Box>
                  </Box>
                ),
                hoverBg: 'rgba(242,242,240,1)',
                textColor: '#5B6061',
                height: '26px',
                padding: '0 5px'
              },
              { id: 'legends', text: (<span style={{ fontSize: '11px' }}>Legends</span>), variant: 'text-only', dividerAfter: true,
                hoverBg: 'rgba(242,242,240,1)',
                textColor: '#5B6061',
                height: '26px'
              },
              { id: 'refresh', icon: <Renew size={14} />, text: 'Refresh', variant: 'icon-text', onClick: () => onRefresh?.(), dividerAfter: true,
                // allow this button to size automatically to its content
                width: 'auto',
                padding: '4px 8px',
                contentSx: { width: 'auto', gap: '8px' },
                // match +/- hover background and set text color per request
                hoverBg: 'rgba(242,242,240,1)',
                textColor: '#5B6061'
              }
            ] as ComposerButton[])}
            showDividers={true}
          />

          {/* vertical divider separating composer from slider */}
          <Box sx={{ width: '1px', height: '16px', backgroundColor: 'rgba(200,200,200,0.5)', marginLeft: '8px', marginRight: '8px', alignSelf: 'center' }} />

          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            {/* comment: zoom-out button steps zoom to previous allowed level */}
            <ButtonComposer
              buttons={[{ id: 'zoom-out', icon: <Subtract size={16} />, variant: 'icon-only', onClick: () => changeZoom(-1),
                // allow icon buttons to size to their icon content
                width: 'auto',
                padding: '4px',
                contentSx: { width: 'auto' }
              } as ComposerButton]}
              showDividers={false}
            />

            {/* Slider track with vertical indicator and draggable knob */}
              <Box
              ref={trackRef}
              sx={{
                width: 140,
                height: 10,
                display: 'flex',
                alignItems: 'center',
                position: 'relative',
                cursor: 'pointer'
              }}
              onClick={(e: React.MouseEvent) => {
                // comment: click on track computes percent position and snaps to nearest level
                const rect = trackRef.current?.getBoundingClientRect();
                if (!rect) return;
                // account for 8px horizontal padding on both sides (same as pointer move)
                const innerWidth = Math.max(1, rect.width - 16);
                const x = e.clientX - rect.left - 8;
                const pct = Math.max(0, Math.min(1, x / innerWidth));
                const raw = zoomMin + pct * (zoomMax - zoomMin);
                // Snap the computed raw zoom to the nearest allowed level and apply it
                const snapped = getClosestLevel(raw);
                setZoom(snapped);
              }}
            >
              {/* visual track (contains fixed default indicator) */}
              <Box sx={{ position: 'absolute', left: 8, right: 8, height: 4, backgroundColor: 'rgba(225,225,225,1)', borderRadius: 3 }}>
                {/* fixed vertical indicator at default zoom position */}
                <Box sx={{
                  position: 'absolute',
                  left: `${defaultIndicatorPct}%`,
                  top: '50%',
                  transform: 'translate(-50%, -50%)',
                  width: '0.5px',
                  height: 12,
                  backgroundColor: 'rgba(120,120,120,0.6)',
                  pointerEvents: 'none'
                }} />
              </Box>

              {/* draggable knob */}
              <ZoomInput zoom={zoom} setZoom={setZoom} zoomMin={zoomMin} zoomMax={zoomMax} draggingRef={draggingRef} />
             
            </Box>

            {/* comment: zoom-in button steps zoom to next allowed level */}
            <ButtonComposer
              buttons={[{ id: 'zoom-in', icon: <Add size={16} />, variant: 'icon-only', onClick: () => changeZoom(1),
                width: 'auto',
                padding: '4px',
                contentSx: { width: 'auto' }
              } as ComposerButton]}
              showDividers={false}
            />

            <Box sx={{ ml: 1, display: 'flex', alignItems: 'center' }}>
              <Box sx={{
                backgroundColor: 'rgba(242,242,240,1)',
                borderRadius: '4px',
                px: 0.75,
                height: 22,
                width: 36,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                {/* comment: display current zoom percentage */}
                <Typography sx={{ fontFamily, fontWeight, fontSize, color: textColor }}>{zoom}%</Typography>
              </Box>
            </Box>
          </Box>
        </Box>
      )}
    </Box>
  );
};

export default Footer;
