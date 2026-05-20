import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Box, Typography, RadioGroup, FormControlLabel, InputAdornment, IconButton } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { Edit, Add, TrashCan } from '@carbon/icons-react';
import CustomRadio from 'commonApp/CustomRadio';
import CustomCheckbox from 'commonApp/CustomCheckbox';
import SelectField from 'commonApp/SelectField';
// Added TextField to support transactional Source Column input
import TextField from 'commonApp/TextField';
// Added ActionButton to render compact action-style buttons in column rows
import ActionButton from 'commonApp/ActionButton';
// Added CustomTooltip to wrap delete button with tooltip and accessibility text
import CustomTooltip from 'commonApp/CustomTooltip';
import FormHeader from 'commonApp/FormHeader';
import ConditionalField from 'commonApp/ConditionalField';
import NotificationAlert from 'commonApp/NotificationAlert';
// Added CircularLoader to display loading state during data fetch
import CircularLoader from 'commonApp/CircularLoader';
import { entitySetupStyles } from '../../../../entitySetup-app/src/styles/entitySetup.styles';
import { fetchSystemMethods } from '../../services/systemMethodService';
import { fetchDataTypes } from '../../services/dataTypeService';
import { fetchSystemGroups } from '../../services/systemGroupService';
import masterTableSaveService from '../../services/masterTableSaveService';
import masterTableUpdateService from '../../services/masterTableUpdateService';
import { fetchMasterById } from '../../services/masterFetchService';
import { fetchTableDataByName } from '../../services/dynamicTableService';
import { getMasterTables, getTablesSchema } from '../../services/tableSchemaService';
import SelectColumnModal from '../../components/SelectColumnModal';

// Shared types and helpers extracted to module scope to reduce component complexity
type ColumnRow = {
  id: string;
  dbId?: string;
  columnName: string;
  dataIngestionMethod: string;
  dataSource: string;
  uniqueColumn: boolean;
  permissionFilter: boolean;
  originalColumnMappingType?: string;
};

const generateRowId = (() => {
  let counter = 0;
  return () => {
    try {
      if (typeof crypto !== 'undefined' && (crypto as any).randomUUID) {
        return `${Date.now()}-${(crypto as any).randomUUID().replace(/-/g, '').slice(0, 7)}`;
      }
      if (typeof crypto !== 'undefined' && (crypto as any).getRandomValues) {
        const arr = new Uint8Array(7);
        (crypto as any).getRandomValues(arr);
        const s = Array.from(arr).map(n => (n % 36).toString(36)).join('').slice(0, 7);
        return `${Date.now()}-${s}`;
      }
    } catch (e) {
      // ignore and fallback
    }
    counter += 1;
    return `${Date.now()}-c${counter}`;
  };
})();

const createEmptyRow = (): ColumnRow => ({
  id: generateRowId(),
  dbId: undefined,
  columnName: '',
  dataIngestionMethod: '',
  dataSource: '',
  uniqueColumn: false,
  permissionFilter: false,
  originalColumnMappingType: undefined,
});

const MANUAL_DATA_TYPES = [
  'Integer (INT)',
  'Decimal / Numeric (DECIMAL, NUMERIC)',
  'Floating Point (FLOAT, DOUBLE)',
  'String / Text (CHAR, VARCHAR, TEXT)',
  'Boolean',
  'Date',
  'Time',
  'Date & Time (DATETIME, TIMESTAMP)',
  'Enumeration (ENUM)',
  'JSON (JSON, JSONB)',
  'Binary (BLOB, BYTEA)',
  'UUID',
];

const areColumnsEqual = (cols1: ColumnRow[], cols2: ColumnRow[]): boolean => {
  if (cols1.length !== cols2.length) return false;
  return cols1.every((col, idx) => {
    const col2 = cols2[idx];
    return (
      col.columnName === col2.columnName &&
      col.dataIngestionMethod === col2.dataIngestionMethod &&
      col.dataSource === col2.dataSource &&
      col.uniqueColumn === col2.uniqueColumn &&
      col.permissionFilter === col2.permissionFilter
    );
  });
};

// Small helpers extracted to reduce cognitive complexity of the mapping builder
const isIdName = (name?: string) => String(name ?? '').trim().toLowerCase() === 'id';

// Create a server-managed Id column mapping; include unique/permission flags when requested.
const createIdMapping = (includeUniqueAndPermission: boolean) => {
  const idMap: any = {
    columnName: 'Id',
    dataType: 'SERIAL',
    isNullable: false,
    isPrimaryKey: true,
    transformExpression: null,
    columnMappingType: 'Auto',
    sourceColumn: null,
  };
  if (includeUniqueAndPermission) {
    idMap.isUniqueColumn = false;
    idMap.enablePermissionFilter = true;
  }
  return idMap;
};

// Determine whether a given ingestion method represents manual entry.
const determineIsManual = (method?: string) => {
  const methodLabel = String(method ?? '').toLowerCase();
  return !methodLabel || methodLabel.includes('enter') || methodLabel.includes('manual');
};

/**
 * Build the columnMappings payload for create flows, inserting an Id mapping if missing.
 *
 * @param cols - Array of ColumnRow objects representing the UI rows to convert.
 * @param dataTypeLabelToKey - Map from displayed data type label to API data type key.
 * @param labelToKey - Map from ingestion method label to the corresponding API key.
 * @param hideUniqueAndPermission - When true, omit `isUniqueColumn` and `enablePermissionFilter` flags from mappings.
 */
const buildColumnMappingsForCreate = (
  cols: ColumnRow[],
  dataTypeLabelToKey: Record<string, string>,
  labelToKey: Record<string, string>,
  hideUniqueAndPermission: boolean = false
) => {
  const mappings: any[] = [];

  // Ensure server-managed Id exists at the start when the user did not supply it
  const hasIdColumn = cols.some((c) => isIdName(c.columnName));
  if (!hasIdColumn) mappings.push(createIdMapping(!hideUniqueAndPermission));

  const buildForColumn = (c: ColumnRow) => {
    // Normalize the column name and short-circuit for system 'Id' columns.
    const colName = String(c.columnName).trim();
    // For an 'Id' column, return a server-managed Id mapping (include flags).
    if (isIdName(colName)) return createIdMapping(true);

    // Decide whether this column uses manual entry or a reference mapping.
    const isManual = determineIsManual(c.dataIngestionMethod);

    // For manual methods, map the displayed data type label back to its key;
    // for reference mappings default to a 'string' data type on create.
    const dataTypeVal = isManual ? (dataTypeLabelToKey[c.dataSource] ?? c.dataSource) : 'string';

    // Determine the mapping type: convert label -> key for manual methods,
    // otherwise mark as a ReferenceTable mapping.
    const columnMappingTypeVal = isManual
      ? (labelToKey[c.dataIngestionMethod] ?? c.dataIngestionMethod ?? null)
      : 'ReferenceTable';

    // Only set sourceColumn for non-manual (reference) mappings when provided.
    const sourceColumnVal = !isManual && c.dataSource ? c.dataSource : null;
    // For manual columns respect the user's Unique checkbox; for references
    // default to unique to preserve expected behaviour.
    const isUnique = isManual ? !!c.uniqueColumn : true;

    // Compose the mapping object; include unique/permission flags unless hidden.
    const mapObj: any = {
      columnName: colName,
      dataType: dataTypeVal ?? 'string',
      isNullable: true,
      isPrimaryKey: false,
      transformExpression: null,
      columnMappingType: columnMappingTypeVal,
      sourceColumn: sourceColumnVal,
    };
    // Include unique/permission flags unless the caller requested they be hidden.
    // - `isUniqueColumn` reflects the user's choice for manual columns (or the
    //   default for reference mappings) and controls uniqueness constraints.
    // - `enablePermissionFilter` is enabled when visible to allow row-level
    //   permission filtering on the column.
    if (!hideUniqueAndPermission) {
      mapObj.isUniqueColumn = isUnique;
      mapObj.enablePermissionFilter = true;
    }
    // Return the constructed mapping object for this column to be included
    // in the final payload (flags omitted when requested).
    return mapObj;
  };

  // Remove empty rows and transform each valid ColumnRow into a mapping object.
  const entries = cols
    .filter((c) => c && String(c.columnName || '').trim())
    .map(buildForColumn);

  // Append the built column mapping entries to the final mappings array.
  mappings.push(...entries);
  return mappings;
};

