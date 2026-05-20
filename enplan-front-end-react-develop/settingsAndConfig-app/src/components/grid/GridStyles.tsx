import React from 'react';

const GridStyles: React.FC = () => (
  <style>{`
    .ag-header-cell-custom .ag-header-cell-text {
      font-size: 12.804px !important;
      font-weight: 600 !important;
      color: #818586 !important;
      font-family: 'Inter Tight', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif !important;
    }
    .ag-header-cell-custom-center .ag-header-cell-text {
      font-size: 12.804px !important;
      font-weight: 600 !important;
      color: #818586 !important;
      font-family: 'Inter Tight', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif !important;
    }
    .ag-header-cell.ag-header-cell-sortable .ag-header-label {
      display: flex;
      align-items: center;
      gap: 4px;
    }
    .ag-header-cell .ag-header-label {
      display: flex;
      align-items: center;
      width: 100%;
    }
    .ag-header-cell .ag-header-cell-text {
      flex: 1 1 150px;
      min-width: 120px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .ag-header-cell .ag-header-label .ag-sort-indicator-container,
    .ag-header-cell .ag-header-label .ag-sort-indicator-icon,
    .ag-header-cell .ag-header-label .ag-sort-ascending-icon,
    .ag-header-cell .ag-header-label .ag-sort-descending-icon,
    .ag-header-cell .ag-header-label .ag-sort-none-icon {
      margin-left: auto;
      display: inline-flex;
      align-items: center;
    }

    /* Hide the header filter icon if present */
    .ag-header-cell .ag-header-icon.ag-header-icon-filter {
      display: none !important;
    }

    /* Remove hover effects from AG Grid rows - Comprehensive approach */
    .ag-theme-alpine .ag-row-hover {
      background-color: transparent !important;
    }
    
    .ag-theme-alpine .ag-row:hover {
      background-color: transparent !important;
    }
    
    .ag-theme-alpine .ag-row-selected:hover {
      background-color: transparent !important;
    }
    
    .ag-theme-alpine .ag-row.ag-row-hover {
      background-color: transparent !important;
    }
    
    /* Remove hover effects from AG Grid cells */
    .ag-theme-alpine .ag-cell:hover {
      background-color: transparent !important;
    }
    
    .ag-theme-alpine .ag-cell-selected:hover {
      background-color: transparent !important;
    }
    
    .ag-theme-alpine .ag-row:hover .ag-cell {
      background-color: transparent !important;
    }
    
    .ag-theme-alpine .ag-row-hover .ag-cell {
      background-color: transparent !important;
    }
    
    /* Override AG Grid CSS custom properties */
    .ag-theme-alpine {
      --ag-odd-row-background-color: transparent !important;
      --ag-row-hover-color: transparent !important;
      --ag-selected-row-background-color: transparent !important;
      --ag-range-selection-background-color: transparent !important;
    }
    
    /* Fallback selectors without theme specificity */
    .ag-row-hover {
      background-color: transparent !important;
    }
    
    .ag-row:hover {
      background-color: transparent !important;
    }
    
    .ag-row-selected:hover {
      background-color: transparent !important;
    }
    
    .ag-cell:hover {
      background-color: transparent !important;
    }
    
    .ag-cell-selected:hover {
      background-color: transparent !important;
    }

    /* Ensure AG Grid center container rows and cells keep consistent background */
    .ag-theme-alpine .ag-center-cols-container .ag-row,
    .ag-theme-alpine .ag-center-cols-container .ag-row .ag-cell {
      background-color: transparent !important;
    }

    /* Explicitly reset odd/even row backgrounds to avoid one-off grey rows */
    .ag-theme-alpine .ag-center-cols-container .ag-row:nth-child(odd) .ag-cell,
    .ag-theme-alpine .ag-center-cols-container .ag-row:nth-child(even) .ag-cell {
      background-color: transparent !important;
    }

    /* Prevent hover from changing the row/cell background to a different color */
    .ag-theme-alpine .ag-row:hover,
    .ag-theme-alpine .ag-row:hover .ag-cell,
    .ag-theme-alpine .ag-row-hover,
    .ag-theme-alpine .ag-row-hover .ag-cell {
      background-color: transparent !important;
    }
    
    /* Fix cell alignment - ensure all cells are vertically centered */
    .ag-theme-alpine .ag-cell {
      display: flex !important;
      align-items: center !important;
      padding-top: 0 !important;
      padding-bottom: 0 !important;
      vertical-align: middle !important;
    }
    
    .ag-theme-alpine .ag-cell-wrapper {
      display: flex !important;
      align-items: center !important;
      height: 100% !important;
      width: 100% !important;
    }
    
    .ag-theme-alpine .ag-cell-value {
      display: flex !important;
      align-items: center !important;
      height: 100% !important;
      width: 100% !important;
      /* Prevent cells (like Description) from collapsing when grid updates (search/highlight) */
      flex: 1 1 200px !important;
      min-width: 160px !important;
    }
    
    /* Ensure consistent vertical alignment for all cell content
       Use inline-flex so text/highlight spans remain inline and do not
       change line-height or push content vertically when markup changes */
    .ag-theme-alpine .ag-cell span {
      display: inline-flex !important;
      align-items: center !important;
      height: auto !important;
      line-height: inherit !important;
      white-space: nowrap !important;
    }

    /* Highlighting inserted by search should not change layout.
       Common highlight elements (mark, .highlight, .search-highlight)
       must be inline, with no extra padding/margin and inherit font metrics. */
    .ag-theme-alpine .ag-cell mark,
    .ag-theme-alpine .ag-cell .highlight,
    .ag-theme-alpine .ag-cell .search-highlight,
    .ag-theme-alpine .ag-cell .ag-search-highlight,
    .ag-theme-alpine .ag-cell .ag-highlight {
      display: inline !important;
      padding: 0 !important;
      margin: 0 !important;
      line-height: inherit !important;
      vertical-align: baseline !important;
      background: rgba(255, 235, 59, 0.35) !important; /* gentle highlight */
      font-weight: inherit !important;
      white-space: nowrap !important;
    }
    
    /* Fix for cells with custom classes */
    .ag-theme-alpine .ag-cell-custom {
      display: flex !important;
      align-items: center !important;
      padding-top: 0 !important;
      padding-bottom: 0 !important;
    }
    
    /* Specific fix for Action column centering */
    .ag-theme-alpine .action-cell-no-border {
      display: flex !important;
      align-items: center !important;
      justify-content: center !important;
      padding: 0 !important;
      text-align: center !important;
    }
    
    .ag-theme-alpine .action-cell-no-border .ag-cell-wrapper {
      display: flex !important;
      align-items: center !important;
      justify-content: center !important;
      width: 100% !important;
      height: 100% !important;
    }
    /* Hover background for action column icon buttons to match Entity/User list */
    .ag-theme-alpine .action-cell-no-border .MuiIconButton-root:hover:not(.Mui-disabled),
    .ag-theme-alpine .action-cell-no-border .MuiIconButton-root:focus:not(.Mui-disabled) {
      background-color: rgba(0, 0, 0, 0.04) !important;
    }

    
    /* Hide "No rows to show" message */
    .ag-overlay-no-rows-wrapper {
      display: none !important;
    }
    
    .ag-overlay-no-rows-center {
      display: none !important;
    }
    
    .ag-overlay-loading-wrapper {
      display: none !important;
    }
    
    .ag-overlay-loading-center {
      display: none !important;
    }
  `}</style>
);

export default GridStyles;

