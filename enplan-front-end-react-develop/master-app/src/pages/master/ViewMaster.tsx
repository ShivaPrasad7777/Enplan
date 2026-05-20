import React, { useEffect, useState, useRef } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { Box, CircularProgress } from '@mui/material';
import FormHeader from 'commonApp/FormHeader';
import NoResultsFound from 'commonApp/NoResultsFound';
import AgGridShell from 'commonApp/AgGridShell';
// Utility to reflow AG Grid when zoom or scale changes
import applyZoomToAgGrid from 'commonApp/hooks/applyZoomToAgGrid';
import { Password } from '@carbon/icons-react';
import { defaultColDef as masterDefaultColDef, createGridIcons, getDefaultRowStyle } from './GridShared';
import { fetchMasterById } from '../../services/masterFetchService';
import { getTablesSchema } from '../../services/getTablesSchemaService';
import { fetchDataTypes } from '../../services/dataTypeService';

// Presentational cell component moved to module scope and receives data via props
const UniqueIconCell: React.FC<{ isUniqueColumn?: boolean }> = ({ isUniqueColumn }) => {
  if (isUniqueColumn) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Password size={16} style={{ color: '#87b354' }} fill="#87b354" />
      </div>
    );
  }
  return null;
};

// Cell renderer function defined at module scope for stable reference
const uniqueIconCellRenderer = (params: any) => {
  return <UniqueIconCell isUniqueColumn={params?.data?.isUniqueColumn} />;
};

const ViewMaster: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [loading, setLoading] = useState<boolean>(true);
  const [master, setMaster] = useState<any>(null);
  const [columnsData, setColumnsData] = useState<any[]>([]);

  // Helper: normalize and map raw column objects to UI-ready shape
  function mapRawColumns(cols: any[] = []) {
    return (cols ?? []).map((col: any, idx: number) => ({
      serial: idx + 1,
      columnName: col?.columnName ?? col?.name ?? '',
      dataType: col?.dataType ?? col?.datatype ?? '',
      columnMappingType: col?.columnMappingType ?? col?.mappingType ?? '',
      isUniqueColumn: Boolean(col?.isUniqueColumn ?? col?.isUnique ?? false),
      isNullable: Boolean(col?.isNullable ?? false),
      fullyQualifiedName: col?.fullyQualifiedName ?? '',
      // Support sourceColumn from transactional API responses (e.g. "schema.table.column")
      sourceColumn: col?.sourceColumn ?? col?.sourceColumnName ?? col?.fullyQualifiedName ?? ''
    }));
  }

  // Helper: build datatype key->label map
  async function buildDataTypeMap() {
    try {
      const dt = await fetchDataTypes();
      return (Array.isArray(dt) ? dt : []).reduce((acc: any, d: any) => {
        if (d?.key) acc[String(d.key).trim().toLowerCase()] = d?.label ?? d.key;
        return acc;
      }, {} as Record<string, string>);
    } catch (e) {
      console.error('Failed to load data types for display mapping', e);
      return {} as Record<string, string>;
    }
  }

  // Helper: apply data type display labels and serials
  function applyDisplayTypes(mapped: any[], dataTypeKeyToLabel: Record<string, string>) {
    return (mapped ?? []).map((c: any, i: number) => {
      const raw = String(c?.dataType ?? '').trim();
      const display = dataTypeKeyToLabel[raw.toLowerCase()] ?? raw;
      return { ...c, dataType: display, serial: i + 1 };
    });
  }

  // Helper: fetch schema, match columns, and decide final columns
  async function filterBySchema(mappedCols: any[], sourceMaster: any, dataTypeKeyToLabel: Record<string, string>) {
    try {
      const tableNameForSchema =
        sourceMaster?.tableName ?? sourceMaster?.TableName ?? sourceMaster?.masterName ?? sourceMaster?.tablename ?? sourceMaster?.name ?? '';
      if (!tableNameForSchema) return applyDisplayTypes(mappedCols, dataTypeKeyToLabel);

      const schemaResp = await getTablesSchema(tableNameForSchema, { includeColumns: true });
      const schemaColsArr = Array.isArray(schemaResp?.data) && schemaResp.data.length > 0
        ? (schemaResp.data[0].columnMappings ?? [])
        : [];

      const schemaMap: Record<string, any> = {};
      schemaColsArr.forEach((c: any) => {
        const key = String(c?.columnName ?? c?.name ?? '').trim().toLowerCase();
        if (key) schemaMap[key] = c;
      });

      if (Object.keys(schemaMap).length === 0) return applyDisplayTypes(mappedCols, dataTypeKeyToLabel);

      const filtered = mappedCols
        .map((mc: any) => {
          const key = String(mc.columnName ?? '').trim().toLowerCase();
          const schemaEntry = schemaMap[key];
          if (!schemaEntry) return null;
          const isManual = String(mc.columnMappingType ?? '').trim().toLowerCase() === 'manual';
          const schemaType = schemaEntry.dataType ?? schemaEntry.data_type ?? undefined;
          const chosenDataType = isManual ? (mc.dataType ?? schemaType) : (schemaType ?? mc.dataType);
          const rawChosen = String(chosenDataType ?? '').trim();
          const displayType = dataTypeKeyToLabel[rawChosen.toLowerCase()] ?? rawChosen;
          return { ...mc, dataType: displayType };
        })
        .filter((x: any) => x !== null)
        .map((c: any, i: number) => ({ ...c, serial: i + 1 }));

      return filtered;
    } catch (e) {
      console.error('Failed to fetch table schema', e);
      return applyDisplayTypes(mappedCols, dataTypeKeyToLabel);
    }
  }

  const mountedRef = useRef<boolean>(true);

