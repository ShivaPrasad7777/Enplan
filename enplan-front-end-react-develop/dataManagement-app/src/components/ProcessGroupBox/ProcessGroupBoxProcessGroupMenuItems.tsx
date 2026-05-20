// Process Group menu items component - extracted to reduce cognitive complexity
import React from 'react';
import { Menu, Divider, Box } from '@mui/material';
import ActionButton from 'commonApp/ActionButton';
import { 
  SettingsServices, List, PortInput, Play, Stop, Flash, FlashOff, 
  GroupObjects, SubtractAlt, TrashCan, CaretRight, ChartLine, CenterToFit, Copy
} from '@carbon/icons-react';

interface ProcessGroupBoxProcessGroupMenuItemsProps {
  isSelected: boolean;
  isProcessor: boolean;
  isBoxDisabled?: boolean;
  handleMenuItemClick: (action: string, event: React.MouseEvent) => Promise<void>;
  handleRegularMenuItemHover: () => void;
  versionAnchorEl: HTMLElement | null;
  versionMenuOpen: boolean;
  isVersionHovered: boolean;
  isSubmenuHovered: boolean;
  handleVersionMouseEnter: (event: React.MouseEvent<HTMLElement>) => void;
  handleVersionMouseLeave: () => void;
  handleSubmenuMouseEnter: () => void;
  handleSubmenuMouseLeave: () => void;
  replayAnchorEl: HTMLElement | null;
  replayMenuOpen: boolean;
  handleReplayMouseEnter: (event: React.MouseEvent<HTMLElement>) => void;
  handleReplayMouseLeave: () => void;
  handleReplaySubmenuMouseEnter: () => void;
  handleReplaySubmenuMouseLeave: () => void;
  downloadAnchorEl: HTMLElement | null;
  downloadMenuOpen: boolean;
  isDownloadHovered: boolean;
  isDownloadSubmenuHovered: boolean;
  handleDownloadMouseEnter: (event: React.MouseEvent<HTMLElement>) => void;
  handleDownloadMouseLeave: () => void;
  handleDownloadSubmenuMouseEnter: () => void;
  handleDownloadSubmenuMouseLeave: () => void;
}

