import React, { useEffect, useMemo, useState, useCallback, useRef } from 'react';
import { useLocation, useParams, useNavigate } from 'react-router-dom';
import { Box } from '@mui/material';
// Utility to reflow AG Grid when wrapper zoom/scale changes
import applyZoomToAgGrid from 'commonApp/hooks/applyZoomToAgGrid';
import ListToolbar from 'commonApp/ListToolbar';
import AgGridShell from 'commonApp/AgGridShell';
import Footer from 'commonApp/Footer';
import NoResultsFound from 'commonApp/NoResultsFound';
import CircularLoader from 'commonApp/CircularLoader';
import { createTabStyles } from '../../utils/tabUtils';
import { masterHomeStyles } from '../../constants/masterHomeConstants';
import { fetchMastersFromApi, MasterModel, fetchMasterById} from '../../services/masterFetchService';
import { fetchTableDataByName } from '../../services/dynamicTableService';
import './masterGridOverrides.css';
import { Edit, TrashCan } from '@carbon/icons-react';
import ButtonComposer, { ComposerButton } from 'commonApp/ButtonComposer';
import { TuningHeader, createGridIcons, defaultColDef, getDefaultRowStyle } from './GridShared';
import ToggleSwitch from 'commonApp/ToggleSwitch';
import CustomTooltip from 'commonApp/CustomTooltip';
import { saveDataApiCall } from 'commonApp/apiUtils';
import AddMasterPanel from './AddMasterPanel';
import ActionButton from 'commonApp/ActionButton';

// Row-level action renderer moved out of the page component for clarity and testability.
const RowActionRenderer: React.FC<any> = (params) => {
  const { data, node } = params;
  const rowIndex = node?.rowIndex ?? 0;
  const [localToggle, setLocalToggle] = useState<boolean>(!!data?.toggle);

  useEffect(() => { setLocalToggle(!!data?.toggle); }, [data?.toggle]);

  const isDrawerOpen = false;
  const isActive = localToggle === true;
  
  // Check if record is predefined (should not be editable via toggle/delete)
  const isPredefined = data?.isPredefined === true || data?.ispredefined === true || data?.IsPredefined === true;
  
  const shouldDisable = !isActive || isDrawerOpen;
  const shouldDisableToggle = shouldDisable || isPredefined;

  const setDisplayRows = params?.setDisplayRows ?? params?.cellRendererParams?.setDisplayRows;

  const handleToggle = async () => {
    if (isDrawerOpen || isPredefined) return;

    const prev = !!localToggle;
    const next = !prev;

    setLocalToggle(next);
        if (typeof setDisplayRows === 'function') {
      setDisplayRows(makeToggleUpdater(data, rowIndex, next));
    }

    try {
      const tableName = params?.cellRendererParams?.tableName ?? params?.cellRendererParams?.selectedTableName ?? params?.context?.tableName ?? null;
      if (!tableName) {
        console.error('Toggle API: missing tableName in cellRendererParams');
        return;
      }

      // determine id/unique column name (prefer schema-provided uniqueColumn)
      const providedUnique = params?.cellRendererParams?.uniqueColumn ?? null;
      let keyForId: string | undefined;
      if (providedUnique) {
        // try to find a matching key in data (case-insensitive)
        keyForId = Object.keys(data || {}).find((k) => String(k).toLowerCase() === String(providedUnique).trim().toLowerCase());
      }
      if (!keyForId) {
        // fallback to canonical `id` field (case-insensitive)
        keyForId = Object.keys(data || {}).find((k) => String(k).toLowerCase() === 'id');
      }

      // Additional fallbacks: prefer numeric-looking values (likely surrogate keys),
      // then first data column that's not a control column like `toggle` or `buddy`.
      if (!keyForId) {
        keyForId = Object.keys(data || {}).find((k) => {
          const v = data[k];
          if (v === null || v === undefined) return false;
          const s = String(v).trim();
          // integer-like values (e.g., '2') are good candidates
          return s !== '' && /^-?\d+$/.test(s);
        });
      }

      if (!keyForId) {
        const skip = new Set(['toggle', 'buddy']);
        keyForId = Object.keys(data || {}).find((k) => !skip.has(String(k).toLowerCase()));
      }

      if (!keyForId) {
        console.error('Toggle API: could not determine id field for row', data);
        return;
      }

      const idValue = data[keyForId];
      const uniqueColName = providedUnique ? (providedUnique as string) : keyForId;
      const headers = `_ops|${uniqueColName}|toggle`;
      const row = `u|${String(idValue)}|${next ? 'true' : 'false'}`;

      await saveDataApiCall({ tableName: String(tableName), csvData: [headers, row], hasHeaders: true, uniqueColumn: String(uniqueColName) });
    } catch (err) {
      console.error('Failed to persist toggle change:', err);
      // revert UI change
      setLocalToggle(prev);
      if (typeof setDisplayRows === 'function') {
        setDisplayRows(makeToggleUpdater(data, rowIndex, prev));
      }
    }
  };

  const handleEdit = () => { if (!shouldDisable) {
      const onEditRequest = params?.cellRendererParams?.onEditRequest ?? params?.context?.onEditRequest;
      if (typeof onEditRequest === 'function') onEditRequest(data, rowIndex);
      else console.log('Edit row', rowIndex, data);
    }};
  
  // Check if record has dependencies (isdependent field from API)
  // Delete should be disabled if isdependent is true (record is in use/has dependencies)
  // Also disable delete for predefined masters
  const hasDependent = data?.isdependent === true || data?.isDependent === true || data?.IsDependent === true;
  const shouldDisableDelete = shouldDisable || hasDependent || isPredefined;
  
  const handleDelete = () => {
    if (!shouldDisableDelete && typeof setDisplayRows === 'function') {
      setDisplayRows((prev: any[]) => { const copy = [...prev]; copy.splice(rowIndex, 1); return copy; });
    }
  };
  // Compute tooltip text: prefer explicit messages for specific reasons
  let deleteTooltip = 'Delete';
  if (isPredefined) {
    deleteTooltip = 'Cannot delete predefined master';
  } else if (hasDependent) {
    deleteTooltip = 'Cannot delete - record is in use';
  }

  const buttons: ComposerButton[] = [];

  buttons.push({
    id: `edit-${rowIndex}`,
    icon: (
      <CustomTooltip title="Edit" placement="bottom">
        <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%' }}>
          <Edit size={16} color={shouldDisable ? '#9E9E9E' : '#5B6061'} />
        </span>
      </CustomTooltip>
    ),
    onClick: () => { if (!shouldDisable) handleEdit(); },
    disabled: shouldDisable,
    variant: 'icon-only',
    sx: { width: '28px', height: '20px', padding: 0 }
  });

  buttons.push({
    id: `delete-${rowIndex}`,
    icon: (
      <CustomTooltip title={deleteTooltip} placement="bottom">
        <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%' }}>
          <TrashCan size={16} color={shouldDisableDelete ? '#9E9E9E' : '#5B6061'} />
        </span>
      </CustomTooltip>
    ),
    onClick: () => { if (!shouldDisableDelete) handleDelete(); },
    disabled: shouldDisableDelete,
    variant: 'icon-only',
    sx: { width: '28px', height: '20px', padding: 0 }
  });

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: '6.5px', padding: 0, width: '100%', height: '100%', justifyContent: 'flex-start', margin: 0 }}>
      <ToggleSwitch isOn={localToggle} handleToggle={handleToggle} disabled={shouldDisableToggle} showPointerOnDisabled />
      <Box sx={{ width: '1px', height: '16px', backgroundColor: '#e0e0e0' }} />
      <Box sx={{ pointerEvents: shouldDisable ? 'none' : 'auto', display: 'flex', alignItems: 'center' }}>
        <ButtonComposer buttons={buttons} showDividers={true} />
      </Box>
    </Box>
  );
};

