import React, { useEffect, useState } from 'react';
import { ArrowUp, ArrowDown, ArrowsVertical, Tuning } from '@carbon/icons-react';
import ActionButton from 'commonApp/ActionButton';
import { renderToStaticMarkup } from 'react-dom/server';

export const TuningHeader: React.FC<any> = (props) => {
  const onSortChanged = () => {
    const curr = props.column?.getSort?.();
    let next: string;
    if (curr === 'asc') next = 'desc';
    else if (curr === 'desc') next = '';
    else next = 'asc';
    props.setSort?.(next, false);
  };

  const [sortState, setSortState] = useState<string | null>(props.column?.getSort?.() ?? null);

  useEffect(() => {
    const handleSortChanged = () => {
      setSortState(props.column?.getSort?.() ?? null);
    };
    props.column?.addEventListener?.('sortChanged', handleSortChanged);
    handleSortChanged();
    return () => props.column?.removeEventListener?.('sortChanged', handleSortChanged);
  }, [props.column]);

  let sortIcon = null;
  if (sortState === 'asc') sortIcon = <ArrowUp style={{ width: 12, height: 11, color: '#0051AB' }} />;
  else if (sortState === 'desc') sortIcon = <ArrowDown style={{ width: 12, height: 11, color: '#0051AB' }} />;
  else sortIcon = <ArrowsVertical style={{ width: 12, height: 12, color: '#0051AB' }} />;

  return (
    <div className="ag-cell-label-container" style={{ height: '100%', width: '100%' }}>
      <div className="ag-header-cell-label" style={{
        display: 'flex',
        alignItems: 'center',
        width: '100%',
        height: '100%',
        justifyContent: 'space-between'
      }}>
        <span className="ag-header-cell-text" style={{
          flex: '1 1 auto',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap'
        }}>
          {props.displayName}
        </span>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 4,
          flexShrink: 0,
          marginLeft: 4
        }}>
          <ActionButton
            icon={sortIcon}
            text={null}
            onClick={() => {}}
            disableRipple
            sx={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', padding: 0, margin: 0, minWidth: 'auto' }}
            buttonProps={{
              'aria-label': `Sort ${props.displayName}`,
              onClick: (e: React.MouseEvent) => { e.stopPropagation(); onSortChanged(); },
              onKeyDown: (e: React.KeyboardEvent) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  e.stopPropagation();
                  onSortChanged();
                }
              }
            }}
          />
          <span aria-hidden style={{ display: 'inline-flex', alignItems: 'center' }}>
            <Tuning style={{ height: 12, color: 'rgb(0,81,171)' }} />
          </span>
        </div>
      </div>
    </div>
  );
};

export const buddyCellRenderer = (params: any) => {
  const v = params?.value;

  const containerStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    height: '100%',
    boxSizing: 'border-box'
  };

  const boxBase: React.CSSProperties = {
    width: 20,
    height: 20,
    borderRadius: 6,
    boxSizing: 'border-box',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  };

  if (v === true || String(v).toLowerCase() === 'true') {
    const bgColor = 'rgba(0, 111, 230, 1)';
    const fgColor = 'rgb(208, 240, 255)';
    return (
      <span aria-label="Buddy: yes" title="Buddy supported" style={containerStyle}>
        <span style={{ ...boxBase, backgroundColor: bgColor }}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Checkmark" style={{ display: 'block' }}>
            <path d="M20 6L9 17L4 12" stroke={fgColor} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </span>
    );
  }

  return (
    <span aria-label="Buddy: no" title="Buddy not supported" style={containerStyle}>
      <span style={{ ...boxBase, backgroundColor: 'transparent', border: '1px solid rgba(204,204,204,0.9)' }} />
    </span>
  );
};

export const createGridIcons = () => ({
  sortAscending: renderToStaticMarkup(React.createElement(ArrowUp, { style: { width: 12, height: 11, color: '#0051AB' } })),
  sortDescending: renderToStaticMarkup(React.createElement(ArrowDown, { style: { width: 12, height: 11, color: '#0051AB' } })),
  sortUnSort: renderToStaticMarkup(React.createElement(ArrowsVertical, { style: { width: 12, height: 12, color: '#0051AB' } }))
});

export const defaultColDef = {
  sortable: true,
  filter: false,
  resizable: true,
  cellStyle: { textAlign: 'center' },
  suppressHeaderClickSorting: false,
  unSortIcon: true,
  sortingOrder: ['asc', 'desc', null] as any
};

export const getDefaultRowStyle = (params?: any) => {
  // If params is provided by AG Grid, check the row data for a `toggle` flag.
  // When `toggle` is explicitly false, render a greyed/disabled appearance
  // while keeping interactions (like the toggle switch) available.
  const defaultStyle = {
    backgroundColor: '#ffffff',
    borderBottom: '1px solid rgba(247, 247, 246, 1)',
    transition: 'none'
  };

  try {
    const isActive = params?.data?.toggle !== false;
    if (!isActive) {
      return {
        ...defaultStyle,
        backgroundColor: '#f7f7f7',
        opacity: 0.65,
        // Keep pointer events enabled so the Toggle can be switched back on
        // but make it visually clear the row is inactive.
        transition: 'none'
      };
    }
  } catch (e) {
    // fall back to default style on any error
  }

  return defaultStyle;
};

