import React from 'react';
import { Box } from '@mui/material';
// Tooltips are handled by ButtonComposer via the `tooltip` property
import { Search, Filter, Replicate, ResetAlt } from '@carbon/icons-react';
import ButtonComposer, { ComposerButton } from 'commonApp/ButtonComposer';
import ActionButton from 'commonApp/ActionButton';
import CustomTooltip from 'commonApp/CustomTooltip';
import { getFlexContainerStyles, getDividerStyles } from '../userManagement/PermissionTableConstants';

interface PermissionsActionButtonsProps {
  isReadOnly?: boolean;
  hasPermissionChanges?: boolean;
  // onReset may be invoked programmatically with a preserveOpen flag
  onReset?: (preserveOpen?: boolean) => void;
  onDuplicate?: () => void;
  // To know if the Duplicate button is enabled.
  duplicateEnabled?: boolean;
  showSortButton?: boolean;
  SortIcon?: React.ComponentType<{ size?: number; color?: string }>;
  // Optional imperative ref to allow parent to trigger the reset even when
  // the button would be disabled. The exposed method should act like the
  // reset button but can bypass the disabled guard and choose whether to
  // preserve open submodule/permission UI.
  resetApiRef?: React.RefObject<{ clickIgnoreDisabled: (preserveOpen?: boolean) => void } | null>;
}

// We'll compose small icon-only buttons via ButtonComposer so keep a
// small helper to build ComposerButton entries when needed.
//exported for testing to verify the correct disabled state is passed through to the underlying ActionButton
export const makeIconComposer = (id: string, title: string, icon: React.ReactNode, onClick?: () => void, disabled = false): ComposerButton => ({
  id,
  // Provide the raw icon node and pass tooltip text separately so the
  // ButtonComposer can wrap the whole button. Wrapping the icon only
  // prevents tooltips from appearing when the button is disabled.
  icon: <span style={{ display: 'inline-flex' }}>{icon}</span>,
  tooltip: title,
  onClick: () => { if (!disabled && onClick) onClick(); },
  disabled,
  variant: 'icon-only',
  sx: {
    minWidth: '28px',
    width: '28px',
    height: '28px',
    padding: '4px',
    borderRadius: '4px',
    backgroundColor: 'transparent',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    '&:hover': { backgroundColor: 'transparent', cursor: 'default' },
    '&:disabled': { color: '#bdbdbd', cursor: 'default' }
  },
  contentSx: { padding: 0, gap: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }
});