// Unique cell renderer moved out of page component to satisfy linting/sonar rules.
const UniqueCellRendererComponent: React.FC<any> = (props) => {
  const { data, node } = props;
  const rowIndex = node?.rowIndex ?? 0;
  const checked = !!data?.__uniqueSelected;
  const innerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      let cellEl: HTMLElement | null = null;
      const maybeCell = props?.eGridCell;
      if (maybeCell instanceof HTMLElement) cellEl = maybeCell;
      else if (innerRef.current) {
        const closest = innerRef.current.closest('.ag-cell');
        if (closest instanceof HTMLElement) cellEl = closest;
      }
      if (!cellEl) return;
      if (checked) {
        cellEl.style.setProperty('background-color', '#9dfe41', 'important');
      } else {
        cellEl.style.removeProperty('background-color');
      }
      return () => {
        try { cellEl.style.removeProperty('background-color'); } catch (e) {}
      };
    } catch (e) { /* ignore */ }
  }, [checked, props]);

  const toggle = (e: any) => {
    e?.stopPropagation?.();
    const setDisplayRows = props?.cellRendererParams?.setDisplayRows;
    const gridRef = props?.cellRendererParams?.gridRef;
    if (typeof setDisplayRows === 'function') {
      setDisplayRows(makeUniqueToggleUpdater(data, rowIndex));
      gridRef?.current?.api?.refreshHeader?.();
      gridRef?.current?.api?.refreshCells?.({ force: true });
    }
  };

  return (
    <ActionButton
      ref={innerRef}
      // Click invokes toggle to update unique selection and refresh the grid
      onClick={toggle}
      sx={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
        border: 'none',
        background: 'none',
        padding: 0,
        margin: 0,
        font: 'inherit',
        color: 'inherit'
      }}
      buttonProps={{
        type: 'button',
        'data-testid': `unique-cell-${rowIndex}`,
        onKeyDown: (e: any) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(e); } }
      }}
    />
  );
};

// Header component for unique checkbox column moved out of page component
const UniqueHeader: React.FC<any> = (props) => {
  const colDef = props?.column?.getColDef ? props.column.getColDef() : props?.colDef;
  const isAll = colDef?.headerComponentParams?.isAllSelected ? !!colDef.headerComponentParams.isAllSelected() : false;
  const toggleAll = colDef?.headerComponentParams?.toggleAll;
  return (
    <ActionButton
      onClick={() => {
        toggleAll?.(!isAll);
        props.api?.refreshHeader?.();
      }}
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
        height: '100%',
        cursor: 'pointer',
        padding: 0,
        margin: 0,
        boxSizing: 'border-box',
        border: 'none',
        background: 'none',
        font: 'inherit',
        color: 'inherit'
      }}
      buttonProps={{
        type: 'button',
        'data-testid': 'unique-header',
        onKeyDown: (e: any) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            toggleAll?.(!isAll);
            props.api?.refreshHeader?.();
          }
        }
      }}
    />
  );
};

