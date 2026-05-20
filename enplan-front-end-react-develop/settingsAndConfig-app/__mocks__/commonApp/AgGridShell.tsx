import React from 'react';

let lastProps: any = null;
export function __setLastProps(p: any) { lastProps = p; }
export function __getLastProps() { return lastProps; }

export default function AgGridShell(props: any) {
  __setLastProps(props);

  const actionCol = Array.isArray(props.columnDefs)
    ? props.columnDefs.find((c: any) => c?.headerName === 'Action' && typeof c?.cellRenderer === 'function')
    : null;

  return (
    <div data-testid="mock-ag-grid">
      {Array.isArray(props.rowData) ? props.rowData.map((r: any) => (
        <div key={r.id} data-testid={`row-${r.id}`}>
          <div data-testid={`cell-type-${r.id}`}>{r.type}</div>
          <div data-testid={`cell-description-${r.id}`}>{r.description}</div>
          <div data-testid={`cell-action-${r.id}`}>
            {actionCol ? actionCol.cellRenderer({ data: r }) : null}
          </div>
        </div>
      )) : null}
    </div>
  );
}
