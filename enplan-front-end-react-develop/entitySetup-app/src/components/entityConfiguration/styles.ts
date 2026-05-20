// Entity Configuration Component Styles
// This file contains all the styles used in entity configuration components

export const entityConfigurationStyles = {
  // Main container styles
  mainContainer: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    backgroundColor: '#f5f5f5',
    transition: 'background-color 0.2s ease',
    overflow: 'hidden',
  },

  // Navigation bar styles
  navigationBar: {
    backgroundColor: '#fff',
    borderBottom: '1px solid rgba(242, 242, 240, 1)',
    height: '42px',
    px: 4,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  navigationLeft: {
    display: 'flex',
    alignItems: 'center',
  },

  navigationRight: {
    display: 'flex',
    alignItems: 'center',
  },

  // Tab styles
  tabContainer: {
    display: 'flex',
    alignItems: 'center',
  },

  // Base tab styles (shared by all tabs)
  baseTab: {
    position: 'relative',
    cursor: 'default',
    fontFamily: 'Inter Tight, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    fontWeight: 400,
    fontStyle: 'normal',
    fontSize: '12px',
    letterSpacing: 'normal',
    textAlign: 'center',
    lineHeight: 'normal',
    textTransform: 'none',
    textDecoration: 'none',
    padding: '8px 0',
    transition: 'color 0.2s ease',
    '&::after': {
      content: '""',
      position: 'absolute',
      bottom: '0',
      left: 0,
      width: '100%',
      height: '2px',
      transition: 'background-color 0.2s ease',
    },
  },

  // Regular tab styles (extends baseTab)
  tab: {
    marginLeft: '20px',
  },

  // Tab 1 specific styles (extends baseTab)
  tab1: {
    marginLeft: '-7px',
  },

  // Active tab styles
  activeTab: {
    color: 'rgba(0, 111, 230, 1)',
    '&::after': {
      backgroundColor: 'rgba(0, 111, 230, 1)',
    },
  },

  // Inactive tab styles
  inactiveTab: {
    color: '#333333',
    '&::after': {
      backgroundColor: 'transparent',
    },
  },

  // Progress indicator styles
  progressContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: 1,
    marginRight: '20px',
  },

  progressLabel: {
    fontSize: '12px',
    color: '#9e9e9e',
  },

  progressBar: {
    width: 290,
    height: 6,
    backgroundColor: '#e0e0e0',
    borderRadius: 3,
    overflow: 'hidden',
    position: 'relative',
  },

  progressFill: {
    height: '100%',
    backgroundColor: 'rgba(0, 111, 230, 1)',
    borderRadius: 3,
    transition: 'width 0.3s ease',
  },

  progressPercentage: {
    fontSize: '12px',
    color: '#9e9e9e',
    minWidth: '20px',
  },

  // Close button styles
  closeButton: {
    marginRight: '-10px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    // let CloseIcon control width/height (default 25x25)
    width: 'auto',
    height: 'auto',
    borderRadius: '8px',
    color: '#6c757d',
    backgroundColor: 'transparent',
    transition: 'all 0.2s ease',
  },

  // Tab content styles
  tabContent: {
    flex: 1,
    overflow: 'auto',
  },

  tabPanel: {
    padding: '12px',
  },

  // Loading styles
  loadingContainer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    backgroundColor: '#f5f5f5',
  },

  // Countries and Currencies specific styles
  countriesCurrenciesContainer: {
    padding: '12px 12px 12px 12px',
  },

  infoMessage: {
    fontSize: '12px',
    color: '#5F6368',
    fontWeight: 400,
    marginBottom: '12px',
    marginTop: '-38px',
    marginLeft: '-5px',
  },

    gridLayout: {
      display: "grid",
      /* Fluid four columns that scale to fit the available width. The total
         horizontal gaps between columns are 3 * 24px = 72px, so subtract that
         from 100% and divide by 4. This keeps the four-panel layout but lets
         columns shrink when the sidebar is open. */
      gridTemplateColumns: "repeat(4, minmax(0, calc((100% - 72px) / 4)))",
      gap: '24px',
      justifyContent: "center",
      padding: '0',
    },

  // Loading states
  dataLoadingContainer: {
    position: 'relative',
    width: '100%',
    height: '450px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // List component styles
  listPaper: {
    pb: 2,
  },

  listDivider: {
    borderBottom: '1px solid #e0e0e0',
    mx: -2,
  },

  listContent: {
    px: 2,
  },

  // Grid component styles
  gridPaper: {
    px: 1,
    pb: 3,
  },

  // Grid header (uses baseHeader)
  gridHeader: {
    fontWeight: 600,
    color: "#3C4043",
    fontSize: "14.58px",
    mb: 2,
    pb: 1,
    borderBottom: "1px solid #e0e0e0",
  },

  // Responsive styles
  responsive: {
    '@media (max-width: 1200px)': {
      gridLayout: {
        gridTemplateColumns: "240px 281px",
        gap: 2,
      },
    },
    '@media (max-width: 768px)': {
      gridLayout: {
        gridTemplateColumns: "1fr",
        gap: 2,
      },
      navigationBar: {
        flexDirection: 'column',
        gap: 2,
        padding: '12px',
      },
      progressContainer: {
        marginRight: 0,
        marginTop: '8px',
      },
    },
  },
};