const buildColumnBase = (c: ColumnRow, dataTypeLabelToKey: Record<string, string>) => {
  const isManual = !c.dataIngestionMethod || String(c.dataIngestionMethod).toLowerCase().includes('enter');

  const dataType = isManual
    ? (dataTypeLabelToKey[c.dataSource] ?? c.dataSource)
    : 'string';

  const base: any = {
    columnName: c.columnName,
    dataType,
    isNullable: true,
    isPrimaryKey: false,
    isUniqueColumn: c.uniqueColumn,
    transformExpression: null,
    enablePermissionFilter: c.permissionFilter ?? true,
  };
  return { base, isManual };
};

// Helper that builds the payload used for update (edit) flows.
const buildUpdatePayload = (
  editId: string,
  formData: {
    name: string;
    group: string;
    masterType: 'Independent' | 'Dependent';
    enableBuddy: boolean;
  },
  columnData: {
    columns: ColumnRow[];
    initialColumns: ColumnRow[];
  },
  mappings: {
    labelToKey: Record<string, string>;
    dataTypeLabelToKey: Record<string, string>;
  }
  ,
  // When true, exclude unique/permission flags from the update payload.
  // Used for transactional flows where those UI flags should not be sent.
  hideUniqueAndPermission: boolean = false
) => {
  const { name, group, masterType, enableBuddy } = formData;
  const { columns, initialColumns } = columnData;
  const { labelToKey, dataTypeLabelToKey } = mappings;
  const columnsPayload: any[] = columns.map((c) => {
    const { base, isManual } = buildColumnBase(c, dataTypeLabelToKey);
    // When `hideUniqueAndPermission` is true (e.g. transactional flows),
    // remove UI-only unique/permission properties from the column base so
    // they are not included in the update payload sent to the server.
    if (hideUniqueAndPermission) {
      delete base.isUniqueColumn;
      delete base.enablePermissionFilter;
    }

    const col: any = {
      ...(c.dbId ? { id: c.dbId } : {}),
      createdBy: null,
      createdDate: null,
      updatedBy: null,
      updatedDate: new Date().toISOString(),
      masterTableId: editId,
      ...base,
    };

    if (c.dataIngestionMethod?.trim()) {
      col.columnMappingType = labelToKey[c.dataIngestionMethod] ?? c.dataIngestionMethod;
    } else if (c.originalColumnMappingType) {
      col.columnMappingType = c.originalColumnMappingType;
    } else {
      col.columnMappingType = null;
    }

    col.sourceColumn = !isManual && c.dataSource ? c.dataSource : null;

    return col;
  });

  // Detect deleted DB ids and append delete ops
  const initialDbIds = initialColumns.map(ic => ic.dbId).filter((id): id is string => !!id);
  const currentDbIds = columns.map(c => c.dbId).filter((id): id is string => !!id);
  const deletedIds = initialDbIds.filter(id => !currentDbIds.includes(id));
  deletedIds.forEach((delId) => {
    columnsPayload.push({ id: delId, mastertableId: editId, _op: 'd' });
  });

  const updatePayload = {
    id: editId,
    createdBy: null,
    createdDate: null,
    updatedBy: null,
    updatedDate: new Date().toISOString(),
    sourceDatabaseId: '019c70cd-3655-78b1-a6b5-81a6bbcb02b7',
    tableName: name,
    groupName: group,
    isDependentMaster: masterType !== 'Independent',
    enableBuddy,
    isActive: true,
    isUsed: true,
    columns: columnsPayload,
    importSqlQuery: null,
  };

  return updatePayload;
};

// Helper to check if a value indicates predefined status
const checkIsPredefined = (value: any): boolean => {
  if (value === true) return true;
  if (typeof value === 'string' && value.toLowerCase() === 'true') return true;
  return false;
};

// Helper to transform column mappings from API format to UI format
const transformColumnMappings = (
  columnMappings: any[],
  keyToLabel: Record<string, string>,
  dataTypeKeyToLabel: Record<string, string>
): ColumnRow[] => {
  return columnMappings.map((col: any) => {
    const mappingTypeKey = col.columnMappingType || '';
    const mappingTypeLabel = keyToLabel[mappingTypeKey] || mappingTypeKey;
    const isManual = mappingTypeLabel.toLowerCase().includes('enter') || mappingTypeKey.toLowerCase() === 'manual';
    
    let dataSourceValue = '';
    if (isManual) {
      const dataTypeKey = col.dataType || '';
      dataSourceValue = dataTypeKeyToLabel[dataTypeKey] || dataTypeKey;
    } else {
      dataSourceValue = col.sourceColumn || dataTypeKeyToLabel[col.dataType] || col.dataType || '';
    }
    
    return {
      id: generateRowId(),
      dbId: col.id ?? col.Id ?? undefined,
      columnName: col.columnName || '',
      dataIngestionMethod: mappingTypeLabel,
      dataSource: dataSourceValue,
      uniqueColumn: col.isUniqueColumn || false,
      permissionFilter: col.enablePermissionFilter || false,
      originalColumnMappingType: mappingTypeKey || undefined,
    };
  });
};

interface AddNewMasterProps {
  editId?: string;
  duplicateMode?: boolean;
}

// Helper to execute the save operation (create or update)
const executeSaveOperation = async (params: {
  isEditMode: boolean;
  editId?: string;
  name: string;
  group: string;
  masterType: 'Independent' | 'Dependent';
  enableBuddy: boolean;
  columns: ColumnRow[];
  initialColumns: ColumnRow[];
  systemMethods: Array<{ id: string; key: string; label: string }>;
  dataTypes: Array<{ id: string; key: string; label: string }>;
  // When true (creating or duplicating a Transaction Master) force dependent master
  isTransactionalAdd?: boolean;
  // Covers both add and duplicate transactional flows in the UI
  isTransactionalForm?: boolean;
}) => {
  // Destructured parameters from `params`:
  // - `isEditMode`: whether this is an edit (true) or create/duplicate (false).
  // - `editId`: the id of the master being edited (when editing).
  // - `name`, `group`, `masterType`, `enableBuddy`: master metadata from the form.
  // - `columns`, `initialColumns`: current UI rows and the originally loaded rows (for diff/delete detection).
  // - `systemMethods`, `dataTypes`: lookup arrays used to map labels back to API keys.
  // - `isTransactionalAdd`: when true (transactional create/duplicate), force transactional behavior in payload.
  // - `isTransactionalForm`: true for transactional add/duplicate forms which alter validation/UI and payload flags.
  const { isEditMode, editId, name, group, masterType, enableBuddy, columns, initialColumns, systemMethods, dataTypes, isTransactionalAdd = false, isTransactionalForm = false } = params;
  const labelToKey = Object.fromEntries(systemMethods.map((m) => [m.label, m.key]));
  const dataTypeLabelToKey = Object.fromEntries(dataTypes.map((d) => [d.label, d.key]));

  if (isEditMode && editId) {
    const updatePayload = buildUpdatePayload(
      editId,
      { name, group, masterType, enableBuddy },
      { columns, initialColumns },
      { labelToKey, dataTypeLabelToKey },
      /* hideUniqueAndPermission */ (isTransactionalForm || isTransactionalAdd)
    );
    return masterTableUpdateService.saveMasterAndColumns(updatePayload);
  }

  // Build the column mappings payload from the current UI rows.
  // The final boolean argument forces transactional behaviour when true:
  // - `isTransactionalForm` covers add/duplicate transactional forms in the UI
  // - `isTransactionalAdd` covers transactional add flows specifically
  // When transactional behaviour is enabled, unique/permission flags are hidden
  // from the payload (see `hideUniqueAndPermission` handling inside the builder).
  const columnMappings: any[] = buildColumnMappingsForCreate(columns, dataTypeLabelToKey, labelToKey, (isTransactionalForm || isTransactionalAdd));
  const payload = {
    sourceDatabaseId: '019c70cd-3655-78b1-a6b5-81a6bbcb02b7',
    tableName: name,
    // For transactional forms (add or duplicate), force the groupName to the canonical 'Transaction'
    groupName: isTransactionalForm || isTransactionalAdd ? 'Transaction' : group,
    // For transaction masters, always send dependent=true. Otherwise use radio selection.
    isDependentMaster: (isTransactionalForm || isTransactionalAdd) ? true : (masterType !== 'Independent'),
    enableBuddy,
    columnMappings,
    importSqlQuery: null,
  };
  return masterTableSaveService.saveMasterTableConfiguration(payload);
};

