import React from 'react';

const GridStyles: React.FC = () => (
  <style>{`
    /* Header-specific overrides removed to avoid forcing header alignment
       and icon visibility — rely on theme and per-page styles instead. */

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
    
    /* Override AG Grid CSS custom properties (keep row hover and selection transparent)
       Header height override removed to let pages control header sizing where needed. */
    .ag-theme-alpine {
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
    }
    
    /* Ensure consistent vertical alignment for all cell content */
    .ag-theme-alpine .ag-cell span {
      display: flex !important;
      align-items: center !important;
      height: 100% !important;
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
    /*
     * Allow the Tags column to wrap and be measured by AG Grid's autoHeight.
     * This overrides the app/global rules that force cell inner wrappers to
     * be single-line and clipped. Scope is intentionally narrow to this
     * column only (col-id="tags") and uses !important to counter broader
     * rules coming from shared styles.
     */
    .ag-theme-alpine .ag-cell[col-id="tags"] .ag-react-container,
    .ag-theme-alpine .ag-cell[col-id="tags"] .ag-cell-value,
    .ag-theme-alpine .ag-cell[col-id="tags"] > div,
    .ag-theme-alpine .ag-cell[col-id="tags"] .ag-cell-wrapper {
      display: block !important;
      white-space: normal !important;
      word-wrap: break-word !important;
      word-break: break-word !important;
      overflow: visible !important;
      height: auto !important;
      min-height: 0 !important;
    }

    /* Non-themed fallback selectors */
    .ag-cell[col-id="tags"] .ag-react-container,
    .ag-cell[col-id="tags"] .ag-cell-value,
    .ag-cell[col-id="tags"] > div,
    .ag-cell[col-id="tags"] .ag-cell-wrapper {
      display: block !important;
      white-space: normal !important;
      word-wrap: break-word !important;
      word-break: break-word !important;
      overflow: visible !important;
      height: auto !important;
      min-height: 0 !important;
    }
  `}</style>
);

export default GridStyles;
