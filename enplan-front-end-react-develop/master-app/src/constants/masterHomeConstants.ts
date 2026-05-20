/**
 * Master Home styles configuration
 */
export const masterHomeStyles = {
  // Container styles - base styles that work in context (parent has defined height)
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
    overflowX: 'auto',
    overflowY: 'hidden',
  },
  navigationLeft: {
    display: 'flex',
    alignItems: 'center',
  },
  tabContainer: {
    display: 'flex',
    alignItems: 'center',
    whiteSpace: 'nowrap',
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
};

/**
 * Tab configuration for Master Home
 */
export const masterHomeTabs = [
  { label: 'Home', index: 0, marginLeft: '-18px' },
  { label: 'Add New Master', index: 1, marginLeft: '20px' }
];