export const ProcessGroupBoxProcessGroupMenuItems: React.FC<ProcessGroupBoxProcessGroupMenuItemsProps> = ({
  isSelected,
  isProcessor,
  isBoxDisabled,
  handleMenuItemClick,
  handleRegularMenuItemHover,
  versionAnchorEl,
  versionMenuOpen,
  isVersionHovered,
  isSubmenuHovered,
  handleVersionMouseEnter,
  handleVersionMouseLeave,
  handleSubmenuMouseEnter,
  handleSubmenuMouseLeave,
  replayAnchorEl,
  replayMenuOpen,
  handleReplayMouseEnter,
  handleReplayMouseLeave,
  handleReplaySubmenuMouseEnter,
  handleReplaySubmenuMouseLeave,
  downloadAnchorEl,
  downloadMenuOpen,
  isDownloadHovered,
  isDownloadSubmenuHovered,
  handleDownloadMouseEnter,
  handleDownloadMouseLeave,
  handleDownloadSubmenuMouseEnter,
  handleDownloadSubmenuMouseLeave,
}) => {
  // When a box is disabled we apply `forceDisabled` to most menu items so
  // they are inert. The enable/disable actions are handled specially below
  // so they remain usable (or hidden) according to the exact UX rules.
  const forceDisabled = !!isBoxDisabled;
  // Normalized box disabled flag for clearer expressions below
  const boxDisabled = isBoxDisabled ?? false;
  return (
    <>
      <ActionButton
        disableRipple
        disabled={forceDisabled || !isSelected || isProcessor}
        className="process-group-menu__item"
        onClick={(e) => handleMenuItemClick('configure', e)}
        onMouseEnter={handleRegularMenuItemHover}
        icon={<SettingsServices size={16} />}
        text="Configure"
      />

      <ActionButton
        disableRipple
        // Parameters is intentionally disabled in current UX
        disabled={true}
        className="process-group-menu__item"
        onClick={(e) => handleMenuItemClick('parameters', e)}
        onMouseEnter={handleRegularMenuItemHover}
        icon={<svg width="16" height="16" viewBox="0 -960 960 960" fill="currentColor"><path d="M212.31-140q-29.92 0-51.12-21.19Q140-182.39 140-212.31v-535.38q0-29.92 21.19-51.12Q182.39-820 212.31-820h535.38q29.92 0 51.12 21.19Q820-777.61 820-747.69v535.38q0 29.92-21.19 51.12Q777.61-140 747.69-140H212.31Zm0-60h535.38q5.39 0 8.85-3.46t3.46-8.85V-680H200v467.69q0 5.39 3.46 8.85t8.85 3.46ZM280-490v-60h400v60H280Zm0 160v-60h240v60H280Z"/></svg>}
        text="Parameters"
      />

      <ActionButton
        disableRipple
        // Controller Services intentionally disabled in current UX
        disabled={true}
        className="process-group-menu__item"
        onClick={(e) => handleMenuItemClick('controller-services', e)}
        onMouseEnter={handleRegularMenuItemHover}
        icon={<List size={16} />}
        text="Controller Services"
      />

      <ActionButton
        disableRipple
        // Version submenu intentionally disabled
        disabled={true}
        className="process-group-menu__item process-group-menu__item--with-submenu"
        onMouseEnter={handleVersionMouseEnter}
        onMouseLeave={handleVersionMouseLeave}
        sx={{
          userSelect: 'none !important',
          backgroundColor: (isVersionHovered && !isSubmenuHovered)
            ? 'rgba(0, 0, 0, 0.04) !important'
            : 'transparent',
          '&:hover': {
            backgroundColor: 'rgba(0, 0, 0, 0.04) !important',
          }
        }}
        icon={<Box sx={{ width: '16px', height: '16px' }} />}
        text={<Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
          <span>Version</span>
          {/* Styling keeps the caret visually aligned and non-interactive. */}
          <CaretRight size={16} className="process-group-menu__submenu-icon" style={{ cursor: 'inherit', marginLeft: 'auto', marginTop: '3px' }} />
        </Box>}
      />

      <Menu
        anchorEl={versionAnchorEl}
        open={versionMenuOpen}
        onClose={() => {}}
        keepMounted
        className="process-group-menu process-group-submenu"
        slotProps={{
          list: {
            className: 'process-group-menu__list',
            onMouseEnter: handleSubmenuMouseEnter,
            onMouseLeave: handleSubmenuMouseLeave,
          },
          paper: {
            className: 'process-group-menu__paper',
            onMouseEnter: handleSubmenuMouseEnter,
            onMouseLeave: handleSubmenuMouseLeave,
            style: {
              marginLeft: '-2px',
              opacity: 1,
              transform: 'none',
              transition: 'none',
              animation: 'none',
              visibility: versionMenuOpen ? 'visible' : 'hidden',
              pointerEvents: versionMenuOpen ? 'auto' : 'none',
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
          className="process-group-menu__item"
          onClick={(e) => { handleMenuItemClick('start-version-control', e); }}
          icon={<SettingsServices size={16} />}
          text="Start Version Control"
        />
      </Menu>

      <Divider className="process-group-menu__divider" />

      <ActionButton
        disableRipple
        // Enter Group is currently disabled in UX
        disabled={true}
        className="process-group-menu__item"
        onClick={(e) => handleMenuItemClick('enter-group', e)}
        onMouseEnter={handleRegularMenuItemHover}
        icon={<PortInput size={16} />}
        text="Enter Group"
      />

      <Divider className="process-group-menu__divider" />

      <ActionButton
        disableRipple
        className="process-group-menu__item"
        onClick={(e) => handleMenuItemClick('start', e)}
        onMouseEnter={handleRegularMenuItemHover}
        icon={<Play size={16} />}
        text="Start"
        disabled={forceDisabled}
      />

      <ActionButton
        disableRipple
        className="process-group-menu__item"
        onClick={(e) => handleMenuItemClick('stop', e)}
        onMouseEnter={handleRegularMenuItemHover}
        icon={<Stop size={16} />}
        text="Stop"
        disabled={forceDisabled}
      />

      <Divider className="process-group-menu__divider" />

      <ActionButton
        disableRipple
        className="process-group-menu__item"
        onClick={(e) => handleMenuItemClick('enable', e)}
        disabled={!boxDisabled} // when undefined: leave enabled for backwards-compat tests
        onMouseEnter={handleRegularMenuItemHover}
        icon={<Flash size={16} />}
        text="Enable"
      />

      <Divider className="process-group-menu__divider" />

      <ActionButton
        disableRipple
        className="process-group-menu__item"
        onClick={(e) => handleMenuItemClick('disable', e)}
        disabled={boxDisabled} // when undefined: leave enabled for backwards-compat tests
        onMouseEnter={handleRegularMenuItemHover}
        icon={<FlashOff size={16} />}
        text="Disable"
      />

      <ActionButton
        disableRipple
        disabled={true}
        className="process-group-menu__item"
        onClick={(e) => handleMenuItemClick('enable-all-controller-services', e)}
        onMouseEnter={handleRegularMenuItemHover}
        icon={<Flash size={16} />}
        text="Enable All Controller Services"
      />

      <ActionButton
        disableRipple
        disabled={true}
        className="process-group-menu__item"
        onClick={(e) => handleMenuItemClick('disable-all-controller-services', e)}
        onMouseEnter={handleRegularMenuItemHover}
        icon={<FlashOff size={16} />}
        text="Disable All Controller Services"
      />

      <ActionButton
        disableRipple
        disabled={true}
        className="process-group-menu__item"
        onClick={(e) => handleMenuItemClick('view-status-history', e)}
        onMouseEnter={handleRegularMenuItemHover}
        icon={<ChartLine size={16} />}
        text="View Status History"
      />

      <ActionButton
        disableRipple
        disabled={true}
        className="process-group-menu__item"
        onClick={(e) => handleMenuItemClick('center-in-view', e)}
        onMouseEnter={handleRegularMenuItemHover}
        icon={<CenterToFit size={16} />}
        text="Center In View"
      />

      <ActionButton
        disableRipple
        disabled={true}
        className="process-group-menu__item process-group-menu__item--highlighted"
        onClick={(e) => handleMenuItemClick('group', e)}
        onMouseEnter={handleRegularMenuItemHover}
        icon={<GroupObjects size={16} />}
        text="Group"
      />

      <Divider className="process-group-menu__divider" />

      <ActionButton
        disableRipple
        disabled={true}
        className="process-group-menu__item process-group-menu__item--with-submenu"
        onMouseEnter={(e) => handleDownloadMouseEnter(e)}
        onMouseLeave={(e) => handleDownloadMouseLeave(e)}
        sx={{
          userSelect: 'none !important',
          backgroundColor: (isDownloadHovered && !isDownloadSubmenuHovered)
            ? 'rgba(0, 0, 0, 0.04) !important'
            : 'transparent',
          '&:hover': {
            backgroundColor: 'rgba(0, 0, 0, 0.04) !important',
          }
        }}
        icon={<SettingsServices size={16} />}
        text={<Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
          <span>Download Flow Definition</span>
          {/* Kept non-interactive and styled for consistent spacing. */}
          <CaretRight size={16} className="process-group-menu__submenu-icon" style={{ cursor: 'inherit', marginLeft: 'auto', marginTop: '3px' }} />
        </Box>}
      />

      <Menu
        anchorEl={downloadAnchorEl}
        open={downloadMenuOpen}
        onClose={() => {}}
        keepMounted
        className="process-group-menu process-group-submenu"
        slotProps={{
          list: {
            className: 'process-group-menu__list',
            onMouseEnter: () => handleDownloadSubmenuMouseEnter(),
            onMouseLeave: () => handleDownloadSubmenuMouseLeave(),
          },
          paper: {
            className: 'process-group-menu__paper',
            onMouseEnter: () => handleDownloadSubmenuMouseEnter(),
            onMouseLeave: () => handleDownloadSubmenuMouseLeave(),
            style: {
              marginLeft: '-2px',
              opacity: 1,
              transform: 'none',
              transition: 'none',
              animation: 'none',
              visibility: downloadMenuOpen ? 'visible' : 'hidden',
              pointerEvents: downloadMenuOpen ? 'auto' : 'none',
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
          className="process-group-menu__item"
          onClick={(e) => { handleMenuItemClick('download-without-external-services', e); }}
          text="Without External Services"
        />

        <ActionButton
          className="process-group-menu__item"
          onClick={(e) => { handleMenuItemClick('download-with-external-services', e); }}
          text="With External Services"
        />
      </Menu>

      <Divider className="process-group-menu__divider" />

      <ActionButton
        disableRipple
        className="process-group-menu__item"
        onClick={(e) => handleMenuItemClick('copy', e)}
        onMouseEnter={handleRegularMenuItemHover}
        icon={<Copy size={16} />}
        text="Copy"
        disabled={forceDisabled}
      />

      <ActionButton
        disableRipple
        disabled={true}
        className="process-group-menu__item"
        onClick={(e) => handleMenuItemClick('empty-all-queues', e)}
        onMouseEnter={handleRegularMenuItemHover}
        icon={<SubtractAlt size={16} />}
        text="Empty All Queues"
      />

      <Divider className="process-group-menu__divider" />

      <ActionButton
        disableRipple
        className="process-group-menu__item"
        onClick={(e) => handleMenuItemClick('delete', e)}
        onMouseEnter={handleRegularMenuItemHover}
        icon={<TrashCan size={16} />}
        text="Delete"
      />
    </>
  );
};

