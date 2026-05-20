import React, { useEffect, useRef } from 'react';
import { AgGridReact } from 'ag-grid-react';
import { ModuleRegistry, AllCommunityModule } from 'ag-grid-community';
// Register all community modules once so AG Grid features are available (prevents error #272)
ModuleRegistry.registerModules([AllCommunityModule]);
import 'ag-grid-community/styles/ag-grid.css';
import 'ag-grid-community/styles/ag-theme-alpine.css';
import { GridTooltipBoundaryProvider } from './GridTooltipBoundaryContext';
// 

type AgGridShellProps = {
  rowData: any[];
  columnDefs: any[];
  defaultColDef: any;
  components?: any;
  frameworkComponents?: any;
  gridOptions?: any;
  onSortChanged?: (e: any) => void;
  rowHeight?: number;
  headerHeight?: number;
  domLayout?: 'normal' | 'autoHeight' | 'print';
  getRowHeight?: (params: any) => number;
  getRowStyle?: any;
  gridRef?: React.Ref<any>;
  isDraggable?: boolean;
  rowClass?: string | string[];
};

const AgGridShell: React.FC<AgGridShellProps> = ({
  rowData,
  columnDefs,
  defaultColDef,
  components,
  frameworkComponents,
  gridOptions,
  onSortChanged,
  rowHeight = 30,
  headerHeight = 34,
  domLayout = 'normal',
  getRowHeight,
  getRowStyle,
  gridRef,
  isDraggable = true,
  rowClass,
}) => {
  // Create a ref for the grid container to provide boundary context for tooltips
  const gridContainerRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    const STYLE_ID = 'enplan-ag-grid-overrides';
    if (!document.getElementById(STYLE_ID)) {
      const style = document.createElement('style');
      style.id = STYLE_ID;
      style.innerHTML = `
        /* Enforce visible vertical separators and consistent spacing for AG Grid */
        /* Header separators: darker to match horizontal header bar */
        .enplan-ag-grid.ag-theme-alpine .ag-header-cell {
          border-right: 1px solid rgba(120,120,118,1) !important; /* darker */
        }
        /* Body separators: lighter to match horizontal body row separators */
        .enplan-ag-grid.ag-theme-alpine .ag-body-viewport .ag-row .ag-cell {
          border-right: 1px solid rgba(247,247,246,1) !important; /* lighter */
        }
        /* Remove pseudo-element separators that can produce a second darker bar */
        .enplan-ag-grid.ag-theme-alpine .ag-header-cell::after,
        .enplan-ag-grid.ag-theme-alpine .ag-cell::after {
            display: none !important;
          }
          .enplan-ag-grid.ag-theme-alpine {
            /* Use a tighter default horizontal padding so header text isn't too wide */
            --ag-cell-horizontal-padding: 6px !important;
            /* Newer AG Grid versions may use a dedicated header padding variable */
            --ag-header-cell-horizontal-padding: 6px !important;
          --ag-header-height: 34px !important;
          --ag-row-height: 30px !important;
        }
          /* Remove the previous global 12px padding so we can control spacing precisely */
          .enplan-ag-grid.ag-theme-alpine .ag-cell {
            padding-left: 0 !important;
            padding-right: 0 !important;
            box-sizing: border-box !important;
            overflow: visible !important;
          }
          /* Do not set per-column padding here; the global .ag-cell rule below controls spacing */
          /* Action column: reduce padding so icons sit next to separators and add vertical bars between action items */
          .enplan-ag-grid.ag-theme-alpine .ag-cell[col-id="action"],
          .enplan-ag-grid.ag-theme-alpine .ag-cell.action-cell-no-border {
            padding-left: 12px !important;
            padding-right: 4px !important;
            display: flex !important;
            align-items: center !important;
            gap: 8px !important;
            justify-content: flex-start !important;
            overflow: visible !important;
          }
          /* Put vertical separators between action icons/buttons inside the action cell */
          .enplan-ag-grid.ag-theme-alpine .ag-cell[col-id="action"] > * > *:not(:last-child),
          .enplan-ag-grid.ag-theme-alpine .ag-cell.action-cell-no-border > *:not(:last-child) {
            border-right: 1px solid rgba(247,247,246,1) !important;
            padding-right: 8px !important;
            margin-right: 8px !important;
          }
          /* Teams & Groups: increase action cell padding only for the team members view */
          .team-members-grid .enplan-ag-grid.ag-theme-alpine .ag-cell[col-id="action"],
          .team-members-grid .enplan-ag-grid.ag-theme-alpine .ag-cell.action-cell-no-border {
            padding-left: 12px !important;
            padding-right: 12px !important;
          }
          /* Controller Services: increase actions column padding for this view only */
          .controller-services__grid-wrapper .enplan-ag-grid.ag-theme-alpine .ag-cell[col-id="actions"],
          .controller-services__grid-wrapper .enplan-ag-grid.ag-theme-alpine .ag-cell.action-cell-no-border {
            padding-left: 12px !important;
            padding-right: 12px !important;
          }
          /* Ensure toggles / switches render fully and are not clipped */
          .enplan-ag-grid.ag-theme-alpine .ag-cell[col-id="action"] .MuiSwitch-root,
          .enplan-ag-grid.ag-theme-alpine .ag-cell[col-id="action"] .toggle-wrapper {
            min-width: 44px !important;
            display: inline-flex !important;
            align-items: center !important;
            justify-content: center !important;
            overflow: visible !important;
          }
          /* Header background + padding: keep left padding (reverted) and tighten right padding */
          .enplan-ag-grid.ag-theme-alpine .ag-header-cell {
            padding-left: 12px !important; /* revert left padding */
            padding-right: 6px !important; /* reduce right padding */
            background-color: rgba(240, 239, 239, 1) !important;
          }
          .enplan-ag-grid.ag-theme-alpine .ag-header-cell .ag-header-cell-label {
            display: flex !important;
            align-items: center !important;
            justify-content: space-between !important;
            width: 100% !important;
            padding-right: 0px !important;
          }
          .enplan-ag-grid.ag-theme-alpine .ag-header-cell .ag-header-icon {
            margin-left: 0px !important;
            padding: 0 4px !important;
          }
          /* Ensure icons are vertically centered and not stacked */
          .enplan-ag-grid.ag-theme-alpine .ag-header-cell .ag-header-icon > * {
            display: inline-block !important;
            vertical-align: middle !important;
          }
          /* Header text color override for entire application */
          .enplan-ag-grid.ag-theme-alpine .ag-header-cell .ag-header-cell-text,
          .enplan-ag-grid.ag-theme-alpine .ag-header-cell .ag-header-cell-label {
            color: #4A4E52 !important;
          }
          /* Move header sort icons to the right edge while keeping 6px cell padding-right */
          .enplan-ag-grid.ag-theme-alpine .ag-header-cell-label {
            position: relative !important;
            padding-right: 0 !important;
            display: block !important;
            overflow: visible !important;
          }
          .enplan-ag-grid.ag-theme-alpine .ag-header-cell-label .ag-header-icon {
            position: absolute !important;
            right: 6px !important; /* keep 6px gap from edge */
            top: 50% !important;
            transform: translateY(-50%) !important;
            margin: 0 !important;
          }
          /* Keep header text from overlapping the icons by adding right padding to the text area */
          .enplan-ag-grid.ag-theme-alpine .ag-header-cell-label .ag-header-cell-text,
          .enplan-ag-grid.ag-theme-alpine .ag-header-cell-label .ag-header-cell-sortable {
            padding-right: 0px !important;
          }

        /* Ensure cell inner wrapper has padding similar to header label */
        .enplan-ag-grid.ag-theme-alpine .ag-cell {
          padding-left: 12px !important;
          padding-right: 12px !important;
          box-sizing: border-box !important;
        }
        /* Ensure React-rendered cell content and inner wrappers can shrink and clip text
           so CSS text-overflow: ellipsis works reliably across browsers. */
        .enplan-ag-grid.ag-theme-alpine .ag-cell .ag-react-container,
        .enplan-ag-grid.ag-theme-alpine .ag-cell .ag-cell-value,
        .enplan-ag-grid.ag-theme-alpine .ag-cell > div {
          min-width: 0 !important;
          overflow: hidden !important;
        }
        .enplan-ag-grid.ag-theme-alpine .ag-cell .ag-cell-value {
          white-space: nowrap !important;
          text-overflow: ellipsis !important;
        }
        /* Remove header label paddings so cell padding controls spacing */
        .enplan-ag-grid.ag-theme-alpine .ag-header-cell .ag-header-cell-label {
          padding-left: 0 !important;
          padding-right: 0 !important;
        }
        /* Simple circular spinner used for AG Grid loading overlay */
        .enplan-loading-spinner {
          width: 36px !important;
          height: 36px !important;
          border-radius: 50% !important;
          border: 4px solid rgba(0,0,0,0.12) !important;
          border-top-color: rgba(0,111,230,1) !important;
          animation: enplan-spin 1s linear infinite !important;
        }
        @keyframes enplan-spin {
          to { transform: rotate(360deg); }
        }
      `;
      document.head.appendChild(style);
    }
  }, []);

  // Provide a default loading overlay template so users see a circular loader
  // while AG Grid data is being fetched. Consumers can override by providing
  // `gridOptions.overlayLoadingTemplate` in props if they want a different UI.
  const effectiveGridOptions = {
    overlayLoadingTemplate:
      gridOptions?.overlayLoadingTemplate ??
      '<div style="display:flex;align-items:center;justify-content:center;height:100%;width:100%" role="status" aria-live="polite"><div class="enplan-loading-spinner" aria-hidden="true"></div></div>',
    ...gridOptions
  };

  return (
    <GridTooltipBoundaryProvider gridContainerRef={gridContainerRef}>
      <div ref={gridContainerRef} style={{ width: '100%', height: '100%' }}>
        <AgGridReact
          /* External ref to control grid API from parent components */
          ref={gridRef as any}
          /* Data displayed in rows */
          rowData={rowData}
          /* Column definitions (headers, renderers, editors, etc.) */
          columnDefs={columnDefs}
          /*
            Base column properties. We spread `defaultColDef` then force
            `suppressMovable` when dragging is disabled to prevent column reordering.
          */
          defaultColDef={{
            ...defaultColDef,
            suppressMovable: !isDraggable
          }}
          /* Custom cell/components and framework-wrapped components are merged here */
          components={{
            ...components,
            ...frameworkComponents
          }}
          /* Callback fired when sorting changes (keeps parent in sync) */
          onSortChanged={onSortChanged}
          /* Row and header heights (can be dynamic) */
          rowHeight={rowHeight}
          headerHeight={headerHeight}
          /* Optional row styling callback */
          getRowStyle={getRowStyle}
          /* CSS class(es) applied to rows */
          rowClass={rowClass}
          /* Per-row dynamic height function */
          getRowHeight={getRowHeight}
          /* Keep focus behavior predictable for keyboard/UX */
          suppressCellFocus={true}
          /* Ensure pointer doesn't change to text-selection cursor by default */
          rowStyle={{ cursor: 'default' }}
          /* Theme + custom class for targeted CSS overrides */
          className="ag-theme-alpine enplan-ag-grid"
          theme="legacy"
          /* Allow users to select text inside cells */
          enableCellTextSelection={true}
        /* Disable animated row moves for determinism */
          animateRows={false}
          /* Layout mode: normal / autoHeight / print */
          domLayout={domLayout}
          /* Prevent grid from trying to keep scroll when new data arrives */
          suppressScrollOnNewData={true}
          /* Prevent column movement when dragging disabled */
          suppressMovableColumns={!isDraggable}
          /*
            Merge effectiveGridOptions while ensuring a consistent
            defaultColDef that respects `isDraggable`.
          */
          gridOptions={{
            alwaysShowVerticalScroll: effectiveGridOptions?.alwaysShowVerticalScroll ?? true,
            ...effectiveGridOptions,
            defaultColDef: {
              ...effectiveGridOptions?.defaultColDef,
              suppressMovable: !isDraggable
            }
          }}
          /* Use Ctrl for multi-column sorting */
          multiSortKey='ctrl'
        />
      </div>
    </GridTooltipBoundaryProvider>
  );
};

export default AgGridShell;
