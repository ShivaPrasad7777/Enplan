import React, { useEffect, useState } from 'react';
import { Box, Typography, InputAdornment } from '@mui/material';
import axios from 'axios';
import type { MasterModel } from '../../services/masterFetchService';
import { fetchMasterById } from '../../services/masterFetchService';
import './AddMasterPanel.scss';

// Lazy-load shared panel and conditional field from common-app
const Panel = React.lazy(() => import('commonApp/Panel').catch((err: any) => {
  console.error('Failed to load Panel from common-app:', err);
  return { default: (props: any) => <div>{props.children}</div> };
}));
const ConditionalField = React.lazy(() => import('commonApp/ConditionalField').catch((err: any) => {
  console.error('Failed to load ConditionalField from common-app:', err);
  return { default: (props: any) => <div /> };
}));

import SelectField from 'commonApp/SelectField';

// Small helpers extracted to reduce nesting and cognitive complexity
function hasOwnProp(obj: any, key: string): boolean {
  return Object.hasOwn(obj, key);
}

function getRowValueFromRow(r: any, col: string) {
  if (!r) return undefined;
  if (hasOwnProp(r, col)) return r[col];
  const key = Object.keys(r).find(k => String(k).trim().toLowerCase() === String(col).trim().toLowerCase());
  return typeof key !== 'undefined' ? r[key] : undefined;
}

function buildBuddyOptions(rows: any[], colsAll: string[], buddyColName?: string) {
  const labels: string[] = [];
  const labelToValue = new Map<string, any>();
  const firstColName = colsAll[0];
  if (!firstColName || !Array.isArray(rows) || rows.length === 0) return { buddyOptionLabels: [], buddyLabelToValue: new Map() };

  const seen = new Set<string>();
  for (const r of rows) {
    if (!r) continue;
    const labelVal = getRowValueFromRow(r, firstColName);
    if (labelVal === undefined || labelVal === null) continue;
    const label = String(labelVal);
    if (!label.trim() || seen.has(label)) continue;
    seen.add(label);
    labels.push(label);

    let buddyVal: any = undefined;
    if (buddyColName) {
      buddyVal = getRowValueFromRow(r, buddyColName);
      if (buddyVal === undefined) buddyVal = getRowValueFromRow(r, 'buddy');
    }

    labelToValue.set(label, buddyVal ?? label);
  }

  if (labels.length === 0) return { buddyOptionLabels: [], buddyLabelToValue: new Map() };
  return { buddyOptionLabels: labels, buddyLabelToValue: labelToValue };
}

// Column type inference helpers (extracted to reduce cognitive complexity in useMemo)
const INTEGER_RE = /^[-+]?\d+$/;
const NUMBER_RE = /^[-+]?\d+(?:\.\d+)?$/;
const BOOLEAN_RE = /^(true|false|0|1|yes|no|y|n)$/i;

function defaultFromName(c: string) {
  const n = String(c ?? '').toLowerCase();
  if (/date|time|day|month|year|created|updated/.test(n)) return 'date';
  if (/(amount|price|total|cost|qty|quantity|value|balance)/.test(n)) return 'number';
  return 'string';
}

// Map database column types to the panel validation categories
function mapDbTypeToValidationType(dbType?: string) {
  if (!dbType) return undefined;
  const t = String(dbType).trim().toLowerCase();
  if (!t) return undefined;
  if (/(int|serial|smallint|bigint|integer)/.test(t)) return 'integer';
  if (/(numeric|decimal|float|double|real|money)/.test(t)) return 'number';
  if (/(bool|boolean)/.test(t)) return 'boolean';
  if (/(date|time|timestamp|datetime)/.test(t)) return 'date';
  return 'string';
}