// Helper to parse existing data source value into table and column
const parseDataSource = (dataSource: string) => {
  let initTable: string | undefined = undefined;
  let initColumn: string | undefined = undefined;
  if (dataSource) {
    const dotIndex = dataSource.indexOf('.');
    if (dotIndex > -1) {
      initTable = dataSource.substring(0, dotIndex);
      initColumn = dataSource.substring(dotIndex + 1);
    } else {
      initTable = dataSource;
    }
  }
  return { initTable, initColumn };
};

// Helper to process raw fetched master data
const processFetchedMasterData = (params: {
  rawData: any;
  systemMethods: Array<{ id: string; key: string; label: string }>;
  dataTypes: Array<{ id: string; key: string; label: string }>;
  isDuplicateMode: boolean;
  currentIsPredefined: boolean;
}) => {
  const { rawData, systemMethods, dataTypes, isDuplicateMode, currentIsPredefined } = params;
  
  const keyToLabel = Object.fromEntries(systemMethods.map((m) => [m.key, m.label]));
  const dataTypeKeyToLabel = dataTypes.length > 0 
    ? Object.fromEntries(dataTypes.map((d) => [d.key, d.label])) 
    : {};

  const fetchedName = rawData.tableName || '';
  const fetchedGroup = rawData.groupName || '';
  const fetchedMasterType: 'Independent' | 'Dependent' = rawData.isDependentMaster ? 'Dependent' : 'Independent';
  const fetchedEnableBuddy = rawData.enableBuddy || false;
  const fetchedIsPredefined = checkIsPredefined(rawData.isPredefined) || 
                               checkIsPredefined(rawData.IsPredefined);
  
  // Derive UI rows from API column mappings; fall back to a single empty row.
  // Protects the editor when `rawData.columnMappings` is missing or malformed.
  let mappedColumns = rawData.columnMappings && Array.isArray(rawData.columnMappings) && rawData.columnMappings.length > 0
    ? transformColumnMappings(rawData.columnMappings, keyToLabel, dataTypeKeyToLabel)
    : [createEmptyRow()];
  
  // When duplicating a master, remove the original system 'Id' column.
  // The duplicated master receives a new server-managed Id; do not expose it.
  if (isDuplicateMode) {
    mappedColumns = mappedColumns.filter(col => 
      String(col.columnName ?? '').trim().toLowerCase() !== 'id'
    );
    // If no columns remain after filtering, provide a single empty row so the
    // UI still renders a usable editor for the user.
    if (mappedColumns.length === 0) {
      mappedColumns = [createEmptyRow()];
    }
  }

  return {
    name: isDuplicateMode ? '' : fetchedName,
    originalMasterName: fetchedName,
    group: fetchedGroup,
    masterType: fetchedMasterType,
    enableBuddy: fetchedEnableBuddy,
    isPredefined: currentIsPredefined === false && fetchedIsPredefined === true ? fetchedIsPredefined : currentIsPredefined,
    columns: mappedColumns,
    initialName: isDuplicateMode ? '' : fetchedName,
    initialGroup: fetchedGroup,
    initialMasterType: fetchedMasterType,
    initialEnableBuddy: fetchedEnableBuddy,
    initialColumns: mappedColumns,
  };
};

// Helper to clean invalid column selections when master type changes
const cleanInvalidColumnSelections = (params: {
  columns: ColumnRow[];
  validOptions: string[];
}) => {
  const { columns, validOptions } = params;
  return columns.map(r => {
    const isSystemColumn = 
      String(r.columnName ?? '').trim().toLowerCase() === 'id' ||
      String(r.dataIngestionMethod ?? '').trim().toLowerCase() === 'auto' ||
      r.originalColumnMappingType?.toLowerCase() === 'auto';
    
    if (isSystemColumn) return r;
    if (validOptions.includes(r.dataIngestionMethod)) return r;
    return { ...r, dataIngestionMethod: '' };
  });
};

// Helper to check if current route is transactional
const checkIsTransactionalRoute = (pathname: string): boolean => {
  const segments = (pathname || '').split('/').filter(Boolean);
  return segments.some(s => s === 'transaction-master' || s === 'transactional');
};

// Helper to determine component mode flags
const determineComponentModes = (params: {
  editId?: string;
  duplicateMode?: boolean;
  pathname: string;
}) => {
  const { editId, duplicateMode, pathname } = params;
  
  const isEditMode = Boolean(editId) && !duplicateMode;
  const isDuplicateMode = Boolean(editId) && Boolean(duplicateMode);
  const isTransactionalEdit = checkIsTransactionalRoute(pathname);
  const isTransactionalAdd = !isEditMode && !isDuplicateMode && isTransactionalEdit;
  const isTransactionalForm = isTransactionalEdit;
  
  return {
    isEditMode,
    isDuplicateMode,
    isTransactionalEdit,
    isTransactionalAdd,
    isTransactionalForm,
  };
};

// Helper factory to create master table column loader
const createMasterColumnLoader = (mastersList: any[]) => async (tableName: string) => {
  const master = mastersList.find((m: any) => String((m.tableName ?? m.table ?? '')).toLowerCase() === String(tableName).toLowerCase());
  if (master && Array.isArray(master.columnMappings) && master.columnMappings.length > 0) {
    const cols = master.columnMappings.map((cm: any) => cm.columnName ?? cm.name ?? '').filter(Boolean);
    if (cols.length > 0) return cols;
  }

  try {
    const possibleId = master?.id ?? master?.Id ?? master?.masterTableId ?? master?.MasterTableId ?? master?.tableId ?? undefined;
    if (possibleId) {
      try {
        const fresh = await fetchMasterById(String(possibleId));
        if (fresh && Array.isArray(fresh.columnMappings) && fresh.columnMappings.length > 0) {
          return fresh.columnMappings.map((cm: any) => cm.columnName ?? cm.name ?? '').filter(Boolean);
        }
      } catch (err) {
        // ignore and fallback below
      }
    }
    const result = await fetchTableDataByName(tableName);
    return result?.columnNames ?? [];
  } catch (e) {
    return [];
  }
};

// Helper factory to create existing table column loader
const createExistingTableColumnLoader = (tablesList: any[]) => async (tableName: string) => {
  const tbl = tablesList.find((t: any) => String(t.name ?? '').toLowerCase() === String(tableName).toLowerCase());
  if (tbl && Array.isArray(tbl.columns)) return tbl.columns.map((c: any) => String(c.name ?? c.column ?? '')).filter(Boolean);
  return [];
};

// Helper factory to create fallback column loader
const createFallbackColumnLoader = () => async (tableName: string) => {
  try {
    const result = await fetchTableDataByName(tableName);
    return result?.columnNames ?? [];
  } catch (e) {
    return [];
  }
};

// Helper to load table options based on data ingestion method
const loadTableOptionsByMethod = async (methodLabel: string) => {
  let names: string[] = [];
  let loader: ((tableName: string) => Promise<string[]>) | undefined = undefined;

  try {
    if (methodLabel.includes('connect') && methodLabel.includes('master')) {
      const masters = await getMasterTables();
      names = masters.map((m: any) => String(m.tableName ?? m.table ?? '')).filter(Boolean);
      loader = createMasterColumnLoader(masters);
    } else if (methodLabel.includes('connect') && methodLabel.includes('existing')) {
      const tablesData = await getTablesSchema();
      names = tablesData.map((t: any) => String(t.name ?? t.tableName ?? '')).filter(Boolean);
      loader = createExistingTableColumnLoader(tablesData);
    } else {
      names = [];
      loader = createFallbackColumnLoader();
    }
  } catch (e) {
    names = [];
    loader = async () => [];
  }

  return { names, loader };
};