// Common styles that are shared across components
export const commonStyles = {
  // Base paper style (shared by list and grid papers)
  basePaper: {
    borderRadius: 2,
    border: '1px solid rgb(241 241 239)',
    pt: 1,
    boxShadow: 'none',
    backgroundColor: "#fff",
    overflow: "hidden",
  },

  // Base header style (shared by all headers)
  baseHeader: {
    fontWeight: 500,
    color: "#4A4E52",
    fontSize: "12px",
    mb: 2,
    pb: 1,
    borderBottom: "1px solid #e0e0e0",
  },

  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    mb: 2,
    pb: 1,
    borderBottom: "1px solid #e0e0e0"
  },
  headerTitle: {
    fontWeight: 500,
    color: "#4A4E52",
    fontSize: "12px",
    paddingLeft: "10px"
  },
  headerCount: {
    color: "#666",
    fontSize: "14px",
    fontWeight: 500,
    paddingRight: "10px"
  },
  // Base search field hints (keep minimal — visual rules live in SearchField)
  baseSearchField: {
    // Provide small spacing hints; main visual styles are defined by `SearchField`
    mb: 2,
  },

  // searchField and currencySearchField removed — use `SearchField` exports instead
  listContainer: {
    paddingLeft: "12px",
    paddingRight: "12px",
    height: 344,
    width: '100%',
    maxWidth: 320,
    overflowY: "auto",
    overflowX: "hidden",
  },
  listItem: {
    display: "flex",
    alignItems: "center",
    px: 2,
    py: 1.5,
    height: 32,
    width: 216,
    backgroundColor: "#fff",
    paddingLeft: "10px",
  },
  listItemText: {
    fontSize: "12px",
    fontWeight: 400,
    color: "#5F6368",
    ml: 1,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
    maxWidth: "180px"
  },
  // Base AG Grid styles (shared by all grids)
  baseGridContainer: {
    '--ag-row-hover-color': 'transparent !important',
    '--ag-selected-row-background-color': 'transparent !important',
    '& .ag-body-horizontal-scroll': {
      display: 'none !important',
    },
    '& .ag-body-horizontal-scroll-viewport': {
      display: 'none !important',
    },
    '& .ag-body-horizontal-scroll-container': {
      display: 'none !important',
    },
    '& .ag-theme-alpine .ag-row:hover, & .ag-theme-alpine .ag-row-hover, & .ag-theme-alpine .ag-row.ag-row-hover': {
      backgroundColor: 'transparent !important',
    },
    '& .ag-theme-alpine .ag-row:hover .ag-cell, & .ag-theme-alpine .ag-row-hover .ag-cell': {
      backgroundColor: 'transparent !important',
    },
    '& .ag-row:hover, & .ag-row-hover, & .ag-row.ag-row-hover': {
      backgroundColor: 'transparent !important',
    },
    '& .ag-row:hover .ag-cell, & .ag-row-hover .ag-cell': {
      backgroundColor: 'transparent !important',
    },
  },

  gridContainer: {
    height: 390,},
};