const PermissionsActionButtons: React.FC<PermissionsActionButtonsProps> = ({
  isReadOnly = false,
  hasPermissionChanges = false,
  onReset,
  onDuplicate,
  // Default to enabled if not provided, as the button's disabled state will also depend on isReadOnly
  duplicateEnabled = true,
  showSortButton = false,
  SortIcon
  , resetApiRef
}) => {
  // ref to the actual reset button DOM node so we can trigger a real click
  const resetBtnRef = React.useRef<HTMLButtonElement | null>(null);

  // expose imperative API
  React.useEffect(() => {
    if (!resetApiRef) return;
    try {
      (resetApiRef as React.RefObject<any>).current = {
        // Temporarily enable the button (if disabled), call .click() on the
        // underlying DOM node to simulate a real user click, then restore
        // the disabled state. If the DOM node isn't available, fall back
        // to calling the onReset handler directly.
        clickIgnoreDisabled: (preserveOpen: boolean = false) => {
          const btn = resetBtnRef.current;
          if (btn) {
            const wasDisabled = btn.disabled;
            try {
              if (wasDisabled) btn.disabled = false;
              btn.click();
            } finally {
              if (wasDisabled) btn.disabled = true;
            }

            // Ensure the reset handler runs even if the button's internal
            // onClick guard prevented it (e.g., hasPermissionChanges is false).
            if (onReset) onReset(preserveOpen);
            return;
          }

          if (onReset) onReset(preserveOpen);
        }
      };
    } catch (e) {
      // swallow - defensive
    }
    return () => {
      if (resetApiRef) (resetApiRef as React.RefObject<any>).current = null;
    };
  }, [resetApiRef, onReset]);
  return (
    <Box 
      className="permissions-action-buttons"
      sx={{ 
        display: 'flex', 
        gap: '12px', 
        alignItems: 'flex-end',
        flexWrap: 'wrap',
        alignSelf: 'flex-end',
        '@media (max-width: 768px)': {
          flexDirection: 'column',
          gap: '2px'
        }
      }}
    >
      <Box sx={getFlexContainerStyles()}>
        {/* Left icon-only composers (Search / Filter / Sort) */}
        <ButtonComposer buttons={
          (() => {
            const leftButtons: ComposerButton[] = [];
            leftButtons.push(makeIconComposer('search', 'Search', React.cloneElement(<Search size={16} />, { color: '#bdbdbd' }), undefined, isReadOnly));
            leftButtons.push(makeIconComposer('filter', 'Filter', React.cloneElement(<Filter size={16} />, { color: '#bdbdbd' }), undefined, isReadOnly));
            if (showSortButton && SortIcon) leftButtons.push(makeIconComposer('sort', 'Sort', <SortIcon size={16} color="#bdbdbd" />, undefined, isReadOnly));
            return leftButtons;
          })()
        } showDividers={false} containerSx={{ gap: '12px' }} />
      </Box>

      {/* Divider Line - Between Search/Filter/Sort and Reset/Duplicate */}
      <Box sx={{
        ...getDividerStyles(),
        alignSelf: 'center'
      }} />

      {/* Reset and Duplicate Buttons */}
      <Box sx={getFlexContainerStyles()}>
        {(() => {
          // build reset button via the shared helper so tooltip/spacing match
          // compute icon color without nested ternary for clarity
          let resetIconColor = '#ccc';
          if (isReadOnly) {
            resetIconColor = '#bdbdbd';
          } else if (hasPermissionChanges) {
            resetIconColor = '#6c757d';
          }

          const resetSx = {
            minWidth: '28px',
            width: '28px',
            height: '28px',
            padding: '4px',
            borderRadius: '4px',
            backgroundColor: 'transparent',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: hasPermissionChanges ? '#6c757d' : '#ccc',
            cursor: hasPermissionChanges ? 'pointer' : 'default',
            '&:hover': { color: hasPermissionChanges ? '#495057' : '#ccc', backgroundColor: hasPermissionChanges ? 'rgba(242, 242, 240, 1)' : 'transparent', borderRadius: '4px' }
          };

          // Duplicate button styling (matches ValidateButton from settings-and-config)
          // Determine button state and apply appropriate styling
          const isDuplicateDisabled = isReadOnly || !duplicateEnabled;
          
          // Background colors matching ValidateButton component
          const activeBg = 'rgba(0, 111, 230, 1)';
          const hoverBg = 'rgba(0, 81, 171, 1)';
          const disabledBg = 'rgba(120, 172, 244, 1)'; // Same as ValidateButton disabled state
          
          const duplicateButton: ComposerButton = {
            id: 'duplicate',
            variant: 'icon-text',
            icon: <Replicate color="white" size={16} />,
            text: 'Duplicate',
            // Only call onDuplicate if the button is not disabled
            onClick: () => { if (!isDuplicateDisabled && onDuplicate) onDuplicate(); },
            disabled: isDuplicateDisabled,
            textColor: 'white',
            sx: {
              width: '113px',
              height: '28px',
              // Background color depends on disabled state
              backgroundColor: isDuplicateDisabled ? disabledBg : activeBg,
              borderRadius: '4px',
              // Change cursor to not-allowed when disabled, pointer when enabled
              cursor: isDuplicateDisabled ? 'not-allowed' : 'pointer',
              paddingLeft: 0,
              paddingRight: 0,
              boxShadow: 'none',
              overflow: 'hidden',
              // ensure background respects the border radius and cannot bleed out
              WebkitBackgroundClip: 'padding-box',
              backgroundClip: 'padding-box',
              // Hover state: only apply hover background when not disabled
              '&:hover': { 
                backgroundColor: isDuplicateDisabled ? disabledBg : hoverBg 
              },
              '&:disabled': {
                backgroundColor: disabledBg,
                cursor: 'not-allowed'
              }
            },
            contentSx: { gap: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center' },
            textSx: { fontSize: '14px', fontWeight: 500 }
          };

          return (
            <>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <CustomTooltip title="Reset" placement="bottom" arrow followCursor={false}>
                  <ActionButton
                    ref={resetBtnRef}
                    icon={React.cloneElement(<ResetAlt size={16} />, { color: resetIconColor })}
                    onClick={() => { if (!isReadOnly && hasPermissionChanges && onReset) onReset(); }}
                    disabled={isReadOnly || !hasPermissionChanges}
                    sx={resetSx}
                    disableRipple={false}
                  />
                </CustomTooltip>
              </Box>

              <Box sx={{ ...getDividerStyles(), alignSelf: 'center' }} />
                <Box sx={{ borderRadius: '4px', overflow: 'hidden', display: 'inline-block' }}>
                <ButtonComposer buttons={[duplicateButton]} showDividers={false} containerSx={{ gap: '12px' }} />
              </Box>
            </>
          );
        })()}
      </Box>
    </Box>
  );
};

export default PermissionsActionButtons;