// Helper to compute display value for buddy-like columns (extracted to reduce nesting)
function computeBuddyDisplayValue(data: any, name: string, masters: MasterModel[]) {
  if (!data) return '';
  if (Object.hasOwn(data, name)) return data[name] ?? '';
  if (Object.hasOwn(data, 'buddy')) return data.buddy ?? '';

  const foundKey = Object.keys(data).find((k) => String(k).trim().toLowerCase() === 'buddy' || String(k).trim().toLowerCase() === String(name).trim().toLowerCase());
  let raw = foundKey ? data[foundKey] : undefined;
  if (raw === undefined || raw === null) return '';
  if (raw && typeof raw === 'object') {
    const rr: any = raw;
    if (rr.label) return String(rr.label);
    if (rr.value !== undefined) raw = rr.value;
  }
  const s = String(raw);
  const m = masters.find((mm) => String(mm.id) === s);
  return m ? (m.masterName ?? s) : s;
}

// Small utility to create a debounced function (keeps per-instance timer)
function createDebounced(fn: (...args: any[]) => void, wait = 120) {
  let timer: any = null;
  return (...args: any[]) => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      timer = null;
      try { fn(...args); } catch (e) { /* ignore */ }
    }, wait);
  };
}

// Helper to find a row in a copy by preserved __originalIndex or fallback to rowIndex
function findMatchIndex(copy: any[], data: any, rowIndex: number) {
  return copy.findIndex((r: any, i: number) => {
    if (r && r.__originalIndex !== undefined) return r.__originalIndex === data?.__originalIndex;
    return i === rowIndex;
  });
}

// Factory to produce a setDisplayRows updater that sets the `toggle` value and
// ensures sorted order is preserved after the change.
function makeToggleUpdater(data: any, rowIndex: number, newToggle: boolean) {
  return (prevRows: any[]) => {
    const copy = Array.isArray(prevRows) ? [...prevRows] : [];
    const matchIndex = findMatchIndex(copy, data, rowIndex);
    if (matchIndex === -1) return copy;
    copy[matchIndex] = { ...(copy[matchIndex] ?? {}), toggle: newToggle };
    return sortRowsPreserveOriginalOrder(copy);
  };
}

// Factory to produce a setDisplayRows updater that toggles or sets __uniqueSelected
function makeUniqueToggleUpdater(data: any, rowIndex: number, forced?: boolean) {
  return (prevRows: any[]) => {
    const copy = Array.isArray(prevRows) ? [...prevRows] : [];
    const matchIndex = findMatchIndex(copy, data, rowIndex);
    if (matchIndex === -1) return copy;
    const current = !!copy[matchIndex]?.__uniqueSelected;
    copy[matchIndex] = { ...(copy[matchIndex] ?? {}), __uniqueSelected: typeof forced === 'boolean' ? forced : !current };
    return copy;
  };
}

// Ensure UI displays active (toggle != false) rows first, preserving relative order.
// Ensure UI displays active (toggle != false) rows first, preserving original order.
// Rows are expected to have an internal `__originalIndex` property representing
// their position in the original dataset. If missing, fallback to current order.
function sortRowsPreserveOriginalOrder(rows: any[]) {
  if (!Array.isArray(rows)) return [];
  // stable sort: active first, then by __originalIndex (or current index)
  return [...rows].sort((a, b) => {
    const aInactive = a?.toggle === false ? 1 : 0;
    const bInactive = b?.toggle === false ? 1 : 0;
    if (aInactive !== bInactive) return aInactive - bInactive; // active (0) before inactive (1)

    const ai = a?.__originalIndex;
    const bi = b?.__originalIndex;
    if (ai !== undefined && bi !== undefined) return ai - bi;
    return 0;
  });
}

// Helper to toggle all __uniqueSelected values and refresh grid header
function toggleAllUniqueSelection(setDisplayRows: any, gridRef: any, checked: boolean) {
  if (typeof setDisplayRows !== 'function') {
    try { gridRef?.current?.api?.refreshHeader?.(); } catch (e) {}
    return;
  }
  setDisplayRows((prevRows: any[]) => {
    if (!Array.isArray(prevRows)) return [];
    return prevRows.map((r) => ({ ...(r ?? {}), __uniqueSelected: !!checked }));
  });
  try { gridRef?.current?.api?.refreshHeader?.(); } catch (e) {}
}

// Helper to refresh table data from API while preserving original index mappings
async function refreshTableDataPreservingIndices(
  tableName: string,
  displayRows: any[],
  selectedIdx: number,
  setMasters: React.Dispatch<React.SetStateAction<MasterModel[]>>,
  setDisplayRows: React.Dispatch<React.SetStateAction<any[]>>,
  // Option to request a 20-record page when refreshing (used for transaction group paging)
  options?: { useIndexMapSize?: boolean; preserveUniqueColumn?: boolean; limitTo20?: boolean }
) {
  // Preserve original index mapping before refresh (keyed by id or first unique field)
  const indexMap = new Map<any, number>();
  displayRows.forEach((row: any) => {
    const key = row?.id ?? row?.Id ?? row?.ID ?? Object.values(row || {})[0];
    if (key !== undefined && row?.__originalIndex !== undefined) {
      indexMap.set(String(key), row.__originalIndex);
    }
  });

  // Refresh table data after update. Caller may request a 20-record limit via options.limitTo20
  const result = options?.limitTo20
    ? await fetchTableDataByName(tableName, undefined, 1, 20)
    : await fetchTableDataByName(tableName);
  const mapped = Array.isArray(result.tableData) ? result.tableData.map((r: any, i: number) => {
    // Try to restore original index from saved mapping
    const key = r?.id ?? r?.Id ?? r?.ID ?? Object.values(r || {})[0];
    const savedIndex = indexMap.get(String(key));
    // For new records, use indexMap.size + i if option is set, otherwise just i
    const fallbackIndex = options?.useIndexMapSize ? indexMap.size + i : i;
    return { 
      ...(r ?? {}), 
      __originalIndex: savedIndex ?? fallbackIndex, 
      __uniqueSelected: r?.__uniqueSelected ?? false 
    };
  }) : [];
  const sorted = sortRowsPreserveOriginalOrder(mapped);
  
  setMasters((prev) => {
    const copy = Array.isArray(prev) ? [...prev] : [];
    if (copy[selectedIdx]) {
      const updateData: any = {
        ...copy[selectedIdx],
        tableData: { columns: result.columnNames, rows: mapped }
      };
      // Preserve uniqueColumn if option is set
      if (options?.preserveUniqueColumn) {
        updateData.tableData.uniqueColumn = result.uniqueColumn ?? copy[selectedIdx]?.tableData?.uniqueColumn;
      }
      copy[selectedIdx] = updateData;
    }
    return copy;
  });
  setDisplayRows(sorted);
}