// (unique icon cell renderer removed from component scope)

  // Safe setter that only updates when component is still mounted
  const setIfMounted = <T,>(setter: (v: T) => void, value: T) => {
    if (mountedRef.current) setter(value);
  };

  useEffect(() => {
    mountedRef.current = true;

    const load = async () => {
      setIfMounted(setLoading, true);

      if (!id) {
        setIfMounted(setColumnsData, []);
        setIfMounted(setLoading, false);
        return;
      }

      try {
        const navMaster = location?.state?.master ?? null;
        // Fetch master data by id or use navigation-provided master to reduce API calls
        // Prefer navigation-provided master to avoid an extra fetch when possible
        const initialMaster = navMaster ?? await fetchMasterById(String(id));
        setIfMounted(setMaster, initialMaster);

        const dataTypeKeyToLabel = await buildDataTypeMap();

        if (!initialMaster) {
          setIfMounted(setColumnsData, []);
          setIfMounted(setLoading, false);
          return;
        }

        // Try to fetch canonical master by id for freshest columnMappings; fall back to initialMaster
        let canonicalMaster;
        try {
          const fetched = await fetchMasterById(String(id));
          canonicalMaster = fetched ?? initialMaster;
        } catch (e) {
          canonicalMaster = initialMaster;
        }

        const columns = canonicalMaster?.columnMappings ?? canonicalMaster?.columns ?? [];

        if (Array.isArray(columns) && columns.length > 0) {
          const mapped = mapRawColumns(columns);
          const finalCols = await filterBySchema(mapped, canonicalMaster, dataTypeKeyToLabel);
          setIfMounted(setColumnsData, finalCols);
        } else {
          const fallbackCols = initialMaster?.columnMappings ?? [];
          if (Array.isArray(fallbackCols) && fallbackCols.length > 0) {
            const mapped = mapRawColumns(fallbackCols);
            const finalCols = await filterBySchema(mapped, initialMaster, dataTypeKeyToLabel);
            setIfMounted(setColumnsData, finalCols);
          } else {
            setIfMounted(setColumnsData, []);
          }
        }
      } catch (err) {
        console.error('Failed to fetch master for view', err);
        setIfMounted(setColumnsData, []);
      } finally {
        setIfMounted(setLoading, false);
      }
    };

    void load();
    return () => { mountedRef.current = false; };
  }, [id, location.state]);

  // Respond to saved master events so grids can reflow after adds/edits
  useEffect(() => {
    // Handler for custom enplan:master-saved events to refresh grid sizing
    const handler = (e: any) => {
      try {
        // Query zoom-target element and read zoom CSS variable if present
        // read current zoom CSS var if present
        const zoomTarget = document.querySelector('.zoom-target');
        let scale = 1;
        if (zoomTarget) {
          // Parse --zoom CSS variable to get current zoom scale
          const cssVal = window.getComputedStyle(zoomTarget).getPropertyValue('--zoom');
          const n = Number(cssVal);
          if (!Number.isNaN(n) && n > 0) scale = n;
        }
        // Attempt grid reflow using applyZoomToAgGrid helper
        // best-effort reflow using global selector inside helper
        try { applyZoomToAgGrid(null, scale); } catch (err) { /* ignore */ }
        // Query AG Grid API from DOM and call sizeColumnsToFit if available
        // also attempt to re-query AG Grid API via DOM and call sizeColumnsToFit
        try {
          const gridWrap: any = document.querySelector('.enplan-ag-grid');
          const api = gridWrap?.__agGridApi || gridWrap?.api || null;
          // Resize columns to fit available width
          if (api && typeof api.sizeColumnsToFit === 'function') api.sizeColumnsToFit();
        } catch (err) { /* ignore */ }
      } catch (err) {
        // ignore
      }
    };
    // Listen for master-saved events on window
    window.addEventListener('enplan:master-saved', handler as EventListener);
    // Cleanup listener on unmount
    return () => { window.removeEventListener('enplan:master-saved', handler as EventListener); };
  }, []);

  const handleEdit = () => {
    try {
      const segments = location.pathname.split('/').filter(Boolean);
      const homeIdx = segments.indexOf('home');
      // Compute transactional index from either 'transactional' or 'transaction-master'
      // (supports both transactional route names; added to make navigation robust)
      const transactionalIdxFromTransactional = segments.indexOf('transactional');
      const transactionalIdxFromTransactionMaster = segments.indexOf('transaction-master');
      const transactionalIdx = transactionalIdxFromTransactional > -1 ? transactionalIdxFromTransactional : transactionalIdxFromTransactionMaster;
      let stopIdx = -1;
      if (homeIdx > -1) {
        stopIdx = homeIdx;
      } else if (transactionalIdx > -1) {
        stopIdx = transactionalIdx;
      }
      const prefix = stopIdx > 0 ? `/${segments.slice(0, stopIdx).join('/')}` : '';
      const routeBase = segments.includes('transaction-master') || segments.includes('transactional') ? 'transaction-master' : 'home';
      // Pass master data including isPredefined via navigation state
      navigate(`${prefix}/${routeBase}/edit-master/${encodeURIComponent(String(id))}`, {
        state: { master }
      });
    } catch (err) {
      console.error('Edit navigation failed', err);
    }
  };

  const handleCancel = () => {
    try {
      const segments = location.pathname.split('/').filter(Boolean);
      const homeIdx = segments.indexOf('home');
      const isTransactional = segments.includes('transactional') || segments.includes('transaction-master');
      // If transactional, route back to the transactional listing (/masters/transactional)
      if (isTransactional) {
        // compute mount prefix (e.g. /masters) so we navigate within host
        const mountPrefix = segments.length > 0 ? `/${segments[0]}` : '';
        navigate(`${mountPrefix}/transactional`, { replace: true });
        return;
      }

      const stopIdx = homeIdx > -1 ? homeIdx : -1;
      const prefix = stopIdx > 0 ? `/${segments.slice(0, stopIdx).join('/')}` : '';
      navigate(`${prefix}/home`, { replace: true });
    } catch (err) {
      window.location.href = '/home';
    }
  };

  const tableDisplayName = master?.tableName ?? master?.TableName ?? master?.masterName ?? master?.tablename ?? '';

  // Determine if this view was reached from the transactional master area
  const isTransactionalView = (location.pathname || '').split('/').filter(Boolean).some(s => s === 'transaction-master' || s === 'transactional');

  // Hide any column rows whose column name is 'Id' (case-insensitive)
  const displayedColumnsData = (columnsData ?? [])
    .filter(c => String(c?.columnName ?? '').trim().toLowerCase() !== 'id')
    .map((c, idx) => ({ ...c, serial: idx + 1 }));

  // Shared AG Grid column definitions and helpers to avoid duplication
  // (Consolidated columns/valueGetters to reduce repeated column definition blocks)
  const serialValueGetter = (params: any) => {
    try {
      const dataSerial = params?.data?.serial;
      if (typeof dataSerial === 'number') return dataSerial;
    } catch (e) {}
    return (params.node?.rowIndex ?? 0) + 1;
  };

  const serialCol = {
    headerName: '',
    field: 'serial',
    width: 60,
    pinned: 'left',
    editable: false,
    sortable: false,
    filter: false,
    valueGetter: serialValueGetter,
    cellClass: 'row-number-cell',
    headerClass: 'row-number-header'
  };

  const columnNameCol = {
    headerName: 'Column Name',
    field: 'columnName',
    editable: false,
    sortable: false,
    flex: 1,
    minWidth: 150
  };

  const dataTypeCol = {
    headerName: 'Data Type',
    field: 'dataType',
    editable: false,
    sortable: false,
    filter: false,
    flex: 1,
    minWidth: 150
  };

  const sourceTableCol = {
    headerName: 'Source Table',
    field: 'sourceTable',
    editable: false,
    sortable: false,
    filter: false,
    flex: 1,
    minWidth: 150,
    valueGetter: (params: any) => {
      const src = String(params?.data?.sourceColumn ?? '').trim();
      const fqn = String(params?.data?.fullyQualifiedName ?? '').trim();
      const v = src || fqn;
      if (!v) return '';
      const parts = v.split('.');
      if (parts.length <= 1) return '';
      return parts.slice(0, parts.length - 1).join('.');
    }
  };

  const mappedColumnCol = {
    headerName: 'Mapped Column',
    field: 'mappedColumn',
    editable: false,
    sortable: false,
    filter: false,
    flex: 1,
    minWidth: 150,
    valueGetter: (params: any) => {
      const src = String(params?.data?.sourceColumn ?? '').trim();
      const fqn = String(params?.data?.fullyQualifiedName ?? '').trim();
      const v = src || fqn;
      if (!v) return '';
      const parts = v.split('.');
      return parts[parts.length - 1] ?? v;
    }
  };

  const uniqueIconCol = {
    headerName: '',
    field: 'isUniqueColumn',
    width: 60,
    editable: false,
    sortable: false,
    filter: false,
    cellRenderer: uniqueIconCellRenderer
  };

  const transactionalColumns = [serialCol, columnNameCol, dataTypeCol, sourceTableCol, mappedColumnCol];
  const defaultColumns = [serialCol, uniqueIconCol, columnNameCol, dataTypeCol];

  // Prepare grid or placeholder content to avoid nested ternary in JSX
  // (Encapsulated grid markup in `gridContent` to replace duplicated JSX blocks)
  const gridContent = (displayedColumnsData && displayedColumnsData.length > 0) ? (
    <AgGridShell
      rowData={displayedColumnsData}
      columnDefs={isTransactionalView ? transactionalColumns : defaultColumns}
      defaultColDef={{ ...masterDefaultColDef, minWidth: 80 }}
      rowHeight={34}
      headerHeight={36}
      getRowStyle={getDefaultRowStyle}
      domLayout="autoHeight"
      gridOptions={{
        icons: createGridIcons()
      }}
    />
  ) : (
    <NoResultsFound message="No Results Found" height="300px" />
  );

  return (
    <Box sx={{ width: '100%', display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 180 }}>
          <CircularProgress />
        </Box>
      ) : (
        <>
          <FormHeader
            title={tableDisplayName ? `View Master – ${tableDisplayName}` : 'View Master'}
            showEditButton
            showCancelButton
            onEdit={handleEdit}
            onCancel={handleCancel}
            showSaveButton={false}
            showResetButton={false}
          />

          <Box sx={{flex: 1, display: 'flex', minHeight: 0 }}>
            <div style={{ width: '100%', height: '100%', boxSizing: 'border-box' }}>
              {gridContent}
            </div>
          </Box>
        </>
      )}
    </Box>
  );
};

export default ViewMaster;