// Small normalization helper for top-level helpers (keeps behavior consistent with component `normalize`)
function normalizeStr(s?: string) {
  return String(s ?? '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

// Extract column display names from the various shapes `cols` can take
function extractColumnNamesFromCols(cols: any): string[] {
  if (!Array.isArray(cols)) return [];
  return cols.map((c: any) => {
    if (!c) return '';
    if (typeof c === 'string') return String(c);
    return String(c.columnName ?? c.ColumnName ?? c.columnname ?? c.name ?? '');
  });
}

// Build a normalized schema map from the provider `cols` array
function buildColumnSchemaFromCols(cols: any[]): Record<string, string> {
  const schema: Record<string, string> = {};
  if (!Array.isArray(cols)) return schema;
  for (const item of cols) {
    if (!item) continue;
    let name = '';
    let dt: any = undefined;
    if (typeof item === 'string') {
      name = String(item);
    } else {
      name = String(item.columnName ?? item.ColumnName ?? item.columnname ?? item.name ?? '');
      dt = item.dataType ?? item.DataType ?? item.datatype ?? item.Datatype ?? item.data_type ?? undefined;
    }
    const nn = normalizeStr(name);
    const v = mapDbTypeToValidationType(dt) ?? undefined;
    if (nn) schema[nn] = v ?? 'string';
  }
  return schema;
}

function inferTypeFromRows(rows: any[], col: string, maxSamples = 20) {
  const samples: string[] = [];
  for (let i = 0; i < rows.length && samples.length < maxSamples; i++) {
    const v = getRowValueFromRow(rows[i], col);
    if (v === undefined || v === null) continue;
    const s = String(v).trim();
    if (s === '') continue;
    samples.push(s);
  }

  if (samples.length === 0) return defaultFromName(col);
  if (samples.every(s => INTEGER_RE.test(s))) return 'integer';
  if (samples.every(s => NUMBER_RE.test(s))) return 'number';
  if (samples.every(s => BOOLEAN_RE.test(s))) return 'boolean';
  if (samples.every(s => !Number.isNaN(Date.parse(s)))) return 'date';
  return defaultFromName(col);
}

interface AddMasterPanelProps {
  isOpen: boolean;
  onClose: () => void;
  selectedMaster?: MasterModel;
  masters: MasterModel[];
  onAddRow?: (row: any) => void;
  // optional edit mode props
  isEditMode?: boolean;
  editRow?: any;
  onUpdateRow?: (row: any) => Promise<boolean> | boolean;
  // When true the Add panel was opened pre-filled from a selected row and should submit as an update
  isPrefilledAdd?: boolean;
  // When provided, the panel will iterate through these rows (in order) allowing Next/Submit
  prefilledRows?: any[];
}

const beautifyHeader = (s: string) =>
  String(s)
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase());

const AddMasterPanel: React.FC<AddMasterPanelProps> = ({ isOpen, onClose, selectedMaster, masters, onAddRow, isEditMode, editRow, onUpdateRow, isPrefilledAdd, prefilledRows }) => {
  const [values, setValues] = useState<Record<string, any>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentPrefillIndex, setCurrentPrefillIndex] = useState(0);
  const [localPrefillValues, setLocalPrefillValues] = useState<Record<string, any>[]>([]);
  // Per-prefill-index validation errors when multiple prefilled rows are being edited
  const [localPrefillErrors, setLocalPrefillErrors] = useState<Record<number, Record<string, string>>>({});

  const colsAll: string[] = selectedMaster?.tableData?.columns ?? [];
  const normalize = (s?: string) => String(s ?? '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const buddyColName = colsAll.find((c) => normalize(c) === 'buddy');
  const contributionColName = colsAll.find((c) => normalize(c) === 'percentage');

  const [allowedColumns, setAllowedColumns] = useState<Set<string> | null>(null);
  const [columnSchema, setColumnSchema] = useState<Record<string, string> | null>(null);
  

  // Fetch master metadata to get authoritative mastertable_columns list
  useEffect(() => {
    let mounted = true;
    async function loadAllowed() {
      if (!selectedMaster?.id) {
        setAllowedColumns(null);
        return;
      }
      try {
        const meta = await fetchMasterById(String(selectedMaster.id));
        const cols = meta?.columnMappings ?? meta?.columns ?? meta?.mastertable_columns ?? [];
        const names = extractColumnNamesFromCols(cols);
        if (mounted) setAllowedColumns(new Set(names.map((n) => normalize(n))));
        const schema = buildColumnSchemaFromCols(cols);
        if (mounted) setColumnSchema(Object.keys(schema).length ? schema : null);
      } catch (e) {
        if (mounted) setAllowedColumns(null);
      }
    }
    loadAllowed();
    return () => { mounted = false; };
  }, [selectedMaster]);

  // Determine which columns to show: only those present in mastertable_columns, but always
  // allow buddy and percentage as exceptions even if not listed there.
  const visibleCols = React.useMemo(() => {
    if (!Array.isArray(colsAll) || colsAll.length === 0) return [];
    if (!allowedColumns) return colsAll.slice();
    return colsAll.filter((c) => {
      const norm = normalize(c);
      if (norm === 'buddy' || norm === 'percentage') return true;
      if (norm === 'id') return false;
      return allowedColumns.has(norm);
    });
  }, [colsAll, allowedColumns]);

  const mainCols = visibleCols.filter((c) => c !== buddyColName && c !== contributionColName);

  const buddyOptionLabels = React.useMemo(() => {
    const rows: any[] = selectedMaster?.tableData?.rows ?? [];
    return buildBuddyOptions(rows, colsAll, buddyColName).buddyOptionLabels;
  }, [selectedMaster, masters, buddyColName, colsAll]);

  // Helper to create defaults object for given cols
  const createDefaults = (cols: string[]) => {
    const defaults: Record<string, any> = {};
    cols.forEach((c) => { defaults[c] = ''; });
    return defaults;
  };

  // Initialize local prefill values when multiple prefilled rows are provided
  const initLocalPrefillFromRows = (rows: any[], cols: string[]) => {
    const init = rows.map((r: any) => {
      const entry: Record<string, any> = {};
      cols.forEach((c) => {
          entry[c] = getRowValueFromRow(r, c) ?? '';
      });
      return entry;
    });
    setLocalPrefillValues(init);
    setValues(init[currentPrefillIndex] ?? createDefaults(cols));
    setErrors(localPrefillErrors[currentPrefillIndex] ?? {});
  };

  const loadSingleOrEdit = (erSource: any, cols: string[], defaults: Record<string, any>) => {
    if (erSource) {
      const er = erSource;
      cols.forEach((c) => {
        const val = getRowValueFromRow(er, c);
        if (typeof val !== 'undefined') defaults[c] = val;
      });
    }
    setValues(defaults);
  };

  useEffect(() => {
    if (!isOpen) return;
    const cols: string[] = selectedMaster?.tableData?.columns ?? [];
    const defaults = createDefaults(cols);

    if (Array.isArray(prefilledRows) && prefilledRows.length > 0) {
      const existingLen = Array.isArray(localPrefillValues) ? localPrefillValues.length : 0;
      if (existingLen === prefilledRows.length) {
        const local = localPrefillValues[currentPrefillIndex] ?? null;
        if (local) {
          setValues(local);
          setErrors(localPrefillErrors[currentPrefillIndex] ?? {});
        } else {
          setValues(defaults);
          setErrors(localPrefillErrors[currentPrefillIndex] ?? {});
        }
      } else {
        initLocalPrefillFromRows(prefilledRows, cols);
      }
    } else {
      const activePrefilled = editRow ?? null;
      loadSingleOrEdit(activePrefilled, cols, defaults);
    }

    if (!Array.isArray(prefilledRows) || prefilledRows.length <= 1) {
      setErrors({});
      setLocalPrefillErrors({});
    }
  }, [isOpen, selectedMaster, isEditMode, editRow, isPrefilledAdd, prefilledRows, currentPrefillIndex]);

  // Infer column data types from sample rows to drive validation behaviour.
  // Possible inferred types: 'integer', 'number', 'boolean', 'date', 'string'
  const columnTypes: Record<string, string> = React.useMemo(() => {
    const rows: any[] = selectedMaster?.tableData?.rows ?? [];
    const types: Record<string, string> = {};
    for (const col of colsAll) {
      types[col] = inferTypeFromRows(rows, col, 20);
    }
    return types;
  }, [selectedMaster, colsAll]);

  const isReadOnlyField = (fieldName: string) => {
    if (!fieldName) return false;
    const n = fieldName.toLowerCase();
    return /(^id$)|(^serial$)|(_id$)|(id$)|(created_date)|(createddate)|(table_data)|(tabledata)/.test(n);
  };

  const handleChange = (field: string, value: any) => {
    setValues(prev => ({ ...prev, [field]: value }));
    setErrors(prev => {
      const { [field]: _, ...rest } = prev;
      return rest;
    });
    // persist change into localPrefillValues for multi-prefill flows
    if (Array.isArray(prefilledRows) && prefilledRows.length > 0) {
      setLocalPrefillValues((prev) => {
        const copy = Array.isArray(prev) ? [...prev] : [];
        const entry = copy[currentPrefillIndex] ? { ...copy[currentPrefillIndex] } : {};
        entry[field] = value;
        copy[currentPrefillIndex] = entry;
        return copy;
      });
      // Clear any per-record error for this field
      setLocalPrefillErrors((prev) => {
        const copy = { ...(prev ?? {}) };
        const e = copy[currentPrefillIndex] ? { ...copy[currentPrefillIndex] } : {};
        if (e && Object.hasOwn(e, field)) {
          delete e[field];
          copy[currentPrefillIndex] = e;
        }
        return copy;
      });
    }
  };

  

  const validate = (overrideValues?: Record<string, any>, prefillIndex?: number) => {
    // delegate validation to small helpers to reduce complexity
    const next: Record<string, string> = {};

    const cols: string[] = mainCols ?? [];
    const vals = overrideValues ?? values ?? {};

    const getValidationMessageForField = (c: string, rawValue: string) => {
      if (isReadOnlyField(c)) return undefined;
      if (!rawValue) return 'Required';
      const norm = normalize(c);
      const schemaType = columnSchema?.[norm];
      const inferred = columnTypes[c] ?? 'string';
      const type = schemaType ?? inferred;
      if (type === 'integer' && !/^[-+]?\d+$/.test(rawValue)) return 'Enter a valid integer';
      if (type === 'number' && !/^[-+]?\d+(?:\.\d+)?$/.test(rawValue)) return 'Enter a valid number';
      if (type === 'boolean' && !/^(true|false)$/i.test(rawValue)) return 'Enter true/false';
      if (type === 'date' && Number.isNaN(Date.parse(rawValue))) return 'Enter a valid date (e.g. 2026-03-12)';
      return undefined;
    };

    const validateMainColumns = () => {
      for (const c of cols) {
        const v = (vals[c] ?? '').toString().trim();
        const msg = getValidationMessageForField(c, v);
        if (msg) next[c] = msg;
      }
    };

    const validateBuddySection = () => {
      if (!buddyColName || !contributionColName) return;
      if (!vals[buddyColName]) next[buddyColName] = 'Buddy is required';
      const cf = (vals[contributionColName] ?? '').toString().trim();
      if (!cf) {
        next[contributionColName] = 'Percentage is required';
        return;
      }

      const schemaType = columnSchema?.[normalize(contributionColName)];
      const isIntType = schemaType === 'integer';
      const numericRe = isIntType ? /^[-+]?\d+$/ : /^[+-]?\d+(?:\.\d+)?$/;
      if (!numericRe.test(cf)) {
        next[contributionColName] = isIntType ? 'Enter like +10 or -10' : 'Enter a valid number';
        return;
      }

      const num = isIntType ? Number.parseInt(cf, 10) : Number.parseFloat(cf);
      if (Number.isNaN(num) || num < -10 || num > 10) {
        next[contributionColName] = 'Enter a value between -10 and 10';
      }
    };

    validateMainColumns();
    validateBuddySection();

    if (typeof prefillIndex === 'number') {
      setLocalPrefillErrors((prev) => ({ ...(prev ?? {}), [prefillIndex]: next }));
      // also reflect current visible inline errors
      setErrors(next);
    } else {
      setErrors(next);
    }

    return Object.keys(next).length === 0;
  };

  const handleReset = () => {
    const cols: string[] = selectedMaster?.tableData?.columns ?? [];
    const defaults: Record<string, any> = {};
    cols.forEach((c) => { defaults[c] = ''; });
    setValues(defaults);
    setErrors({});
  };

  const handleClose = () => {
    onClose();
    setValues({});
    setErrors({});
    setIsSubmitting(false);
    setCurrentPrefillIndex(0);
    setLocalPrefillValues([]);
  };

  // Build a new row from current panel `values` or provided overrideValues/overrideIndex
  const buildNewRow = (overrideValues?: Record<string, any>, overrideIndex?: number) => {
    const srcValues: Record<string, any> = overrideValues ?? values ?? {};
    const newRow: Record<string, any> = {};
    const cols: string[] = selectedMaster?.tableData?.columns ?? [];

    // Helper: determine the value for a single column, extracted to reduce complexity
    const getColumnValue = (c: string, idx: number) => {
      // Preserve read-only values from matching prefilled row or editRow when available
      if (isReadOnlyField(c)) {
        // Determine active edit row: prefer prefilledRows when provided, otherwise fall back to editRow
        let activeEditRow = editRow;
        if (Array.isArray(prefilledRows) && prefilledRows.length > 0) {
          activeEditRow = (typeof overrideIndex === 'number')
            ? (prefilledRows[overrideIndex] ?? null)
            : (prefilledRows[currentPrefillIndex] ?? null);
        }
        if (activeEditRow) {
          const val = getRowValueFromRow(activeEditRow, c);
          if (typeof val !== 'undefined') return val;
        }
        if (c.toLowerCase().includes('id') || c.toLowerCase().includes('serial')) return String(Date.now() + idx);
        return srcValues[c] ?? '';
      }

      // Buddy column and defaults: use current source value or empty string
      if (c === buddyColName) return srcValues[c] ?? '';
      return srcValues[c] ?? '';
    };

    for (let idx = 0; idx < cols.length; idx++) {
      const c = cols[idx];
      newRow[c] = getColumnValue(c, idx);
    }
    newRow.serial = Date.now();
    return newRow;
  };

  async function saveRowToServer(newRow: Record<string, any>) {
    try {
      const baseUrl = process.env.REACT_APP_DATA_API_URL ?? '';
      const SAVE_API = `${baseUrl}/api/v1/data/Data/SaveData`;
      const cols: string[] = selectedMaster?.tableData?.columns ?? [];
      // Exclude the id column from the CSV header for add operations
      const headerCols = cols.filter((c) => normalize(c) !== 'id');
      const headers = ['_ops', 'id', ...headerCols].join('|');

      const escapeSingleQuotes = (str: string) => String(str ?? '').replace(/'/g, "''");
      const isNumeric = (v: any) => /^[+-]?\d+(?:\.\d+)?$/.test(String(v ?? ''));
      const quoteValue = (v: any) => {
        if (v === undefined || v === null || v === '') return "''";
        if (typeof v === 'boolean') return v ? 'true' : 'false';
        if (isNumeric(v)) return String(v);
        return `'${escapeSingleQuotes(String(v))}'`;
      };

      // Ensure boolean-like columns (e.g. toggle) default to true when creating a new row
      const adjustedRow = { ...newRow } as Record<string, any>;
      for (const colName of headerCols) {
        // Always force the `toggle` column to true for add operations (ignore user input)
        if (normalize(colName) === 'toggle') {
          adjustedRow[colName] = true;
          continue;
        }
        const inferredType = columnTypes[colName];
        if (inferredType === 'boolean' && (adjustedRow[colName] === undefined || adjustedRow[colName] === '')) {
          adjustedRow[colName] = true;
        }
      }

      const rowValues = headerCols.map((colName) => quoteValue(adjustedRow[colName]));
      const row = ['n', "''", ...rowValues].join('|');

      const body = {
        tableName: selectedMaster?.masterName ?? '',
        csvData: [headers, row],
        hasHeaders: true,
        uniqueColumn: 'id'
      };

      await axios.post(SAVE_API, body);
      return true;
    } catch (err) {
      console.error('Failed to save new row to API:', err);
      return false;
    }
  }

  // Helpers moved out of handleSubmit to reduce its cognitive complexity
  const saveCurrentPanelToLocal = () => {
    setLocalPrefillValues((prev) => {
      const copy = Array.isArray(prev) ? [...prev] : [];
      copy[currentPrefillIndex] = { ...(copy[currentPrefillIndex] ?? {}), ...(values ?? {}) };
      return copy;
    });
  };

  const validateRecord = (vals: Record<string, any>, idx?: number) => {
    return validate(vals, typeof idx === 'number' ? idx : undefined);
  };

  const processSequentialUpdates = async (total: number) => {
    setIsSubmitting(true);
    if (typeof onUpdateRow !== 'function') {
      setErrors((prev) => ({ ...prev, _global: 'Update handler not provided' }));
      setIsSubmitting(false);
      return false;
    }

    saveCurrentPanelToLocal();

    for (let idx = 0; idx < total; idx++) {
      const vals = localPrefillValues?.[idx] ?? prefilledRows?.[idx] ?? {};

      if (!validateRecord(vals, idx)) {
        setCurrentPrefillIndex(idx);
        setErrors(localPrefillErrors[idx] ?? {});
        setIsSubmitting(false);
        return false;
      }

      const rowToUpdate = buildNewRow(vals, idx);
      const ok = await onUpdateRow(rowToUpdate);
      if (!ok) {
        setLocalPrefillErrors((prev) => ({ ...(prev ?? {}), [idx]: { _global: 'Failed to update record on server' } }));
        setCurrentPrefillIndex(idx);
        setErrors({ _global: 'Failed to update record on server' });
        setIsSubmitting(false);
        return false;
      }
    }

    setIsSubmitting(false);
    return true;
  };
  // Extracted helpers to simplify handleSubmit and reduce cognitive complexity
  const handleMultiPrefillNext = () => {
    const lastIndex = prefilledRows ? (prefilledRows.length - 1) : 0;
    const existing = (Array.isArray(localPrefillValues) && localPrefillValues[currentPrefillIndex]) ? localPrefillValues[currentPrefillIndex] : {};
    const merged = { ...(existing ?? {}), ...(values ?? {}) };

    if (!validateRecord(merged, currentPrefillIndex)) return false;

    setLocalPrefillValues((prev) => {
      const copy = Array.isArray(prev) ? [...prev] : [];
      copy[currentPrefillIndex] = merged;
      return copy;
    });
    setCurrentPrefillIndex((i) => Math.min(lastIndex, i + 1));
    return true;
  };

  const handleSingleFlow = async () => {
    if (!validate()) return;
    setIsSubmitting(true);

    const newRow = buildNewRow();
    if ((isEditMode || isPrefilledAdd) && typeof onUpdateRow === 'function') {
      const ok = await onUpdateRow(newRow);
      setIsSubmitting(false);
      if (ok) {
        handleClose();
      } else {
        setErrors((prev) => ({ ...prev, _global: 'Failed to update record on server' }));
      }
      return;
    }

    const savedToServer = await saveRowToServer(newRow);
    setIsSubmitting(false);
    if (savedToServer) {
      onAddRow?.(newRow);
      handleClose();
    } else {
      setErrors((prev) => ({ ...prev, _global: 'Failed to save record to server' }));
    }
  };

  const handleSubmit = async () => {
    if (isSubmitting) return;

    const multiPrefilled = Array.isArray(prefilledRows) && prefilledRows.length > 1;

    try {
      if (multiPrefilled) {
        const total = prefilledRows?.length ?? 0;
        const lastIndex = Math.max(0, total - 1);

        if (currentPrefillIndex < lastIndex) {
          // perform Next behaviour
          handleMultiPrefillNext();
          return;
        }

        // Final Submit for multi-prefill
        const okAll = await processSequentialUpdates(total);
        if (okAll) handleClose();
        return;
      }

      await handleSingleFlow();
    } catch (err) {
      console.error('Failed to create row:', err);
      setIsSubmitting(false);
    }
  };

  const submitButtonLabelText = React.useMemo(() => {
    if (Array.isArray(prefilledRows) && prefilledRows.length > 1) {
      return currentPrefillIndex < (prefilledRows.length - 1) ? 'Next' : 'Submit';
    }
    if (isPrefilledAdd) return 'Submit';
    if (isEditMode) return 'Save';
    return 'Add';
  }, [prefilledRows, currentPrefillIndex, isPrefilledAdd, isEditMode]);

  return (
    <React.Suspense fallback={<div />}>
      <Panel
        isOpen={isOpen}
        onClose={handleClose}
        title={`${isEditMode ? 'Edit' : 'Add'} ${selectedMaster?.masterName ?? ''}`}
        resetButtonLabel={
          Array.isArray(prefilledRows) && prefilledRows.length > 1 ? 'Back' : 'Reset'
        }
        submitButtonLabel={submitButtonLabelText}
        onReset={() => {
          // When multiple prefilled rows are present, treat Reset as Back navigation
          if (Array.isArray(prefilledRows) && prefilledRows.length > 1) {
            if (currentPrefillIndex > 0) {
              // save current values into localPrefillValues before navigating back
              setLocalPrefillValues((prev) => {
                const copy = Array.isArray(prev) ? [...prev] : [];
                copy[currentPrefillIndex] = { ...(copy[currentPrefillIndex] ?? {}), ...(values ?? {}) };
                return copy;
              });
              setCurrentPrefillIndex((i) => Math.max(0, i - 1));
            }
            return;
          }
          handleReset();
        }}
        onSubmit={handleSubmit}
        // Keep Add button clickable even when validation fails; only disable while submitting
        submitButtonDisabled={isSubmitting}
        showResetButton
        showSubmitButton
        enableBlur={false}
        className="master-add-panel"
      >
        <Box className="amp-inner">
          <Typography className="amp-instruction">Please enter all required information</Typography>
          {(mainCols ?? []).map((c: string) => (
            <React.Suspense key={c} fallback={<div />}>
              <ConditionalField
                label={beautifyHeader(c)}
                value={values[c] ?? ''}
                onChange={(v: any) => handleChange(c, v)}
                placeholder={`Enter ${beautifyHeader(c)}`}
                required={!isReadOnlyField(c)}
                disabled={isReadOnlyField(c)}
                readOnly={isReadOnlyField(c)}
                error={!!errors[c]}
                errorMessage={errors[c]}
              />
            </React.Suspense>
          ))}

          {(buddyColName && contributionColName) && (
            <Box>
              <Typography className="amp-buddy-title">Buddy Mapping</Typography>
              <Typography className="amp-instruction">Please map buddy and percentage.</Typography>
              <Typography className="amp-instruction">The percentage value can be negative.</Typography>
              <Box className="amp-buddy-row">
                <Box className="amp-buddy-left">
                  <SelectField
                    label="Buddy"
                    value={values[buddyColName] ?? ''}
                    onChange={(v: any) => handleChange(buddyColName, v)}
                    options={buddyOptionLabels ?? []}
                    placeholder="Select"
                    required={true}
                    error={!!errors[buddyColName]}
                    errorMessage={errors[buddyColName]}
                  />
                </Box>
                <Box className="amp-buddy-right">
                  <React.Suspense fallback={<div />}>
                    <ConditionalField
                      label="Percentage"
                      value={values[contributionColName] ?? ''}
                      onChange={(v: any) => handleChange(contributionColName, v)}
                      placeholder={'Enter like +10 or -10'}
                      required={true}
                      error={!!errors[contributionColName]}
                      errorMessage={errors[contributionColName]}
                      endAdornment={
                        <InputAdornment position="end">
                          <Box className="amp-percent">%</Box>
                        </InputAdornment>
                      }
                    />
                  </React.Suspense>
                </Box>
              </Box>
            </Box>
          )}
        </Box>
      </Panel>
    </React.Suspense>
  );
};

export default AddMasterPanel;
