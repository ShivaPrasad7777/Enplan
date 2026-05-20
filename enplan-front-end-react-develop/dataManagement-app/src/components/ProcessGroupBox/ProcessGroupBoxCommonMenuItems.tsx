// Common menu items shared between processor and process group menus - extracted to reduce duplication
import React from 'react';
import { Menu } from '@mui/material';
import ActionButton from 'commonApp/ActionButton';
import { 
  SettingsServices, Flash, FlashOff, WatsonHealthCdArchive, Restart, CaretRight, 
  ChartLine, Document as DocumentIcon, CenterToFit, ColorPalette, Copy 
} from '@carbon/icons-react';

interface CommonMenuItemsProps {
  isSelected: boolean;
  handleMenuItemClick: (action: string, event: React.MouseEvent) => Promise<void>;
  handleRegularMenuItemHover: () => void;
  replayAnchorEl: HTMLElement | null;
  replayMenuOpen: boolean;
  handleReplayMouseEnter: (event: React.MouseEvent<HTMLElement>) => void;
  handleReplayMouseLeave: () => void;
  handleReplaySubmenuMouseEnter: () => void;
  handleReplaySubmenuMouseLeave: () => void;
  isProcessor?: boolean;
  isBoxDisabled?: boolean;
}

export const ProcessGroupBoxCommonMenuItems: React.FC<CommonMenuItemsProps> = ({
  isSelected,
  handleMenuItemClick,
  handleRegularMenuItemHover,
  replayAnchorEl,
  replayMenuOpen,
  handleReplayMouseEnter,
  handleReplayMouseLeave,
  handleReplaySubmenuMouseEnter,
  handleReplaySubmenuMouseLeave,
  isProcessor = false,
  isBoxDisabled = false,
}) => {
  // When a box is disabled we intentionally force most menu items to be
  // disabled to match the expected UI behavior (only Enable and Delete
  // should remain active for disabled boxes). The `forceDisabled` flag
  // centralizes that logic so it can be applied consistently to each
  // ActionButton in this shared component.
  const forceDisabled = !!isBoxDisabled; // when true, most menu items should be disabled
  return (
    <>
      <ActionButton
        role="menuitem"
        disableRipple
        disabled={forceDisabled || !isSelected}
        className="process-group-menu__item"
        onClick={(e) => handleMenuItemClick('configure', e)}
        onMouseEnter={handleRegularMenuItemHover}
        icon={<SettingsServices size={16} />}
        text={<span className="process-group-menu__text">Configure</span>}
      />

          {/* For processors show only one of Enable/Disable (depending on state). For groups keep both. */}
          {(() => {
            // Extracted from nested ternary for clarity and maintainability.
            if (isProcessor) {
              if (isBoxDisabled) {
                return (
                  <ActionButton
                    role="menuitem"
                    disableRipple
                    className="process-group-menu__item"
                    onClick={(e) => handleMenuItemClick('enable', e)}
                    onMouseEnter={handleRegularMenuItemHover}
                    icon={<Flash size={16} />}
                    text={<span className="process-group-menu__text">Enable</span>}
                    disabled={false}
                  />
                );
              }
              return (
                <ActionButton
                  role="menuitem"
                  disableRipple
                  className="process-group-menu__item"
                  onClick={(e) => handleMenuItemClick('disable', e)}
                  onMouseEnter={handleRegularMenuItemHover}
                  icon={<FlashOff size={16} />}
                  text={<span className="process-group-menu__text">Disable</span>}
                  disabled={false}
                />
              );
            }

            // For process groups show both Enable and Disable buttons. Use
            // nullish-coalescing to simplify undefined handling of `isBoxDisabled`.
            const boxDisabled = isBoxDisabled ?? false;
            return (
              <>
                <ActionButton
                  role="menuitem"
                  disableRipple
                  className="process-group-menu__item"
                  onClick={(e) => handleMenuItemClick('enable', e)}
                  onMouseEnter={handleRegularMenuItemHover}
                  icon={<Flash size={16} />}
                  text={<span className="process-group-menu__text">Enable</span>}
                  // Enable should be active when the box is disabled; otherwise allow based on box state.
                  disabled={!boxDisabled}
                />

                <ActionButton
                  role="menuitem"
                  disableRipple
                  className="process-group-menu__item"
                  onClick={(e) => handleMenuItemClick('disable', e)}
                  onMouseEnter={handleRegularMenuItemHover}
                  icon={<FlashOff size={16} />}
                  text={<span className="process-group-menu__text">Disable</span>}
                  // Disable should be disabled when the box itself is disabled.
                  disabled={boxDisabled}
                />
              </>
            );
          })()}

      <ActionButton
        role="menuitem"
        disableRipple
        // Intentionally always disabled in current UX
        disabled={true}
        className="process-group-menu__item"
        onClick={(e) => handleMenuItemClick('view-data-provenance', e)}
        onMouseEnter={handleRegularMenuItemHover}
        icon={<WatsonHealthCdArchive size={16} />}
        text={<span className="process-group-menu__text">View Data Provenance</span>}
      />

      <ActionButton
        role="menuitem"
        disableRipple
        // Replay is intentionally disabled in the current UX
        disabled={true}
        className="process-group-menu__item process-group-menu__item--with-submenu"
        onMouseEnter={(e) => handleReplayMouseEnter(e)}
        onMouseLeave={(e) => handleReplayMouseLeave(e)}
        icon={<Restart size={16} />}
        text={<span style={{ display: 'flex', alignItems: 'center', width: '100%' }}>
          <span className="process-group-menu__text">Replay Last Event</span>
          {/* Styled to sit at the far right and not interfere with mouse interactions. */}
          <CaretRight size={16} className="process-group-menu__submenu-icon" style={{ cursor: 'inherit', marginLeft: 'auto', marginTop: '3px' }} />
        </span>}
      />

      <Menu
        anchorEl={replayAnchorEl}
        open={replayMenuOpen}
        onClose={() => {}}
        keepMounted
        className="process-group-menu process-group-submenu"
        slotProps={{
          list: {
            className: 'process-group-menu__list',
            onMouseEnter: () => handleReplaySubmenuMouseEnter(),
            onMouseLeave: () => handleReplaySubmenuMouseLeave(),
          },
          paper: {
            className: 'process-group-menu__paper',
            onMouseEnter: () => handleReplaySubmenuMouseEnter(),
            onMouseLeave: () => handleReplaySubmenuMouseLeave(),
            style: {
              marginLeft: '-2px',
              opacity: 1,
              transform: 'none',
              transition: 'none',
              animation: 'none',
              visibility: replayMenuOpen ? 'visible' : 'hidden',
              pointerEvents: replayMenuOpen ? 'auto' : 'none',
            }
          },
          transition: {
            timeout: 0,
            style: { transition: 'none' }
          }
        }}
        anchorOrigin={{
          vertical: 'center',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'center',
          horizontal: 'left',
        }}
        transitionDuration={0}
        disableAutoFocusItem
        disableEnforceFocus
        disableRestoreFocus
        hideBackdrop
        disableScrollLock
      >
        <ActionButton
          role="menuitem"
          className="process-group-menu__item"
          onClick={(e) => {
            handleMenuItemClick('replay-last-event', e);
          }}
          text={<span className="process-group-menu__text">Replay Last Event</span>}
        />
      </Menu>

      <ActionButton
        role="menuitem"
        disableRipple
        disabled={forceDisabled || isProcessor}
        className="process-group-menu__item"
        onClick={(e) => handleMenuItemClick('view-status-history', e)}
        onMouseEnter={handleRegularMenuItemHover}
        icon={<ChartLine size={16} />}
        text={<span className="process-group-menu__text">View Status History</span>}
      />

      <ActionButton
        role="menuitem"
        disableRipple
        // Intentionally always disabled in current UX
        disabled={true}
        className="process-group-menu__item"
        onClick={(e) => handleMenuItemClick('view-documentation', e)}
        onMouseEnter={handleRegularMenuItemHover}
        icon={<DocumentIcon size={16} />}
        text={<span className="process-group-menu__text">View Documentation</span>}
      />

      <ActionButton
        role="menuitem"
        disableRipple
        disabled={true}
        className="process-group-menu__item"
        onClick={(e) => handleMenuItemClick('center-in-view', e)}
        onMouseEnter={handleRegularMenuItemHover}
        icon={<CenterToFit size={16} />}
        text={<span className="process-group-menu__text">Center In View</span>}
      />

      <ActionButton
        role="menuitem"
        disableRipple
        disabled={true}
        className="process-group-menu__item"
        onClick={(e) => handleMenuItemClick('change-color', e)}
        onMouseEnter={handleRegularMenuItemHover}
        icon={<ColorPalette size={16} />}
        text={<span className="process-group-menu__text">Change Color</span>}
      />

      <ActionButton
        role="menuitem"
        disableRipple
        className="process-group-menu__item"
        onClick={(e) => handleMenuItemClick('copy', e)}
        onMouseEnter={handleRegularMenuItemHover}
        icon={<Copy size={16} />}
        text={<span className="process-group-menu__text">Copy</span>}
        disabled={forceDisabled}
      />
    </>
  );
};