interface Props {
  groupName: string;
}

const beautifyHeader = (s: string) => {
  const src = String(s ?? '');
  const normalized = src.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (normalized === 'percentage') return 'Percentage';
  return src.replace(/_/g, ' ').replace(/\b\w/g, (ch) => ch.toUpperCase());
};
const MasterGroupPage: React.FC<Props> = ({ groupName }) => {
  
  const [masters, setMasters] = useState<MasterModel[]>([]);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const params = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [isSearchActive, setIsSearchActive] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [isImportExportActive, setIsImportExportActive] = useState(false);
  // Add panel open state
  const [isAddPanelOpen, setIsAddPanelOpen] = useState(false);
  // Edit mode state for Add panel
  const [isEditMode, setIsEditMode] = useState(false);
  const [editRow, setEditRow] = useState<any>(null);
  // Whether the Add panel was opened pre-filled from a selected record
  const [isPrefilledAdd, setIsPrefilledAdd] = useState(false);
  const [prefilledRows, setPrefilledRows] = useState<any[]>([]);

  useEffect(() => {
    let mounted = true;
    fetchMastersFromApi()
      .then((res) => {
        if (!mounted) return;
        const filtered = (res ?? []).filter((m) => (m.group ?? '').toLowerCase() === groupName.toLowerCase());
        console.log('[MasterGroupPage] fetchMastersFromApi returned', Array.isArray(res) ? res.length : 0, 'filteredByGroup', String(groupName), 'filteredCount', Array.isArray(filtered) ? filtered.length : 0, 'params.table', params?.table, 'location.search', location.search);
        setMasters(filtered);

        try {
          // Prefer route param (/:table) then fallback to ?table= query param
          const pathTable = params?.table ? decodeURIComponent(String(params.table)) : undefined;
          const queryTable = new URLSearchParams(location.search).get('table') ?? undefined;
          const tableParam = pathTable ?? queryTable;
          if (tableParam) {
            const norm = String(tableParam).trim().toLowerCase();
            const idx = filtered.findIndex((m) => String(m.masterName ?? '').trim().toLowerCase() === norm);
            console.log('[MasterGroupPage] resolved tableParam', tableParam, 'norm', norm, 'foundIdx', idx);
            setSelectedIdx(idx >= 0 ? idx : 0);
          } else {
            console.log('[MasterGroupPage] no tableParam provided, selecting idx 0');
            setSelectedIdx(0);
          }
        } catch (e) {
          setSelectedIdx(0);
        }
      })
      .catch((err) => {
        console.error('Failed to fetch masters for group', groupName, err);
        setMasters([]);
      });
    return () => {
      mounted = false;
    };
  }, [groupName, location.search, params?.table]);

  // Derived selected master
  const selectedMaster = masters[selectedIdx];

  const handleTabClick = useCallback((index: number) => {
    try {
      // Clear the last loaded ref when user switches tabs manually
      lastLoadedMasterRef.current = null;
      setSelectedIdx(index);
      const m = masters[index];
      const groupPath = String(groupName ?? '').trim().toLowerCase().replace(/\s+/g, '-');
      const tableName = m?.masterName ?? '';

      // Compute prefix similarly to HomeContent so navigation keeps app mount path
      const segments = location.pathname.split('/').filter(Boolean);
      const groupIdx = segments.indexOf(groupPath);
      let prefix = '';
      if (groupIdx > 0) {
        prefix = `/${segments.slice(0, groupIdx).join('/')}`;
      } else {
        const homeIdx = segments.indexOf('home');
        prefix = homeIdx > 0 ? `/${segments.slice(0, homeIdx).join('/')}` : '';
      }

      const base = `${prefix}/${groupPath}`;
      if (tableName) {
        navigate(`${base}/${encodeURIComponent(String(tableName))}`);
      } else {
        navigate(base);
      }
    } catch (e) {
      // Clear the last loaded ref when user switches tabs manually
      lastLoadedMasterRef.current = null;
      setSelectedIdx(index);
    }
  }, [masters, groupName, navigate, location.pathname]);

  // Toolbar handlers (no-ops or local handlers)
  const handleSearchClick = () => setIsSearchActive((s) => !s);
  const handleSearchChange = (value: string) => setSearchTerm(value);
  const handleSearchClose = () => setIsSearchActive(false);
  const handleFilterToggle = () => {};
  const handleAddClick = () => {
    // If a row is currently selected (via unique checkbox), open Add prefilled and treat as submit/update.
    const selected = Array.isArray(displayRows) ? displayRows.filter((r: any) => !!r?.__uniqueSelected) : [];
    const selectedRow = selected.length > 0 ? selected[0] : null;
    const prefilled = selected.length > 0;
    setIsEditMode(false);
    setEditRow(selectedRow);
    setPrefilledRows(selected);
    setIsPrefilledAdd(prefilled);
    setIsAddPanelOpen(true);
  };
  const handleImportExportClick = () => setIsImportExportActive(true);
  const handleImportExportClose = () => setIsImportExportActive(false);
  const handleDownload = () => {};
  const handleUpload = () => {};
  const handleRun = () => {};

  // Manage displayed rows locally so actions can modify them
  const [displayRows, setDisplayRows] = useState<any[]>([]);
  // Loading state for API calls
  const [isLoading, setIsLoading] = useState(false);
  // Ref to prevent concurrent fetches and race conditions
  const isFetchingRef = useRef(false);
  // Ref to track the last loaded master to prevent duplicate fetches
  const lastLoadedMasterRef = useRef<string | null>(null);

  // Helper: determine unique column name from master metadata (non-fatal)
  const determineUniqueColumnName = useCallback(async (currentMaster: any) => {
    if (!currentMaster?.id) return null;
    try {
      const masterMeta = await fetchMasterById(String(currentMaster.id));
      const cols = masterMeta?.columnMappings ?? masterMeta?.columns ?? masterMeta?.mastertable_columns ?? [];
      for (const c of cols) {
        const isUnique = Boolean(c?.isUniqueColumn ?? c?.isUnique ?? c?.IsUniqueColumn ?? false);
        if (isUnique) {
          const name = String(c?.columnName ?? c?.name ?? c?.ColumnName ?? '').trim();
          if (name) return name;
        }
      }
    } catch (e) {
      console.error('Failed to load master metadata for unique column detection', e);
    }
    return null;
  }, []);

  // Helper: fetch table data and attach it to the master entry, then update display rows
  const loadTableForMaster = useCallback(async (current: any, idx: number) => {
    // Prevent concurrent fetches for the same table
    const masterKey = `${current.id}_${current.masterName}`;
    console.log('[MasterGroupPage] loadTableForMaster start', { id: current?.id, masterName: current?.masterName, idx, isFetching: isFetchingRef.current, lastLoaded: lastLoadedMasterRef.current });
    if (isFetchingRef.current || lastLoadedMasterRef.current === masterKey) {
      console.log('[MasterGroupPage] skipping loadTableForMaster due to isFetching or lastLoadedMasterRef match', { isFetching: isFetchingRef.current, lastLoadedMasterRef: lastLoadedMasterRef.current, masterKey });
      return;
    }

    isFetchingRef.current = true;
    lastLoadedMasterRef.current = masterKey;
    // mark loading state while fetching table data
    setIsLoading(true);
    try {
      const tableName = current.masterName;
      // Fetch 20 records only for Transaction group; otherwise fetch all records (no paging)
      const isTransactionGroup = String(groupName ?? '').trim().toLowerCase() === 'transaction';
      const result = isTransactionGroup
        ? await fetchTableDataByName(tableName, undefined, 1, 20)
        : await fetchTableDataByName(tableName);
      const uniqueColumnName = await determineUniqueColumnName(current);
      // preserve original ordering by attaching __originalIndex to each row
      const mapped = Array.isArray(result.tableData)
        ? result.tableData.map((r: any, i: number) => ({ ...(r ?? {}), __originalIndex: i, __uniqueSelected: !!r?.__uniqueSelected }))
        : [];

      const sorted = sortRowsPreserveOriginalOrder(mapped);

      setMasters((prev) => {
        const copy = Array.isArray(prev) ? [...prev] : [];
        if (copy[idx]) {
          copy[idx] = {
            ...copy[idx],
            tableData: { columns: result.columnNames, rows: mapped, uniqueColumn: uniqueColumnName }
          };
        }
        return copy;
      });

      setDisplayRows(sorted);
    } finally {
      // clear loading state regardless of success/failure
      setIsLoading(false);
      isFetchingRef.current = false;
    }
  // include groupName because paging behavior depends on the active group
  }, [determineUniqueColumnName, groupName]);

  // Handler invoked by row action renderer to request editing a row
  const handleRowEditRequest = useCallback((row: any, rowIndex?: number) => {
    setEditRow(row ?? null);
    setIsEditMode(true);
    setIsAddPanelOpen(true);
  }, []);

  // Update an existing row on the server and refresh local table data
  const handleUpdateRow = useCallback(async (updatedRow: any) => {
    try {
      const tableName = selectedMaster?.masterName;
      if (!tableName) return false;
      const cols: string[] = selectedMaster?.tableData?.columns ?? [];
      // try to find unique column from metadata
      let uniqueColumn = selectedMaster?.tableData?.uniqueColumn ?? null;
      // Prefer a canonical `id` column when present (even if metadata marks another column as unique)
      const idCol = cols.find((c) => String(c ?? '').trim().toLowerCase() === 'id');
      if (idCol) uniqueColumn = idCol;

      // Build headers in the original column order so hidden `id` stays present in CSV
      const headers = ['_ops', ...cols].join('|');

      const escapeSingleQuotes = (str: string) => String(str ?? '').replace(/'/g, "''");
      const isNumeric = (v: any) => /^[+-]?\d+(?:\.\d+)?$/.test(String(v ?? ''));
      const quoteValue = (v: any) => {
        if (v === undefined || v === null || v === '') return "''";
        if (typeof v === 'boolean') return v ? 'true' : 'false';
        if (isNumeric(v)) return String(v);
        return `'${escapeSingleQuotes(String(v))}'`;
      };

      const rowValues = cols.map((colName) => quoteValue(updatedRow[colName] ?? ''));
      const rowCsv = ['u', ...rowValues].join('|');

      const payload = { tableName: String(tableName), csvData: [headers, rowCsv], hasHeaders: true, uniqueColumn: String(uniqueColumn ?? 'id') };
      try {
        console.log('[MasterGroupPage] update payload:', payload);
      } catch (e) { /* ignore */ }
      const resp = await saveDataApiCall(payload);
      try { console.log('[MasterGroupPage] update response:', resp); } catch (e) { /* ignore */ }

      // Refresh table data while preserving original indices
      // pass limitTo20 when group is 'transaction' to use 20-record paging for transaction groups
      await refreshTableDataPreservingIndices(
        tableName,
        displayRows,
        selectedIdx,
        setMasters,
        setDisplayRows,
        { useIndexMapSize: false, preserveUniqueColumn: true, limitTo20: String(groupName ?? '').trim().toLowerCase() === 'transaction' }
      );
      return true;
    } catch (err) {
      console.error('Failed to update row:', err);
      return false;
    }
  }, [selectedMaster, selectedIdx, groupName]);

  // When the selected master or index changes, dynamically fetch the table columns + rows
  useEffect(() => {
    let mounted = true;
    console.log('[MasterGroupPage] selectedIdx effect run', 'selectedIdx=', selectedIdx, 'masters.length=', Array.isArray(masters) ? masters.length : 0);

    // If no masters loaded, bail out early and ensure loading is cleared
    if (!masters || masters.length === 0) {
      console.log('[MasterGroupPage] aborting selectedIdx effect - masters empty');
      setDisplayRows([]);
      setIsLoading(false);
      return;
    }
    // Current selected master from masters array
    const current = masters[selectedIdx];
    // If selected master is missing, clear loading and bail
    if (!current) {
      console.log('[MasterGroupPage] aborting selectedIdx effect - no current master at selectedIdx', selectedIdx);
      setDisplayRows([]);
      setIsLoading(false);
      return;
    }

    // Generate unique key for current master
    const masterKey = `${current.id}_${current.masterName}`;

    // If tableData already attached to the master, use it and skip fetching to avoid loops
    if (current.tableData && Array.isArray(current.tableData?.columns)) {
      const existingRows = current.tableData?.rows ?? [];
      // ensure original indexes and unique flags exist
      const mapped = Array.isArray(existingRows) ? existingRows.map((r: any, i: number) => ({ ...(r ?? {}), __originalIndex: r?.__originalIndex ?? i, __uniqueSelected: r?.__uniqueSelected ?? false })) : [];
      setDisplayRows(sortRowsPreserveOriginalOrder(mapped));
      // clear loading when using cached tableData
      setIsLoading(false);
      // Update the last loaded ref to match current master
      lastLoadedMasterRef.current = masterKey;
      return () => { mounted = false; };
    }

    // Clear the last loaded ref when switching to a new master that needs loading
    if (lastLoadedMasterRef.current !== masterKey) {
      lastLoadedMasterRef.current = null;
    }

    // Reset display while loading
    setDisplayRows([]);

    (async () => {
      try {
        if (!mounted) return;
        console.log('[MasterGroupPage] about to call loadTableForMaster for selectedIdx', selectedIdx, 'current.masterName', current?.masterName);
        await loadTableForMaster(current, selectedIdx);
      } catch (err) {
        console.error('Failed to load table data for selected master', err);
        if (mounted) {
          // On error, clear display and loading state
          setDisplayRows([]);
          setIsLoading(false);
          isFetchingRef.current = false;
        }
      }
    })();

    // Note: previously we intentionally omitted `masters` from dependencies to avoid
    // frequent re-runs when the large `masters` array was mutated. However, that
    // caused a race when navigation set `selectedIdx` to its default value (0)
    // before `masters` finished loading — the effect would run once with
    // `masters.length === 0` and bail out, and never run again because
    // `selectedIdx` didn't change. To handle that case safely we only depend on
    // `masters.length` (a small primitive) so the effect will re-run once the
    // masters list is populated and still avoid noisy re-renders when rows change.
    return () => { mounted = false; };
  }, [selectedIdx, loadTableForMaster, masters.length]);

  // Add panel behavior moved to AddMasterPanel component
  // Buddy renderer provided by shared utilities

  // grid ref and sizing helpers to avoid horizontal scroll
  const gridRef = useRef<any>(null);
  // Observe the zoom-target for CSS variable changes and reflow AG Grid
  useEffect(() => {
    const el = document.querySelector('.zoom-target');
    if (!el) return;
    // Read the computed --zoom value and call helper to apply explicit widths
    const apply = () => {
      const v = parseFloat(getComputedStyle(el).getPropertyValue('--zoom')) || 1;
      try { applyZoomToAgGrid(gridRef, v); } catch (e) { /* ignore */ }
    };
    apply();
    // MutationObserver that reacts to style/class changes on the zoom target
    const mo = new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (m.type === 'attributes' && (m.attributeName === 'style' || m.attributeName === 'class')) {
          apply();
          break;
        }
      }
    });
    // Observe only style/class attribute changes
    mo.observe(el, { attributes: true, attributeFilter: ['style', 'class'] });
    // Cleanup observer when component unmounts
    return () => mo.disconnect();
  }, [gridRef]);

  // Build column definitions with a leading select column and trailing actions column
  const columnDefs = useMemo(() => {
    const cols = selectedMaster?.tableData?.columns ?? [];
    const normalizeCol = (s: string) => String(s ?? '').toLowerCase().replace(/[^a-z0-9]/g, '');
    const dataCols = Array.isArray(cols)
      ? cols
          .filter((c: string) => {
            const norm = normalizeCol(String(c ?? ''));
            // hide toggle, id and percentage columns from the grid
            return norm !== 'toggle' && norm !== 'id' && norm !== 'percentage';
          })
          .map((c: string, idx: number) => {
          const name = String(c ?? '');
          // If this is the buddy column, give it special presentation
          if (name.trim().toLowerCase() === 'buddy') {
            return {
              field: 'buddy',
              headerName: 'Buddy',
              headerComponent: 'tuningHeader',
              width: 100,
              suppressSizeToFit: true,
              sortable: false,
              filter: false,
              valueGetter: (params: any) => computeBuddyDisplayValue(params?.data ?? {}, name, masters)
            };
          }

          return {
            field: name,
            headerName: beautifyHeader(name),
            headerComponent: 'tuningHeader',
            sortable: true,
            filter: true,
            resizable: true,
            flex: 1,
            valueGetter: (params: any) => {     // For boolean fields, display 'true'/'false' instead of a checkbox (which AG Grid does by default)
              try {
                const raw = params?.data ? params.data[name] : (params?.value ?? undefined);
                if (typeof raw === 'boolean') return String(raw);
                return raw;
              } catch (e) { /* ignore */ }
              return params?.value;
            }
          };
        })
      : [];

    const selectCol = {
      field: 'select',
      headerName: '',
      width: 40,
      suppressSizeToFit: true,
      sortable: false,
      filter: false,
      // Disable the header menu for this serial/select column (no column menu needed).
      suppressHeaderMenuButton: true,
      valueGetter: (params: any) => (params.node?.rowIndex ?? 0) + 1,
      cellStyle: { textAlign: 'center' }
    };
    // unique checkbox column placed to the right of the serial/select column
    // Use the React framework component registered below via frameworkComponents
    const uniqueCellRenderer = 'uniqueCellRenderer';
    const uniqueCol = {
      field: 'unique',
      headerName: '',
      width: 28,
      minWidth: 28,
      maxWidth: 28,
      suppressSizeToFit: true,
      sortable: false,
      filter: false,
      cellRenderer: uniqueCellRenderer,
      cellRendererParams: { setDisplayRows, gridRef },
      cellClassRules: {
        'unique-selected': (params: any) => !!params?.data?.__uniqueSelected
      },
      onCellClicked: (params: any) => {
        const data = params?.data ?? {};
        const rowIndex = params?.node?.rowIndex ?? 0;
        if (typeof setDisplayRows === 'function') {
          setDisplayRows(makeUniqueToggleUpdater(data, rowIndex));
          gridRef.current?.api?.refreshCells?.({ force: true });
        }
      },
      headerComponent: 'uniqueHeader',
      headerComponentParams: {
        isAllSelected: () => Array.isArray(displayRows) && displayRows.length > 0 && displayRows.every((r: any) => !!r.__uniqueSelected),
        toggleAll: (checked: boolean) => {
          toggleAllUniqueSelection(setDisplayRows, gridRef, checked);
        }
      },
      cellStyle: { textAlign: 'center' }
    };
    const actionsCol = {
      field: 'actions',
      headerName: 'Actions',
      width: 160,
      suppressSizeToFit: true,
      cellRenderer: 'rowActionRenderer',
      cellRendererParams: { setDisplayRows, tableName: selectedMaster?.masterName, uniqueColumn: selectedMaster?.tableData?.uniqueColumn ?? null, onEditRequest: handleRowEditRequest },
      sortable: false,
      filter: false
    };

    return [selectCol, uniqueCol, ...dataCols, actionsCol];

  }, [selectedMaster, setDisplayRows, displayRows]);


  const rowData = displayRows;

  // Footer counts (match HomeContent behavior)
  const totalMasters = rowData?.length ?? 0;

  const hasTableColumns = Array.isArray(selectedMaster?.tableData?.columns) && (selectedMaster?.tableData?.columns ?? []).length > 0;

  // Default column def comes from shared GridShared utilities

  const gridOptions = useMemo(() => ({
    headerHeight: 34,
    rowHeight: 30,
    pagination: false,
    suppressRowHoverHighlight: true,
    overlayNoRowsTemplate: '<div style="padding:16px;color:#5B6061;">No records found.</div>',
    // provide tableName and edit handler via AG Grid context so cell renderers always have current value
    context: { tableName: selectedMaster?.masterName ?? null, onEditRequest: handleRowEditRequest }
  }), [selectedMaster?.masterName, handleRowEditRequest]);

  // Provide the same icons used in HomeContent for consistent header icons
  const gridIcons = useMemo(() => createGridIcons(), []);

  

  const frameworkComponents = useMemo(() => ({ tuningHeader: TuningHeader, uniqueHeader: UniqueHeader, uniqueCellRenderer: UniqueCellRendererComponent }), [TuningHeader]);


  const onGridReady = useCallback(() => {
    gridRef.current?.api?.sizeColumnsToFit?.();
  }, []);

  useEffect(() => {
    const resizeHandler = () => {
      gridRef.current?.api?.sizeColumnsToFit?.();
    };

    const debounced = createDebounced(resizeHandler, 120);

    window.addEventListener('resize', debounced);
    // try sizing when data/columns change
    gridRef.current?.api?.sizeColumnsToFit?.();

    return () => window.removeEventListener('resize', debounced);
  }, [columnDefs, rowData]);

  // Reuse module-level `RowActionRenderer` (defined above) to avoid nested component definition
  const components = useMemo(() => ({ rowActionRenderer: RowActionRenderer }), []);


  // use shared row style provider
  // Replace nested ternary with an explicit conditional rendering variable
  let content: React.ReactNode;
  if (isLoading) {
    content = <CircularLoader variant="content" />;
  } else if (hasTableColumns) {
    content = (
      <AgGridShell
        // Pass gridRef so parent can access AG Grid API for sizing and updates
        gridRef={gridRef}
        onGridReady={onGridReady}
        rowData={rowData}
        columnDefs={columnDefs}
        defaultColDef={defaultColDef}
        gridOptions={{ ...gridOptions, icons: gridIcons }}
        frameworkComponents={frameworkComponents}
        components={components}
        getRowStyle={getDefaultRowStyle}
        rowHeight={30}
        headerHeight={34}
        isDraggable={false}
      />
    );
  } else {
    content = <NoResultsFound message="No Results Found" height="300px" />;
  }

  return (
    <Box sx={{ position: 'relative', width: '100%', height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Subtabs: master names for this group - reuse Home tab styles */}
      <Box sx={{ ...masterHomeStyles.navigationBar, overflowX: 'auto' }}>
        <Box sx={masterHomeStyles.navigationLeft}>
          <Box sx={masterHomeStyles.tabContainer}>
            {masters.map((m, idx) => (
              <Box
                key={m.id}
                sx={createTabStyles(selectedIdx === idx, idx === 0 ? '-18px' : '20px')}
                onClick={() => handleTabClick(idx)}
              >
                {m.masterName}
              </Box>
            ))}
          </Box>
        </Box>
      </Box>

      {/* ListToolbar placed below subtabs */}
      <Box sx={{ px: 1 }}>
        <ListToolbar
          onSearchClick={handleSearchClick}
          onFilterToggle={handleFilterToggle}
          onAddClick={handleAddClick}
          showImportExport
          showRun
          onImportExportClick={handleImportExportClick}
          onImportExportClose={handleImportExportClose}
          isImportExportActive={isImportExportActive}
          onDownloadClick={handleDownload}
          onUploadClick={handleUpload}
          onRunClick={handleRun}
          isSearchActive={isSearchActive}
          onSearchChange={handleSearchChange}
          searchValue={searchTerm}
          onSearchClose={handleSearchClose}
          filterPosition="left"
        />
      </Box>


      <Box className="zoom-target" sx={{ flex: 1, minHeight: 0, px: 0, pb: 0, overflow: 'auto', position: 'relative' }}>
        {/* zoom-target container; `content` handles loader, grid, or NoResultsFound */}
        {content}
      </Box>

      <Box sx={{ flex: '0 0 auto' }}>
        <Footer count={totalMasters} label="Total" rightComposer onRefresh={() => console.log('Footer refresh clicked')} initialZoom={100} />
      </Box>
      <AddMasterPanel
        isOpen={isAddPanelOpen}
        onClose={() => { setIsAddPanelOpen(false); setIsEditMode(false); setEditRow(null); setIsPrefilledAdd(false); setPrefilledRows([]); }}
        selectedMaster={selectedMaster}
        masters={masters}
        isEditMode={isEditMode}
        editRow={editRow}
        isPrefilledAdd={isPrefilledAdd}
        prefilledRows={prefilledRows}
        onUpdateRow={handleUpdateRow}
        onAddRow={async (_newRow: any) => {
          try {
            const tableName = selectedMaster?.masterName;
            if (!tableName) return;
            
            // Refresh table data while preserving original indices
            // Options:
            // - useIndexMapSize: when true, new records receive __originalIndex = indexMap.size + i
            //   so appended rows preserve ordering after the existing index map instead of resetting indices.
            // - preserveUniqueColumn: when true, preserves previously-detected `uniqueColumn` on the master
            //   instead of overwriting it with the API response's value.
            // - limitTo20: when true, request only the first 20 records (used for 'transaction' group paging).
            await refreshTableDataPreservingIndices(
              tableName,
              displayRows,
              selectedIdx,
              setMasters,
              setDisplayRows,
              {
                useIndexMapSize: true,
                preserveUniqueColumn: false,
                limitTo20: String(groupName ?? '').trim().toLowerCase() === 'transaction'
              }
            );
          } catch (err) {
            console.error('Failed to refresh table after add', err);
          }
        }}
      />
    </Box>
  );
};

export default MasterGroupPage;

// Test-only named exports to allow thorough unit testing of internal helpers.
// These do not alter runtime behavior or UI/UX.
export {
  computeBuddyDisplayValue,
  createDebounced,
  findMatchIndex,
  makeToggleUpdater,
  makeUniqueToggleUpdater,
  sortRowsPreserveOriginalOrder,
  toggleAllUniqueSelection,
  refreshTableDataPreservingIndices,
  beautifyHeader
  , RowActionRenderer, UniqueCellRendererComponent, UniqueHeader
};
