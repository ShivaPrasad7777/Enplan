import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ArrowUp, ArrowDown, ArrowsVertical } from '@carbon/icons-react';

/**
 * Grid icons configuration for AG Grid - blue sort icons matching User Management
 */
export const createGridIcons = () => ({
  sortAscending: renderToStaticMarkup(React.createElement(ArrowUp, { style: { width: 12, height: 11, color: '#0051AB' } })),
  sortDescending: renderToStaticMarkup(React.createElement(ArrowDown, { style: { width: 12, height: 11, color: '#0051AB' } })),
  sortUnSort: renderToStaticMarkup(React.createElement(ArrowsVertical, { style: { width: 12, height: 12, color: '#0051AB' } })),
});

/**
 * Settings & Configuration styles configuration
 */
export const settingsAndConfigStyles = {
  // Container styles - base styles that work in admin context (parent has defined height)
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: 0,
    height: '100%',
    minHeight: 0,
    flex: 1,
    p: 0,
    width: '100%',
    position: 'relative',
    overflow: 'hidden',
  },
  // Content box styles
  contentBox: {
    display: 'flex',
    flexDirection: 'column',
    gap: 0,
    flex: 1,
    minHeight: 0,
    width: '100%',
    px: 0,
    position: 'relative',
    height: '100%',
  },
  navigationBar: {
    backgroundColor: '#fff',
    borderBottom: '1px solid rgba(242, 242, 240, 1)',
    height: '34px',
    px: 4,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  navigationLeft: {
    display: 'flex',
    alignItems: 'center',
  },
  tabContainer: {
    display: 'flex',
    alignItems: 'center',
  },
  // Tab content styles
  tabContent: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    minHeight: 0,
  },
  tabPanel: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    overflow: 'visible',
  },
  // Grid styles (matching other microfrontends)
  gridContainer: {
    width: '100%',
    flex: 1,
    mt: 0,
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
    minHeight: 0
  },
  gridWrapper: {
    width: '100%',
    boxSizing: 'border-box' as const,
    overflow: 'hidden',
    flex: '1 1 auto',
    minHeight: 0
  },
};

/**
 * Tab configuration
 */
export const settingsTabs = [
  { label: 'Authentication', index: 0, marginLeft: '-18px' },
  { label: 'Notification', index: 1, marginLeft: '20px' },
  { label: 'Settings & Configuration', index: 2, marginLeft: '20px' }
];

/**
 * Action cell styles for grid columns
 */
export const ACTION_CELL_STYLE: React.CSSProperties = {
  position: 'relative',
  width: '200px',
  height: '30px'
};

export const ACTION_CELL_BODY_STYLE: React.CSSProperties = {
  position: 'absolute',
  top: 0,
  left: 0,
  width: '220px',
  height: '30px',
  backgroundColor: 'rgba(255,255,255,0)',
  borderStyle: 'solid',
  borderColor: 'rgba(247,247,246,1)',
  borderWidth: '0 1px 1px 0',
  borderRadius: 0,
  background: 'inherit',
  boxSizing: 'border-box'
};

/**
 * Configure button styles - positioned immediately after cell's 12px left padding
 */
export const CONFIGURE_BUTTON_SX = {
  position: 'absolute',
  left: '0px',
  top: '50%',
  transform: 'translateY(-50%)',
  height: '22px',
  textTransform: 'none',
  fontSize: '12px',
  fontWeight: 400,
  fontFamily: "'InterTight-Regular', 'Inter Tight', sans-serif",
  color: '#5F6368',
  minWidth: 0,
  paddingLeft: '0px',
  paddingRight: '8px',
  paddingTop: 0,
  paddingBottom: 0,
  backgroundColor: 'rgba(255,255,255,0)',
  '&:hover': {
    backgroundColor: 'rgba(0,0,0,0.04)'
  },
  border: 'none',
  borderRadius: '4px',
  justifyContent: 'flex-start',
  display: 'flex',
  alignItems: 'center',
} as const;