// Extracted helper to compute whether the form is modified to reduce component complexity
const computeIsFormModified = (args: {
  modeEdit: boolean;
  modeDuplicate: boolean;
  transactionalEdit: boolean;
  name: string;
  initialName: string;
  group: string;
  initialGroup: string;
  masterType: 'Independent' | 'Dependent';
  initialMasterType: 'Independent' | 'Dependent';
  enableBuddy: boolean;
  initialEnableBuddy: boolean;
  columns: ColumnRow[];
  initialColumns: ColumnRow[];
}) => {
  const {
    modeEdit,
    modeDuplicate,
    transactionalEdit,
    name,
    initialName,
    group,
    initialGroup,
    masterType,
    initialMasterType,
    enableBuddy,
    initialEnableBuddy,
    columns,
    initialColumns,
  } = args;

  // Edit/Duplicate mode: only consider form modified after initial values loaded
  if (modeEdit || modeDuplicate) {
    if (!initialColumns || initialColumns.length === 0) return false;

    const basicFieldsChanged = (
      name !== initialName ||
      enableBuddy !== initialEnableBuddy ||
      !areColumnsEqual(columns, initialColumns)
    );

    const groupOrTypeChanged = (group !== initialGroup) || (masterType !== initialMasterType);

    // When doing a transactional edit we intentionally ignore group/masterType changes
    const shouldConsiderGroupAndType = !(modeEdit && transactionalEdit);

    return basicFieldsChanged || (shouldConsiderGroupAndType && groupOrTypeChanged);
  }

  // Add mode: check if any field filled or if additional columns were added
  const anyColumnPopulated = columns.some(c => !!(c.columnName || c.dataIngestionMethod || c.dataSource || c.uniqueColumn || c.permissionFilter));
  return Boolean(name || group || enableBuddy || columns.length > 1 || anyColumnPopulated);
};

