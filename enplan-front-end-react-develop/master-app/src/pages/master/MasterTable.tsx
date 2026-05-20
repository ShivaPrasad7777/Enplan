import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import AgGridShell from 'commonApp/AgGridShell';
// AG Grid zoom helper applies explicit sizing and handles horizontal scroll removal
import applyFixedZoomToAggrid from '../../../../common-app/src/hooks/applyFixedZoomToAggrid';
import CircularLoader from 'commonApp/CircularLoader';
import NoResultsFound from 'commonApp/NoResultsFound';
import Footer from 'commonApp/Footer';
import { TuningHeader, createGridIcons, defaultColDef, getDefaultRowStyle } from './GridShared';
import { createActionRenderer } from '../../components/ActionRenderer';
import { containsSearchTerm } from 'commonApp/searchUtils';
import { MasterModel } from '../../services/masterFetchService';

interface MasterTableProps {
  loadRows: () => Promise<MasterModel[]>;
  initialRows?: MasterModel[];
  columnDefs: any[];
  searchTerm?: string;
  actionOptions?: Record<string, any>;
  showFooter?: boolean;
}

const MasterTable: React.FC<MasterTableProps> = ({ loadRows, initialRows, columnDefs, searchTerm = '', actionOptions = {}, showFooter = false }) => {
  const gridRef = useRef<any>(null);
  // observe CSS --zoom changes on the zoom-target and apply AG Grid specific reflow
  useEffect(() => {
    // Query the zoom-target element where CSS zoom variable is set
    const el = typeof document !== 'undefined' ? document.querySelector('.zoom-target') : null;
    if (!(el instanceof HTMLElement)) return;
    // Read current zoom from CSS variable and apply fixed zoom to AG Grid
    const apply = () => {
      const v = parseFloat(getComputedStyle(el).getPropertyValue('--zoom')) || 1;
      // eslint-disable-next-line no-console
      console.log(`[MasterTable] detected --zoom=${v}`);
      try { applyFixedZoomToAggrid(gridRef, v); } catch (e) { /* ignore */ }
    };
    // Apply zoom immediately on mount
    apply();
    // Observe style/class attribute changes to detect zoom updates
    const mo = new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (m.type === 'attributes' && (m.attributeName === 'style' || m.attributeName === 'class')) {
          apply();
          break;
        }
      }
    });
    // Start observing the zoom-target element
    mo.observe(el, { attributes: true, attributeFilter: ['style', 'class'] });
    // Cleanup observer on unmount
    return () => mo.disconnect();
  }, [gridRef]);

  // Also listen for a dispatched zoom event to ensure we reflow AG Grid when
  // zoom changes (covers cases where MutationObserver may not fire).
  useEffect(() => {
    // Handler for custom enplan:zoom events dispatched by useZoom hook
    const handler = (e: Event) => {
      const scale = (e as CustomEvent)?.detail?.scale ?? 1;
      // eslint-disable-next-line no-console
      console.log(`[MasterTable] enplan:zoom event received scale=${scale}`);
      try { applyFixedZoomToAggrid(gridRef, Number(scale)); /* eslint-disable-line no-empty */ } catch (err) { /* ignore */ }
    };
    // Listen for zoom events on window
    window.addEventListener('enplan:zoom', handler);
    // Cleanup event listener on unmount
    return () => window.removeEventListener('enplan:zoom', handler);
  }, [gridRef]);
  const [rowData, setRowData] = useState<MasterModel[]>(initialRows ?? []);
  const [loading, setLoading] = useState<boolean>(!initialRows);
  const [togglingIds, setTogglingIds] = useState<Set<string>>(new Set());
  const [isDrawerOpen] = useState(false);

  const getIsDrawerOpen = useCallback(() => isDrawerOpen, [isDrawerOpen]);

  // Load rows on mount. If initialRows were provided, show them first and
  // refresh in the background; otherwise show a loader while fetching.
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const rows = await loadRows();
        if (!mounted) return;
        setRowData(rows);
      } catch (err) {
        console.error('Failed to load masters', err);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, [loadRows]);

  const handleToggleStatus = useCallback(async (id: string | number, currentStatus: boolean) => {
    const idStr = String(id);
    setTogglingIds(prev => new Set(prev).add(idStr));
    try {
      let rowNode = gridRef.current?.api?.getRowNode?.(idStr);
      if (!rowNode) {
        gridRef.current?.api?.forEachNode((node: any) => {
          if (String(node?.data?.id) === idStr) rowNode = node;
        });
      }

      if (rowNode?.data) {
        const newToggle = !currentStatus;
        const updated = { ...rowNode.data, toggle: newToggle } as MasterModel;
        rowNode.setData(updated);
        setRowData(prev => prev.map(r => (String(r.id) === idStr ? { ...r, toggle: newToggle } : r)));
        gridRef.current?.api?.refreshCells({ rowNodes: [rowNode], force: true });
      } else {
        setRowData(prev => prev.map(r => (String(r.id) === idStr ? { ...r, toggle: !currentStatus } : r)));
      }

      await new Promise(resolve => setTimeout(resolve, 400));
    } catch (err) {
      console.error('Toggle failed', err);
    } finally {
      setTogglingIds(prev => {
        const next = new Set(prev);
        next.delete(idStr);
        return next;
      });
    }
  }, []);

  const handleView = useCallback((id: string | number) => {
    console.warn('handleView() should be provided via actionOptions if custom navigation is needed.');
  }, []);

  const handleEdit = useCallback((id: string | number) => {
    console.warn('handleEdit() should be provided via actionOptions if custom navigation is needed.');
  }, []);

  const handleCopy = useCallback((id: string | number) => {
    console.warn('handleCopy() should be provided via actionOptions if custom navigation is needed.');
  }, []);

  const handleOpen = useCallback((master: any) => {
    console.warn('handleOpen() should be provided via actionOptions if custom navigation is needed.');
  }, []);

  const handleDelete = useCallback((id: string | number) => {
    console.log('Delete', id);
  }, []);

  const components = useMemo(() => ({
    actionRenderer: createActionRenderer({
      onToggleStatus: (id: string, currentStatus: boolean) => { void handleToggleStatus(id, currentStatus); },
      // Wrap navigation handlers so we can look up the full row data from the grid
      // and pass it along as navigation state when present (preserves isPredefined)
      onView: (id: string | number) => {
        try {
          const idStr = String(id);
          let rowNode = gridRef.current?.api?.getRowNode?.(idStr);
          if (!rowNode && gridRef.current?.api) {
            gridRef.current.api.forEachNode((node: any) => {
              if (!rowNode && node?.data && String(node.data.id) === idStr) rowNode = node;
            });
          }
          const master = rowNode?.data ?? null;
          if (typeof actionOptions.onView === 'function') actionOptions.onView(id, master);
          else handleView(id);
        } catch (e) {
          console.error('onView wrapper failed', e);
          handleView(id);
        }
      },
      onEdit: (id: string | number) => {
        try {
          const idStr = String(id);
          let rowNode = gridRef.current?.api?.getRowNode?.(idStr);
          if (!rowNode && gridRef.current?.api) {
            gridRef.current.api.forEachNode((node: any) => {
              if (!rowNode && node?.data && String(node.data.id) === idStr) rowNode = node;
            });
          }
          const master = rowNode?.data ?? null;
          if (typeof actionOptions.onEdit === 'function') actionOptions.onEdit(id, master);
          else handleEdit(id);
        } catch (e) {
          console.error('onEdit wrapper failed', e);
          handleEdit(id);
        }
      },
      onCopy: (id: string | number) => {
        try {
          const idStr = String(id);
          let rowNode = gridRef.current?.api?.getRowNode?.(idStr);
          if (!rowNode && gridRef.current?.api) {
            gridRef.current.api.forEachNode((node: any) => {
              if (!rowNode && node?.data && String(node.data.id) === idStr) rowNode = node;
            });
          }
          const master = rowNode?.data ?? null;
          if (typeof actionOptions.onCopy === 'function') actionOptions.onCopy(id, master);
          else handleCopy(id);
        } catch (e) {
          console.error('onCopy wrapper failed', e);
          handleCopy(id);
        }
      },
      onOpen: (masterObj: any) => {
        try {
          if (typeof actionOptions.onOpen === 'function') actionOptions.onOpen(masterObj);
          else handleOpen(masterObj);
        } catch (e) {
          console.error('onOpen wrapper failed', e);
          handleOpen(masterObj);
        }
      },
      onDelete: actionOptions.onDelete ?? handleDelete,
      togglingIds,
      getIsDrawerOpen,
      ...(actionOptions.showDelete !== undefined ? { showDelete: actionOptions.showDelete } : {})
    })
  }), [handleToggleStatus, handleView, handleEdit, handleCopy, handleOpen, handleDelete, togglingIds, getIsDrawerOpen, actionOptions]);

  const frameworkComponents = useMemo(() => ({ tuningHeader: TuningHeader }), []);
  const gridIcons = useMemo(() => createGridIcons(), []);

  const gridOptions = useMemo(() => ({
    headerHeight: 34,
    rowHeight: 30,
    pagination: false,
    icons: gridIcons,
    suppressRowHoverHighlight: true,
    overlayNoRowsTemplate: '<div style="padding:16px;color:#5B6061;">No records found.</div>'
  }), [gridIcons]);

  const filteredRowData = useMemo(() => {
    if (!searchTerm?.trim()) return rowData;
    // Filter rows by search term applied to master name
    return rowData.filter(r => containsSearchTerm(String(r.masterName ?? ''), searchTerm));
  }, [rowData, searchTerm]);
  // Total count for footer display
  const totalMasters = rowData.length;

  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', minHeight: 0 }}>
      <div style={{ flex: 1, overflowY: 'auto', overflowX: 'auto', display: 'flex', flexDirection: 'column', minHeight: 0 }}>
        <div className="zoom-target" style={{ height: '100%', width: '100%', overflow: 'auto', position: 'relative' /* added position for loader overlay */ }}>
          {(() => { /* replaced ternary with IIFE for clearer control flow */
            if (loading) return <CircularLoader variant="content" />; // changed loader variant from 'fullscreen' to 'content'
            if (filteredRowData?.length > 0) {
              return (
                <AgGridShell
                  gridRef={gridRef}
                  rowData={filteredRowData}
                  columnDefs={columnDefs}
                  defaultColDef={defaultColDef}
                  components={components}
                  frameworkComponents={frameworkComponents}
                  gridOptions={gridOptions}
                  getRowStyle={getDefaultRowStyle}
                  rowHeight={30}
                  headerHeight={34}
                  isDraggable={false}
                />
              );
            }
            return <NoResultsFound message="No Results Found" height="300px" />;
          })()}
        </div>
      </div>
      {showFooter && (
        <div style={{ flex: '0 0 auto' }}>
          <Footer count={totalMasters} label="Total" rightComposer onRefresh={() => console.log('Footer refresh clicked')} initialZoom={100} />
        </div>
      )}
    </div>
  );
};

export default MasterTable;
