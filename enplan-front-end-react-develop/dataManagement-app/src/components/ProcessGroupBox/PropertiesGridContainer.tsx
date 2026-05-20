import React from 'react';
import { Box } from '@mui/material';
import { AgGridShell } from '../common/browserLazyImports';
import { ProcessGroupBoxState } from './useProcessGroupBoxState';

interface PropertiesGridContainerProps {
  state: ProcessGroupBoxState;
  propertiesRowData: Array<{ id: number; property: string; value: string; propertyName: string }>;
  propertiesColumnDefs: Array<any>;
  propertiesDefaultColDef: any;
  propertiesGridOptions: any;
}

/**
 * Shared Properties Grid Container component
 * Extracted to reduce duplication
 */
export const PropertiesGridContainer: React.FC<PropertiesGridContainerProps> = ({
  state,
  propertiesRowData,
  propertiesColumnDefs,
  propertiesDefaultColDef,
  propertiesGridOptions,
}) => {
  // Measurement element for calculating text height
  const measureRef = React.useRef<HTMLDivElement | null>(null);

  const createMeasureElement = () => {
    if (!measureRef.current) {
      const el = document.createElement('div');
      el.style.position = 'absolute';
      el.style.left = '-9999px';
      el.style.top = '0';
      el.style.visibility = 'hidden';
      el.style.whiteSpace = 'normal';
      el.style.overflowWrap = 'break-word';
      el.style.wordBreak = 'break-word';
      el.style.fontSize = '12px';
      // Use a practical line-height that matches rendered typography
      // Slightly larger line-height to match rendered typography and avoid clipping
      el.style.lineHeight = '22px';
      // Add vertical padding to measurement element so measured height includes padding
      el.style.paddingTop = '8px';
      el.style.paddingBottom = '8px';
      el.style.fontFamily = "Inter Tight, 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, sans-serif";
      el.style.boxSizing = 'border-box';
      document.body.appendChild(el);
      measureRef.current = el;
    }
    return measureRef.current;
  };

  const destroyMeasureElement = () => {
    if (measureRef.current) {
      document.body.removeChild(measureRef.current);
      measureRef.current = null;
    }
  };

  // Calculate row height based on property text and available column width
  const getRowHeight = React.useCallback((params: any) => {
    try {
      const propertyText = params.data?.property ?? '';
      const valueText = params.data?.value ?? '';

      // Determine the column width for the 'property' column.
      // Use grid API if available to fetch column by field name.
      let propColWidth = 133; // fallback default for property column
      let valueColWidth = 90; // fallback default for value column
      try {
        const gridRefCurrent: any = state.propertiesGridRef?.current;
        const columnApi = gridRefCurrent?.columnApi;
        if (columnApi && typeof columnApi.getColumn === 'function') {
          const propColumn = columnApi.getColumn('property');
          const valColumn = columnApi.getColumn('value');
          if (propColumn && typeof propColumn.getActualWidth === 'function') {
            propColWidth = propColumn.getActualWidth();
          }
          if (valColumn && typeof valColumn.getActualWidth === 'function') {
            valueColWidth = valColumn.getActualWidth();
          }
        }
      } catch (e) {
        // ignore and use fallback
      }

      // Subtract icon area/padding reserved (approx)
      // Deduct space for the info icon + right padding reserved in renderer
      const propAvailableWidth = Math.max(60, propColWidth - 36);
      const valAvailableWidth = Math.max(60, valueColWidth - 24); // value column has less reserved space

      const measureEl = createMeasureElement();

      measureEl.style.width = `${propAvailableWidth}px`;
      measureEl.innerText = propertyText;
      const propHeight = measureEl.scrollHeight;

      measureEl.style.width = `${valAvailableWidth}px`;
      measureEl.innerText = valueText;
      const valHeight = measureEl.scrollHeight;

      const maxHeight = Math.max(propHeight, valHeight);
      // Add padding and ensure a larger minimum row height to avoid clipping
      const computed = Math.max(80, Math.ceil(maxHeight) + 20);
      return computed;
    } catch (err) {
      return 32;
    }
  }, [state.propertiesGridRef]);

  // Clean up measurement element on unmount
  React.useEffect(() => {
    return () => destroyMeasureElement();
  }, []);
  return (
    <Box
      sx={{
        width: '100%',
        minHeight: '120px'
      }}
    >
      <React.Suspense fallback={<div>Loading grid...</div>}>
        <AgGridShell
          rowData={propertiesRowData}
          columnDefs={propertiesColumnDefs}
          defaultColDef={propertiesDefaultColDef}
          gridRef={state.propertiesGridRef}
          isDraggable={false}
          headerHeight={34}
          domLayout={'autoHeight'}
          getRowHeight={getRowHeight}
          rowClass={'properties-grid-row'}
          // Let AG Grid auto-size rows when wrapText/autoHeight are enabled on columns
          gridOptions={propertiesGridOptions}
        />
      </React.Suspense>
    </Box>
  );
};