const AddNewMaster: React.FC<AddNewMasterProps> = ({ editId, duplicateMode }) => {
  const [isLoadingData, setIsLoadingData] = React.useState<boolean>(false);
  const [masterType, setMasterType] = React.useState<'Independent' | 'Dependent'>('Independent');
  const [name, setName] = React.useState<string>('');
  const [group, setGroup] = React.useState<string>('');
  const [enableBuddy, setEnableBuddy] = React.useState<boolean>(false);
  const [isSaveLoading, setIsSaveLoading] = React.useState<boolean>(false);
  
  // Store initial form values for edit mode comparison
  const [initialMasterType, setInitialMasterType] = React.useState<'Independent' | 'Dependent'>('Independent');
  const [initialName, setInitialName] = React.useState<string>('');
  const [initialGroup, setInitialGroup] = React.useState<string>('');
  const [initialEnableBuddy, setInitialEnableBuddy] = React.useState<boolean>(false);
  const [initialColumns, setInitialColumns] = React.useState<ColumnRow[]>([]);
  // Keep original master name (used for Duplicate page heading)
  const [originalMasterName, setOriginalMasterName] = React.useState<string>('');
  // Track if master is predefined (system-created, should not allow column deletion)
  const [isPredefined, setIsPredefined] = React.useState<boolean>(false);
  
  // Notification states for save success/error
  const [saveNotificationOpen, setSaveNotificationOpen] = React.useState<boolean>(false);
  const [saveNotificationMessage, setSaveNotificationMessage] = React.useState<string>('');
  const [saveNotificationVariant, setSaveNotificationVariant] = React.useState<'success' | 'error'>('success');
  const navigate = useNavigate();
  const location = useLocation();
  
  // Determine component modes using helper function to reduce complexity
  const {
    isEditMode,
    isDuplicateMode,
    isTransactionalEdit,
    isTransactionalAdd,
    isTransactionalForm,
  } = React.useMemo(
    () => determineComponentModes({ editId, duplicateMode, pathname: location.pathname }),
    [editId, duplicateMode, location.pathname]
  );

  // When adding a Transaction master, default the master type to Dependent
  React.useEffect(() => {
    // If this is the transaction Add flow, switch default master type to Dependent
    if (isTransactionalAdd) {
      setMasterType('Dependent');
    }
  }, [isTransactionalAdd]);
  

  const [columns, setColumns] = React.useState<ColumnRow[]>([createEmptyRow()]);

  // Index of the first visible column after excluding the hidden server-managed 'Id' column
  const firstVisibleIdx = React.useMemo(() => {
    return columns.findIndex((r) => !(isEditMode && String(r.columnName ?? '').trim().toLowerCase() === 'id'));
  }, [columns, isEditMode]);

  // State for Select Column modal (used when Data Ingestion is a "connect" action)
  const [isSelectColumnOpen, setIsSelectColumnOpen] = React.useState(false);
  const [selectColumnTargetIdx, setSelectColumnTargetIdx] = React.useState<number | null>(null);
  const [tableOptions, setTableOptions] = React.useState<string[]>([]);
  const [loadingTableOptions, setLoadingTableOptions] = React.useState(false);
  const [modalLoadColumns, setModalLoadColumns] = React.useState<((tableName: string) => Promise<string[]>) | undefined>(undefined);
  const [lastLoadedMethod, setLastLoadedMethod] = React.useState<string | null>(null);
  const [modalAnchorEl, setModalAnchorEl] = React.useState<HTMLElement | null>(null);
  // Optional initial values for the modal when editing an existing selection
  const [modalInitialTable, setModalInitialTable] = React.useState<string | undefined>(undefined);
  const [modalInitialColumn, setModalInitialColumn] = React.useState<string | undefined>(undefined);

  const openSelectColumnModal = async (idx: number, anchor?: HTMLElement | null) => {
    setSelectColumnTargetIdx(idx);
    const existing = String(columns[idx]?.dataSource ?? '');
    const { initTable, initColumn } = parseDataSource(existing);
    setModalInitialTable(initTable);
    setModalInitialColumn(initColumn);
    setIsSelectColumnOpen(true);
    setModalAnchorEl(anchor ?? null);
    const methodLabel = String(columns[idx]?.dataIngestionMethod ?? '').trim().toLowerCase();

    // If the same method has already been loaded previously, reuse cached options
    if (lastLoadedMethod === methodLabel && tableOptions.length > 0) return;
    if (loadingTableOptions) return;

    setLastLoadedMethod(methodLabel);
    setTableOptions([]);
    setModalLoadColumns(undefined);
    setLoadingTableOptions(true);

    try {
      const { names, loader } = await loadTableOptionsByMethod(methodLabel);
      setTableOptions(names);
      setModalLoadColumns(() => loader);
    } finally {
      setLoadingTableOptions(false);
    }
  };

  const closeSelectColumnModal = () => {
    setIsSelectColumnOpen(false);
    setSelectColumnTargetIdx(null);
    setModalAnchorEl(null);
    setModalInitialTable(undefined);
    setModalInitialColumn(undefined);
  };

  const handleApplySelectColumn = (table: string, column: string) => {
    if (typeof selectColumnTargetIdx === 'number' && selectColumnTargetIdx >= 0) {
      // store the selected table and column in the Data Source field as "tablename.column"
      const combined = `${table}.${column}`;
      updateColumn(selectColumnTargetIdx, { dataSource: combined });
    }
    closeSelectColumnModal();
  };
  
  // Helper to update a specific column row by index without nesting multiple callbacks
  const updateColumn = (index: number, patch: Partial<ColumnRow>) => {
    setColumns(prev => {
      const next = prev.slice();
      // If the data ingestion method is being changed, refresh/clear the dataSource
      // so the Data Source / Data Type UI updates to reflect the new method.
      if (patch.dataIngestionMethod !== undefined && patch.dataSource === undefined) {
        const currentRow = next[index];
        // Find the original prefilled column data by matching dbId or columnName
        const originalColumn = initialColumns.find(ic => 
          (ic.dbId && ic.dbId === currentRow.dbId) || 
          (ic.columnName && ic.columnName === currentRow.columnName)
        );
        
        // Check if the new method matches the original prefilled method
        if (originalColumn && originalColumn.dataIngestionMethod === patch.dataIngestionMethod) {
          // Restore the original dataSource when reverting to the original method
          next[index] = { ...next[index], ...patch, dataSource: originalColumn.dataSource };
        } else {
          // For manual entry methods, clear the dataSource to force user selection of type.
          // For connect methods, clear the dataSource so the Select Column modal or loader
          // can populate it fresh.
          next[index] = { ...next[index], ...patch, dataSource: '' };
        }
      } else {
        next[index] = { ...next[index], ...patch };
      }
      return next;
    });
  };

  // Add / remove helpers to avoid inline nested callbacks in JSX
  const addColumn = () => setColumns(prev => [...prev, createEmptyRow()]);
  const removeColumn = (index: number) => setColumns(prev => prev.filter((_, i) => i !== index));

  

  // Compute data source / data type options for a given row (extracted from JSX)
  const getDataSourceOptions = (row: ColumnRow) => {
    const isManual = !row.dataIngestionMethod || String(row.dataIngestionMethod).toLowerCase().includes('enter');
    if (isManual) return manualDataTypes;
    if (dataTypes.length > 0) return dataTypes.map(d => d.label);
    return ["String", "Number", "Date", "Boolean"];
  };

  // Render Data Source field based on ingestion method
  const renderDataSourceField = (row: ColumnRow, idx: number) => {
    const methodLabel = String(row.dataIngestionMethod ?? '').trim().toLowerCase();
    const shouldUseConditional =
      methodLabel.includes('connect') &&
      (methodLabel.includes('existing') || methodLabel.includes('master'));

    if (shouldUseConditional) {
      const hasDataSourceValue = !!String(row.dataSource ?? '').trim();
      return (
        <Box sx={{ position: 'relative' }}>
          <ConditionalField
            // changed isTransactionalAdd -> isTransactionalForm to treat duplicate flows like add
            // Show 'Source Column' label for transactional-add flows, otherwise Data Source/Data Type
            label={isTransactionalForm ? 'Source Column' : 'Data Source / Data Type'}
            value={row.dataSource}
            onChange={(val: string) => updateColumn(idx, { dataSource: val })}
            // changed isTransactionalAdd -> isTransactionalForm to treat duplicate flows like add
            // Use context-appropriate placeholder text depending on transactional add
            placeholder={isTransactionalForm ? 'Select Column' : 'Select Data Source'}
            required={true}
            // Disable the field when a Data Source value exists and provide standardized input styling
            disabled={hasDataSourceValue}
            inputProps={{
              startAdornment: (
                <InputAdornment position="start" sx={{ mr: 0 }}>
                  <SearchIcon fontSize="small" style={{ color: 'rgb(180, 183, 186)' }} />
                </InputAdornment>
              ),
              style: { paddingLeft: '9px' },
            }}
            endAdornment={hasDataSourceValue ? (
              <InputAdornment position="end">
                <IconButton
                  aria-label="Edit data source"
                  onClick={(e: any) => { e.stopPropagation(); openSelectColumnModal(idx, e.currentTarget); }}
                  size="small"
                  sx={{
                    width: 24,
                    height: 24,
                    minWidth: 24,
                    p: 0,
                    borderRadius: '8px',
                    backgroundColor: '#ffffff',
                    border: '1px solid #e6e6e6',
                    boxShadow: 'none',
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%' }}>
                    <Edit size={16} color="#5B6061" />
                  </span>
                </IconButton>
              </InputAdornment>
            ) : undefined}
          />
          {!hasDataSourceValue && (
            <Box
              onClick={(e: any) => openSelectColumnModal(idx, e.currentTarget)}
              sx={{
                position: 'absolute',
                top: 0,
                left: 0,
                bottom: 0,
                right: 0,
                cursor: 'pointer',
                background: 'transparent'
              }}
            />
          )}
        </Box>
      );
    }

    // For transactional adds, present a simple TextField as users select a source column
    // Keeps transactional UX simple by allowing direct source-column input.
    // changed isTransactionalAdd -> isTransactionalForm to treat duplicate flows like add
    if (isTransactionalForm) {
      return (
        <TextField
          label="Source Column"
          value={row.dataSource}
          // Update the dataSource value for this column when user edits the TextField
          onChange={(val: string) => updateColumn(idx, { dataSource: val })}
          placeholder="Select Column"
          required={true}
          inputProps={{
            startAdornment: (
              <InputAdornment position="start" sx={{ mr: 0 }}>
                <SearchIcon fontSize="small" style={{ color: 'rgb(180, 183, 186)' }} />
              </InputAdornment>
            ),
            style: { paddingLeft: '9px' },
          }}
        />
      );
    }

    return (
      <SelectField
        // changed isTransactionalAdd -> isTransactionalForm to treat duplicate flows like add
        // Use Source Column label in transactional add, otherwise show Data Source/Data Type
        label={isTransactionalForm ? 'Source Column' : 'Data Source / Data Type'}
        value={row.dataSource}
        onChange={(val: string) => updateColumn(idx, { dataSource: val })}
        options={getDataSourceOptions(row)}
        placeholder="Select Data Type"
        required={true}
      />
    );
  };
  
  const [systemMethods, setSystemMethods] = React.useState<Array<{ id: string; key: string; label: string }>>([]);
  const [dataTypes, setDataTypes] = React.useState<Array<{ id: string; key: string; label: string }>>([]);
  const [systemGroups, setSystemGroups] = React.useState<Array<{ id: string; label: string }>>([]);
  const [rawFetchedData, setRawFetchedData] = React.useState<any>(null);

  // Fetch master data when in edit mode
  React.useEffect(() => {
    if (!(isEditMode || isDuplicateMode) || !editId) return;
    
    let mounted = true;
    setIsLoadingData(true);
    
    // Check if master data was passed via navigation state (includes isPredefined from list)
    const navigationMaster = (location as any)?.state?.master;
    
    if (navigationMaster) {
      // Set isPredefined immediately from navigation state
      const navIsPredefined = checkIsPredefined(navigationMaster.isPredefined) || 
                               checkIsPredefined(navigationMaster.IsPredefined);
      setIsPredefined(navIsPredefined);
    }
    
    fetchMasterById(editId)
      .then((masterData) => {
        if (!mounted) return;

        // Store raw data for processing after systemMethods are loaded
        if (masterData) {
          setRawFetchedData(masterData);
        }
        // keep isLoadingData true until rawFetchedData is processed
      })
      .catch((err) => {
        console.error('Failed to load master data for edit:', err);
        if (mounted) {
          setIsLoadingData(false);
          setSaveNotificationVariant('error');
          setSaveNotificationMessage('Failed to load master data');
          setSaveNotificationOpen(true);
        }
      });
    
    return () => { mounted = false; };
  }, [editId, isEditMode, isDuplicateMode, location]);

  // Process fetched data after systemMethods and dataTypes are loaded
  React.useEffect(() => {
    if (!rawFetchedData || systemMethods.length === 0 || !(isEditMode || isDuplicateMode)) return;

    const processed = processFetchedMasterData({
      rawData: rawFetchedData,
      systemMethods,
      dataTypes,
      isDuplicateMode,
      currentIsPredefined: isPredefined,
    });
    
    setOriginalMasterName(processed.originalMasterName);
    setName(processed.name);
    setGroup(processed.group);
    setMasterType(processed.masterType);
    setEnableBuddy(processed.enableBuddy);
    setIsPredefined(processed.isPredefined);
    setInitialName(processed.initialName);
    setInitialGroup(processed.initialGroup);
    setInitialMasterType(processed.initialMasterType);
    setInitialEnableBuddy(processed.initialEnableBuddy);
    setColumns(processed.columns);
    setInitialColumns(processed.initialColumns);
    setRawFetchedData(null);
    setIsLoadingData(false);
  }, [rawFetchedData, systemMethods, dataTypes, isEditMode, isDuplicateMode, isPredefined]);

  React.useEffect(() => {
    let mounted = true;
    fetchSystemMethods()
      .then((res) => {
        if (!mounted) return;
        setSystemMethods(res);
      })
      .catch((err) => {
        console.error('Failed to load system methods', err);
        if (mounted) setSystemMethods([]);
      });
    // fetch data type masters
    fetchDataTypes()
      .then((res) => {
        if (!mounted) return;
        setDataTypes(res);
      })
      .catch((err) => {
        console.error('Failed to load data types', err);
        if (mounted) setDataTypes([]);
      });
    // fetch system groups
    fetchSystemGroups()
      .then((res) => {
        if (!mounted) return;
        setSystemGroups(res);
      })
      .catch((err) => {
        console.error('Failed to load system groups', err);
        if (mounted) setSystemGroups([]);
      });
    return () => { mounted = false; };
  }, []);

  const dataIngestionOptions = React.useMemo(() => {
    // Use labels for display
    const labels = systemMethods.map((m) => m.label);

    // Default to showing all labels
    let filtered = labels.slice();
    // Use API-returned labels; include 'Connect a Master Table' for duplicates.
    // Exclude 'Enter manually' for transactional forms to prevent manual ingestion.
    // changed isTransactionalAdd -> isTransactionalForm to treat duplicate flows like add
    if (masterType === 'Independent' && !isDuplicateMode) {
      filtered = filtered.filter((l) => l !== 'Connect a Master Table');
    }
    if (isTransactionalForm) {
      filtered = filtered.filter((l) => String(l ?? '').trim().toLowerCase() !== 'enter manually');
    }
    return filtered;
  // changed isTransactionalAdd -> isTransactionalForm to treat duplicate flows like add
  }, [systemMethods, masterType, isTransactionalForm, isDuplicateMode]);

  // When master type changes, clear any column ingestion selections that are no longer valid
  React.useEffect(() => {
    if (dataIngestionOptions.length === 0) return;
    if (isPredefined) return;
    if (isEditMode && initialColumns.length === 0) return;

    setColumns(prev => cleanInvalidColumnSelections({ columns: prev, validOptions: dataIngestionOptions }));
  }, [dataIngestionOptions, isPredefined, isEditMode, initialColumns.length]);

  const manualDataTypes = MANUAL_DATA_TYPES;

  // No delayed navigation: navigate immediately after save success

  

  const isFormModified = React.useMemo(() => computeIsFormModified({
    modeEdit: isEditMode,
    modeDuplicate: isDuplicateMode,
    transactionalEdit: isTransactionalEdit,
    name,
    initialName,
    group,
    initialGroup,
    masterType,
    initialMasterType,
    enableBuddy,
    initialEnableBuddy,
    columns,
    initialColumns,
  }), [
    isEditMode,
    isDuplicateMode,
    isTransactionalEdit,
    name,
    initialName,
    group,
    initialGroup,
    masterType,
    initialMasterType,
    enableBuddy,
    initialEnableBuddy,
    columns,
    initialColumns,
  ]);

  // Validate master name: allow only letters, numbers and underscore
  const isValidMasterName = (input: string) => {
    if (!input?.trim()) return false;
    return /^\w+$/.test(input.trim());
  };

  const isFormValid = React.useMemo(() => {
    if (!name?.trim()) return false;
    if (!isValidMasterName(name)) return false;
    // Require a group for non-transactional forms. Transactional forms
    // intentionally omit group selection so they skip this validation.
    if (!group && !isTransactionalForm) return false;
    if (!columns || columns.length === 0) return false;
    // every column must have name, ingestion method and data source
    const allColumnsValid = columns.every(c => c.columnName?.trim() && c.dataIngestionMethod && c.dataSource);
    if (!allColumnsValid) return false;
    // changed isTransactionalAdd -> isTransactionalForm to treat duplicate flows like add
    // at least one column should be marked unique (not required for transactional add)
    if (!isTransactionalForm && !columns.some(c => c.uniqueColumn)) return false;
    return true;
  // added isTransactionalForm to treat duplicate flows like add
  }, [name, group, columns, isTransactionalForm]);

  const resetForm = () => {
    if (isEditMode || isDuplicateMode) {
      // In edit or duplicate mode, reset to the values that were loaded when the
      // page opened (for duplicate this restores the baseline loaded master).
      setMasterType(initialMasterType);
      setName(initialName);
      setGroup(initialGroup);
      setEnableBuddy(initialEnableBuddy);
      setColumns(initialColumns);
    } else {
      // In add mode, clear all fields
      setMasterType('Independent');
      setName('');
      setGroup('');
      setEnableBuddy(false);
      setColumns([createEmptyRow()]);
    }
  };

  // NOTE: removed automatic sanitization — use the user-provided name as-is

  // Confirmation state and handlers (match other microfrontend behaviour)
  const [confirmOpen, setConfirmOpen] = React.useState<boolean>(false);
  const [confirmType, setConfirmType] = React.useState<'reset' | 'cancel' | null>(null);
  const [confirmMessage, setConfirmMessage] = React.useState<string>('');

  const openConfirm = (type: 'reset' | 'cancel') => {
    if (type === 'reset') {
      setConfirmMessage('Once clicked, it will clear all entered data.\n\nDo you want to continue?');
    } else {
      setConfirmMessage('Once clicked, all entered data will be lost and the screen will be closed.\n\nDo you want to continue?');
    }
    setConfirmType(type);
    setConfirmOpen(true);
  };

  const closeConfirm = () => {
    setConfirmOpen(false);
    setConfirmType(null);
  };

  const performReset = () => {
    resetForm();
    closeConfirm();
  };

  const performCancel = () => {
    // Navigate back to master list (do not persist changes)
    navigateToHome();
  };

  const handleConfirmYes = () => {
    if (confirmType === 'reset') {
      performReset();
    } else if (confirmType === 'cancel') {
      performCancel();
    }
  };

  const handleConfirmNo = () => {
    closeConfirm();
  };

  const handleReset = () => openConfirm('reset');

  const handleCancel = () => {
    // changed isTransactionalAdd -> isTransactionalForm to treat duplicate flows like add
    // If this is the transactional "Add" flow, always go to the transactional masters list
    if (isTransactionalForm) {
      navigate('/masters/transactional', { replace: true });
      return;
    }

    const hasChanges = isFormModified;
    if (!hasChanges) {
      // If no changes, go to master list directly
      navigateToHome();
      return;
    }
    openConfirm('cancel');
  };

  // Helper: navigate to the Home sub-route after save (shared logic)
  const navigateToHome = () => {
    try {
      const segments = location.pathname.split('/').filter(Boolean);
      const homeIdx = segments.indexOf('home');
      const prefix = homeIdx > 0 ? `/${segments.slice(0, homeIdx).join('/')}` : '';
      // Route to the transactional masters list for any transactional flow
      // (transactional add, duplicate or transactional edit).
      if (isTransactionalForm || isTransactionalAdd || (isEditMode && isTransactionalEdit)) {
        navigate('/masters/transactional', { replace: true });
        return;
      }

      navigate(`${prefix}/home`, { replace: true });
    } catch (e) {
      // Hard redirect fallback for environments where SPA navigation fails.
      // Route to the transactional masters list when any transactional flag
      // is set (transactional add/duplicate form or transactional edit),
      // otherwise redirect to the app home.
      if (isTransactionalForm || isTransactionalAdd || (isEditMode && isTransactionalEdit)) {
        window.location.href = '/masters/transactional';
      } else {
        window.location.href = '/home';
      }
    }
  };
    const saveForm = () => {
    setIsSaveLoading(true);

    // Trigger save operation to persist the master configuration to the server
    executeSaveOperation({
      isEditMode,
      editId,
      name,
      group,
      masterType,
      enableBuddy,
      columns,
      initialColumns,
      systemMethods,
      dataTypes,
      // When true (creating or duplicating a Transaction Master), apply
      // transactional-specific behaviour in the payload (force dependent).
      isTransactionalAdd,
      // True for transactional forms (add/duplicate) - adjusts validation/UI
      // and is used to hide unique/permission flags in payload construction.
      isTransactionalForm,
    })
      .then((res: any) => {
        setIsSaveLoading(false);
        if (res?.success) {
          // Reset the form to its initial values after a successful save
          resetForm();
          try {
            // Broadcast an application-wide event so other components can react (e.g. refresh lists)
            const evt = new CustomEvent('enplan:master-saved', { detail: { id: res?.id } });
            window.dispatchEvent(evt);
          } catch (e) {
            // Ignore failures creating/dispatching the event (may occur in some environments)
          }
          navigateToHome();
        } else {
          setSaveNotificationVariant('error');
          setSaveNotificationMessage(res?.message ?? 'Failed to save master table configuration');
          setSaveNotificationOpen(true);
        }
      })
      .catch((err: any) => {
        setIsSaveLoading(false);
        setSaveNotificationVariant('error');
        setSaveNotificationMessage(err?.message ?? 'Failed to save master table configuration');
        setSaveNotificationOpen(true);
      });
  };

  // Compute page title based on mode
  const pageTitle = React.useMemo(() => {
    if (isEditMode) {
      return isTransactionalEdit ? `Edit Transaction Master – ${name}` : `Edit Master – ${name}`;
    }
    if (isDuplicateMode) {
      return `Duplicate Master – ${originalMasterName}`;
    }
    // For add mode, show a specific transactional header when adding a Transaction Master
    if (!isEditMode && !isDuplicateMode && isTransactionalEdit) {
      return 'Transaction Master';
    }
    return undefined;
  }, [isEditMode, isDuplicateMode, isTransactionalEdit, name, originalMasterName]);

  // Compute Save button disabled state
  const isSaveDisabled = React.useMemo(() => {
    if (isEditMode) {
      return !isFormModified || isLoadingData;
    }
    return !isFormModified || !isFormValid || isLoadingData;
  }, [isEditMode, isFormModified, isFormValid, isLoadingData]);

  // Compute whether radio buttons should be disabled
  const isRadioDisabled = React.useMemo(() => {
    return (isEditMode || isDuplicateMode) && !isPredefined;
  }, [isEditMode, isDuplicateMode, isPredefined]);

  // Compute whether to show master type radio buttons
  // Hide master type radios when creating or duplicating a Transaction Master
  const showMasterTypeRadios = isTransactionalForm ? false : (!isEditMode || !isTransactionalEdit);

  // Compute whether to show group field
  // Hide group field when creating or duplicating a Transaction Master
  const showGroupField = isTransactionalForm ? false : (!isEditMode || !isTransactionalEdit);

  // Hide Buddy Support section when creating or duplicating a Transaction Master
  const showBuddySection = !isTransactionalForm;

  return (
    <Box sx={{ ...entitySetupStyles.container }}>
      {/* FormHeader stays fixed at top */}
      <FormHeader
        title={pageTitle}
        showSaveButton
        showResetButton
        showCancelButton
        onSave={saveForm}
        onReset={handleReset}
        onCancel={handleCancel}
        isFormModified={isFormModified}
        isSaveDisabled={isSaveDisabled}
        isSaveLoading={isSaveLoading}
        showBackButton={false}
      />

      {/* Only form content scrolls */}
      <Box sx={{ ...entitySetupStyles.scrollableContent, position: 'relative' }}>
        {(isEditMode || isDuplicateMode) && isLoadingData ? (
          // Show centered loader covering entire content area during edit/duplicate fetch
          // Keeps header visible while form content is loading
          <CircularLoader variant="content" />
        ) : (
          <Box sx={{ width: '100%', p: { xs: 2, sm: 1.5 } }}>
            <Box sx={{ width: '100%' }}>
              <Box sx={{ padding: '12px 16px', borderRadius: '8px', backgroundColor: '#fff' }}>
                <Typography
                  variant="body1"
                  sx={{ fontWeight: 600, textAlign: 'left', fontSize: '12px', color: '#5F6368' }}
                >
                  Please fill out all the fields to create a new master.
                </Typography>

                <Box sx={{ mt: 2 }}>
                  {showMasterTypeRadios && (
                    <RadioGroup
                      row
                      value={masterType}
                      onChange={(e) => setMasterType(e.target.value as 'Independent' | 'Dependent')}
                      sx={{ display: 'flex', flexDirection: 'row', width: '100%', alignItems: 'center' }}
                    >
                      <FormControlLabel
                        value="Independent"
                        control={<CustomRadio />}
                        label="Independent"
                        disabled={isRadioDisabled}
                        sx={{
                          margin: 0,
                          marginRight: 2,
                          '& .MuiFormControlLabel-label': {
                            fontFamily: "'InterTight-Regular', 'Inter Tight', sans-serif",
                            fontWeight: 400,
                            fontSize: '12px',
                            color: '#5F6368',
                            marginLeft: '8px'
                          }
                        }}
                      />

                      <FormControlLabel
                        value="Dependent"
                        control={<CustomRadio />}
                        label="Dependent"
                        disabled={isRadioDisabled}
                        sx={{
                          margin: 0,
                          marginLeft: 2,
                          '& .MuiFormControlLabel-label': {
                            fontFamily: "'InterTight-Regular', 'Inter Tight', sans-serif",
                            fontWeight: 400,
                            fontSize: '12px',
                            color: '#5F6368',
                            marginLeft: '8px'
                          }
                        }}
                      />
                    </RadioGroup>
                  )}

                  {/* Master Details Section - two-column grid */}
                  <Box sx={{ mt: 3 }}>
                    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2, alignItems: 'start' }}>
                      <Box>
                        <Typography sx={{ ...entitySetupStyles.sectionTitle }}>Master Details</Typography>

                        <Box sx={{ ...entitySetupStyles.formRow, mt: 1.25, display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                          <Box sx={entitySetupStyles.formField}>
                            <ConditionalField
                              label="Name"
                              value={name}
                              onChange={(val: string) => setName(val)}
                              placeholder="Master Name"
                              required={!isEditMode}
                              readOnly={isEditMode}
                            />
                            {name && !isValidMasterName(name) && (
                              <Typography sx={{ fontSize: '12px', color: '#d32f2f', mt: 0.5 }}>
                                Name can only contain letters, numbers and underscore (_). No spaces or special characters allowed.
                              </Typography>
                            )}
                          </Box>

                          <Box sx={entitySetupStyles.formField}>
                            {showGroupField && (
                              <SelectField
                                label="Group"
                                value={group}
                                onChange={(val: string) => setGroup(val)}
                                options={systemGroups.length > 0 ? systemGroups.map(g => g.label) : [
                                  'Calendar',
                                  'Location',
                                  'Merchandise',
                                  'Currency',
                                  'Price',
                                  'Size',
                                ]}
                                placeholder="Select"
                                required={true}
                              />
                            )}
                          </Box>
                        </Box>
                      </Box>

                      {/* Show Buddy support section only for non-transactional adds */}
                      {showBuddySection && (
                        <Box>
                          <Typography sx={{ ...entitySetupStyles.sectionTitle }}>Buddy Support</Typography>

                          <Box sx={{ mt: 1, display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                            <Typography sx={{ fontSize: '12px', color: '#5F6368', mb: 1 }}>
                              Please check if this master requires Buddy for new or existing entries.
                            </Typography>

                            {/* Toggle for Buddy Mapping hidden for transactional add */}
                            <CustomCheckbox
                              label="Enable Buddy Mapping"
                              checked={enableBuddy}
                              onChange={(e: any) => setEnableBuddy(e.target.checked)}
                              labelProps={{
                                sx: {
                                  mt: 0,
                                  marginLeft: '2px',
                                  pl: 0,
                                  '& .MuiCheckbox-root': { padding: 0 },
                                  '& .MuiFormControlLabel-label': {
                                    color: '#5F6368',
                                    marginLeft: '8px',
                                    fontSize: '12.804px',
                                    marginBottom: '2px',
                                    fontWeight: 600,
                                    fontFamily: '"Inter Tight", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                                  },
                                },
                              }}
                            />

                            {enableBuddy && (
                              <Typography sx={{ mt: 1, fontSize: '12px', color: '#5F6368' }}>
                                Please note that enabling this option makes Buddy Mapping a mandatory field while adding new row items.
                              </Typography>
                            )}
                          </Box>
                        </Box>
                      )}
                    </Box>
                  </Box>
                </Box>

                <Box sx={{ mt: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Typography sx={{ ...entitySetupStyles.sectionTitle, marginBottom: '2px' }}>Column</Typography>
                    <ActionButton
                      icon={<Add style={{ width: 14, height: 14 }} />}
                      text="Add Column"
                      onClick={addColumn}
                      disableRipple
                      textColor="#006FE6"
                      textSx={{
                        fontFamily: '"InterTight-Medium", "Inter Tight Medium", "Inter Tight", sans-serif',
                        fontWeight: 500,
                        fontStyle: 'normal',
                        fontSize: '12px',
                        color: '#006FE6',
                        textTransform: 'none'
                      }}
                      buttonProps={{
                        'aria-label': 'Add Column',
                        sx: { padding: 0, minWidth: 'auto', borderRadius: '8px', overflow: 'hidden', '&:hover': { backgroundColor: '#D0F0FF' } }
                      }}
                      sx={{ padding: 0, margin: 0, minWidth: 'auto', borderRadius: '8px', overflow: 'hidden' }}
                      contentSx={{ gap: 4, padding: '4px', paddingRight: '7px' }}
                    />
                  </Box>
                  {/* changed isTransactionalAdd -> isTransactionalForm to treat duplicate flows like add */}
                  {/* Show simplified instruction for transactional add, otherwise show full guidance */}
                  {isTransactionalForm ? (
                    <Typography sx={{ mt: 1, fontSize: '12px', color: '#5F6368' }}>
                      In ‘Data Ingestion’ dropdown please select the source from where the data will be populated for the respective column.
                    </Typography>
                  ) : (
                    <>
                      <Typography sx={{ mt: 1, fontSize: '12px', color: '#5F6368' }}>
                        Please add Column(s). Make sure at-least one of the columns is marked as ‘Unique’.
                      </Typography>
                      <Typography sx={{ mt: 0.5, fontSize: '12px', color: '#5F6368' }}>
                        In ‘Data Ingestion’ dropdown please select the source from where the data will be populated for the respective column.
                      </Typography>
                    </>
                  )}
                  <Box sx={{ mt: 2 }}>
                    {/* Render column rows (name, ingestion method, data source, controls). */}
                    {/* Each map item corresponds to a UI row for editing a column mapping. */}
                    {/* Render column rows (name, ingestion method, data source, controls). */}
                    {columns.map((row, idx) => {
                      // Helper: Renders Unique Column and Permission Filter checkboxes based on master type
                      const renderColumnCheckboxes = () => {
                        // Skip rendering checkboxes for transactional add flows
                        // changed isTransactionalAdd -> isTransactionalForm to treat duplicate flows like add
                        if (isTransactionalForm) return null;
                        
                        return (
                          <>
                            <Box sx={{ ...entitySetupStyles.formField, minWidth: 120, alignSelf: 'end' }}>
                              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                <CustomCheckbox
                                  label="Unique Column"
                                  checked={row.uniqueColumn}
                                  onChange={(e: any) => updateColumn(idx, { uniqueColumn: e.target.checked })}
                                  labelProps={{
                                    sx: {
                                      mt: 0,
                                      marginLeft: '2px',
                                      marginBottom: '5px',
                                      pl: 0,
                                      '& .MuiCheckbox-root': { padding: 0 },
                                      '& .MuiFormControlLabel-label': {
                                        color: '#5F6368',
                                        marginLeft: '8px',
                                        fontSize: '12.804px',
                                        marginBottom: '2px',
                                        fontWeight: 600,
                                        fontFamily: '"Inter Tight", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                                      },
                                    },
                                  }}
                                />
                              </Box>
                            </Box>

                            <Box sx={{ ...entitySetupStyles.formField, minWidth: 120, alignSelf: 'end' }}>
                              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                <CustomCheckbox
                                  label="Permission Filter"
                                  checked={row.permissionFilter}
                                  onChange={(e: any) => updateColumn(idx, { permissionFilter: e.target.checked })}
                                  labelProps={{
                                    sx: {
                                      mt: 0,
                                      marginLeft: '2px',
                                      marginBottom: '5px',
                                      pl: 0,
                                      '& .MuiCheckbox-root': { padding: 0 },
                                      '& .MuiFormControlLabel-label': {
                                        color: '#5F6368',
                                        marginLeft: '8px',
                                        fontSize: '12.804px',
                                        marginBottom: '2px',
                                        fontWeight: 600,
                                        fontFamily: '"Inter Tight", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                                      },
                                    },
                                  }}
                                />
                              </Box>
                            </Box>
                          </>
                        );
                      };

                      // Helper: Renders delete button with predefined master restrictions
                      const renderDeleteButton = () => {
                        // Do not allow deletion of the first visible column
                        if (idx === firstVisibleIdx || firstVisibleIdx === -1) {
                          return <Box sx={{ width: 25 }} />;
                        }

                        // Determine tooltip text and button state based on predefined status
                        const tooltipText = isPredefined ? 'Cannot delete - predefined master' : 'Delete';
                        const ariaLabel = isPredefined ? 'Cannot delete - predefined master' : 'Delete Column';

                        return (
                          <CustomTooltip title={tooltipText} placement="top">
                            <ActionButton
                              icon={<TrashCan size={25} style={{ padding: 0, color: isPredefined ? '#9E9E9E' : 'inherit', paddingTop: '3px', paddingBottom: '3px' }} />}
                              onClick={() => { if (!isPredefined) removeColumn(idx); }}
                              disabled={isPredefined}
                              disableRipple
                              buttonProps={{ 
                                'aria-label': ariaLabel, 
                                sx: { padding: 0, minWidth: 'auto' } 
                              }}
                              sx={{ 
                                padding: 0, 
                                minWidth: 'auto', 
                                cursor: isPredefined ? 'not-allowed' : 'pointer', 
                                opacity: isPredefined ? 0.5 : 1,
                                pointerEvents: isPredefined ? 'none' : 'auto'
                              }}
                            />
                          </CustomTooltip>
                        );
                      };

                      // Hide the server-managed 'Id' column in edit mode (not editable).
                      // Prevents exposing or modifying the original master Id in the UI.
                      if (isEditMode && String(row.columnName ?? '').trim().toLowerCase() === 'id') return null;
                      
                      return (
                      <Box
                        key={row.id}
                        sx={{
                          display: 'grid',
                          gridTemplateColumns: {
                            xs: '1fr',
                            sm: '1fr 1fr 1fr 148px 148px 40px'
                          },
                          gap: 3,
                          alignItems: 'center',
                          mb: 1
                        }}
                      >
                        <Box sx={{ ...entitySetupStyles.formField }}>
                          <ConditionalField
                            label="Column Name"
                            value={row.columnName}
                            onChange={(val: string) => updateColumn(idx, { columnName: val })}
                            placeholder="Column Name"
                            required={true}
                          />
                        </Box>

                        <Box sx={{ ...entitySetupStyles.formField }}>
                          {/* Data ingestion selector label adjusts for transactional add */}
                          {/* changed isTransactionalAdd -> isTransactionalForm to treat duplicate flows like add */}
                          <SelectField
                            label={isTransactionalForm ? 'Data Ingestion Source' : 'Data Ingestion Method'}
                            value={row.dataIngestionMethod}
                            onChange={(val: string) => updateColumn(idx, { dataIngestionMethod: val })}
                            options={dataIngestionOptions}
                            placeholder="Select"
                            required={true}
                          />
                        </Box>

                      <Box sx={{ ...entitySetupStyles.formField }}>
                        {renderDataSourceField(row, idx)}
                      </Box>

                        {/* Render checkboxes using extracted helper function */}
                        {renderColumnCheckboxes()}
                        
                        {/* Changed the marginBottom style to align the delete button center with the form fields for better UI */}
                        <Box sx={{ ...entitySetupStyles.formField, width: 25, minWidth: 25, display: 'flex', alignSelf: 'end', justifyContent: 'center',marginBottom: '3px' }}>
                          {/* Render delete button using extracted helper function */}
                          {renderDeleteButton()}
                        </Box>
                      </Box>
                    );
                    })}
                  </Box>
                </Box>
              </Box>
            </Box>
          </Box>
        )}
      </Box>
      {/* Select Column modal (opened when Data Source is a connect-based method) */}
      <SelectColumnModal
        open={isSelectColumnOpen}
        anchorEl={modalAnchorEl}
        onClose={closeSelectColumnModal}
        tables={tableOptions}
        loadColumns={modalLoadColumns}
        initialTable={modalInitialTable}
        initialColumn={modalInitialColumn}
        // For transactional flows when the loaded method targets a master,
        // present more specific modal copy guiding the user to select a
        // master and its column. For non-transactional or non-master
        // methods fall back to the generic labels.
        headerTitle={(isTransactionalForm && (lastLoadedMethod || '').includes('master')) ? 'Select Column from Master' : 'Select Column'}
        helperTitle={(isTransactionalForm && (lastLoadedMethod || '').includes('master')) ? 'Select Master and Column for Data Mapping' : undefined}
        helperDescription={(isTransactionalForm && (lastLoadedMethod || '').includes('master')) ? 'Select the master from the dropdown and then column to be mapped.' : undefined}
        onApply={handleApplySelectColumn}
      />

      {/* Top-right confirmation for Reset/Cancel */}
      <NotificationAlert
        open={confirmOpen}
        variant="warning"
        title="Warning – Action Required"
        message={confirmMessage}
        onClose={handleConfirmNo}
        actions={[
          { label: 'No', onClick: handleConfirmNo, emphasis: 'secondary' },
          { label: 'Yes', onClick: handleConfirmYes, emphasis: 'primary' },
        ]}
      />
      
      {/* Save Success/Error Notification */}
      <NotificationAlert
        open={saveNotificationOpen}
        variant={saveNotificationVariant}
        title={saveNotificationVariant === 'success' ? 'Success' : 'Error'}
        message={saveNotificationMessage}
        onClose={() => setSaveNotificationOpen(false)}
        actions={[
          { label: 'OK', onClick: () => setSaveNotificationOpen(false), emphasis: 'primary' }
        ]}
      />
    </Box>
  );
};

export default AddNewMaster;
