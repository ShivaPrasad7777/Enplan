import React from 'react';

type AgGridShellProps = {
  gridRef?: any;
  rowData?: any[];
  columnDefs?: any[];
  defaultColDef?: any;
  components?: any;
  onSortChanged?: () => void;
  rowHeight?: number;
  headerHeight?: number;
  getRowStyle?: (params: any) => any;
  gridOptions?: any;
  isDraggable?: boolean;
};

const AgGridShell: React.FC<AgGridShellProps> = ({ rowData = [], components = {} }) => {
  const rows = Array.isArray(rowData) && rowData.length ? rowData : [];

  return (
    <div data-testid="ag-grid-shell" data-row-data={JSON.stringify(rowData)}>
      <div data-testid="grid-content">
        {rows.map((r: any, idx: number) => (
          <div key={r?.id || idx} data-row-index={idx} data-testid="grid-row">
            <span data-testid="currency-name">{r?.name || ''}</span>
            <span data-testid="currency-code" />
            <span data-testid="currency-display" />
            <span data-testid="is-pre-populated">{String(!!r?.isPrePopulated)}</span>

            <div data-testid="action-renderer">
              {components && typeof components.actionRenderer === 'function' ? (
                components.actionRenderer({ data: r })
              ) : (
                <>
                  <button data-testid="edit-button">Edit</button>
                  <button data-testid="delete-button">Delete</button>
                  <button data-testid="toggle-button">Toggle</button>
                  <button data-testid="configure-button">Configure</button>
                </>
              )}
            </div>

            <div data-testid="structure-renderer">
              {components && typeof components.structureRenderer === 'function' ? (
                components.structureRenderer({ data: r })
              ) : (
                <button data-testid="view-structure">View Structure</button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AgGridShell;
