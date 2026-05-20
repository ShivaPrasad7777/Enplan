import React, { useEffect, useState } from 'react';
import { Popover, Box, Button, Typography } from '@mui/material';
import ActionButton from 'commonApp/ActionButton';
import CustomTooltip from 'commonApp/CustomTooltip';
import CloseIcon from 'commonApp/CloseIcon';
import SelectField from 'commonApp/SelectField';

interface Props {
  open?: boolean;
  anchorEl?: HTMLElement | null;
  onClose: () => void;
  tables?: string[];
  // optional loader to fetch columns for a table
  loadColumns?: (tableName: string) => Promise<string[]>;
  initialTable?: string;
  initialColumn?: string;
  onApply: (table: string, column: string) => void;
  // Optional custom header text for the modal. Defaults to 'Select Column'.
  headerTitle?: string;
  // Optional short, prominent helper title shown underneath the header.
  helperTitle?: string;
  // Optional descriptive helper text shown below the helper title.
  helperDescription?: string;
}

const SelectColumnModal: React.FC<Props> = ({
  open = false,
  anchorEl = null,
  onClose,
  tables = [],
  loadColumns,
  initialTable,
  initialColumn,
  onApply,
  // Optional custom header text for the modal.
  headerTitle,
  // Optional short, prominent helper title shown underneath the header.
  helperTitle,
  // Optional descriptive helper text shown below the helper title.
  helperDescription,
}) => {
  const [selectedTable, setSelectedTable] = useState<string>(initialTable ?? '');
  const [columns, setColumns] = useState<string[]>(initialColumn ? [initialColumn] : []);
  const [selectedColumn, setSelectedColumn] = useState<string>(initialColumn ?? '');
  const loadingColumnsRef = React.useRef(false);
  const selectedColumnRef = React.useRef<string>(selectedColumn);

  useEffect(() => {
    selectedColumnRef.current = selectedColumn;
  }, [selectedColumn]);

  useEffect(() => {
    if (!open && !anchorEl) return;
    setSelectedTable(initialTable ?? '');
    setSelectedColumn(initialColumn ?? '');
  }, [open, anchorEl, initialTable, initialColumn]);

  useEffect(() => {
    let mounted = true;
    if (!selectedTable) {
      setColumns([]);
      setSelectedColumn('');
      return () => { mounted = false; };
    }

    if (loadColumns) {
      loadingColumnsRef.current = true;
      loadColumns(selectedTable)
        .then((cols) => {
          if (!mounted) return;
          const validCols = (cols ?? []).filter((c) => !c.toLowerCase().includes('id'));
          setColumns(validCols);
          if (validCols && validCols.length > 0) {
            // Use functional state update to avoid overwriting a user's selection
            // that may have occurred while the loader was resolving.
            setSelectedColumn((prev) => {
              if (initialColumn && selectedTable === initialTable && validCols.indexOf(initialColumn) !== -1) {
                return initialColumn;
              }
              if (prev) return prev;
              return validCols[0];
            });
          }
        })
        .catch(() => {
          if (!mounted) return;
          setColumns([]);
          setSelectedColumn('');
        })
        .finally(() => { if (mounted) loadingColumnsRef.current = false; });
    } else if (initialColumn && selectedTable === initialTable) {
      // No loader provided but an initial column was supplied for the opened modal;
      // preserve that selection so the Apply button can be used immediately —
      // but don't show columns that contain 'id'.
      if (initialColumn.toLowerCase().includes('id')) {
        setColumns([]);
        setSelectedColumn('');
      } else {
        setColumns([initialColumn]);
        setSelectedColumn(initialColumn);
      }
    } else {
      setColumns([]);
      setSelectedColumn('');
    }

    return () => { mounted = false; };
  }, [selectedTable, loadColumns, initialTable, initialColumn]);

  const handleApply = () => {
    if (selectedTable && selectedColumn) {
      onApply(selectedTable, selectedColumn);
    }
  };

  const popoverOpen = Boolean(anchorEl) || open;

  return (
    <Popover
      open={popoverOpen}
      anchorEl={anchorEl}
      onClose={onClose}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      transformOrigin={{ vertical: 'top', horizontal: 'center' }}
      slotProps={{ paper: { elevation: 4, sx: { width: { xs: '95%', sm: 520 }, p: '10px', borderRadius: 2, minWidth: 360 } } }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid rgba(242,242,240,1)', pb: 1 }}>
        {/* Modal header: use `headerTitle` when provided, otherwise fall back to 'Select Column'. */}
        <Typography sx={{ fontWeight: 600, fontSize: '16px', color: '#3C4043' }}>{headerTitle ?? 'Select Column'}</Typography>
        <CustomTooltip title="Close" placement="bottom" arrow followCursor={false}>
          <ActionButton
            icon={<CloseIcon bare />}
            onClick={onClose}
            text={null}
            sx={{ width: 25, height: 25, minWidth: 'auto', padding: 0, color: '#6c757d' }}
            contentSx={{ width: 'auto' }}
            disableRipple
          />
        </CustomTooltip>
      </Box>

      <Box sx={{ py: '12px', px: '0px' }}>
        {/* Helper title: shown below the header; defaults to a short instruction when not supplied. */}
        <Typography variant="subtitle2" sx={{ color: '#0E66D3', fontWeight: 600, mb: 0.5 }}>{helperTitle ?? 'Select Table and Column for Data Mapping'}</Typography>
        {/* Helper description: longer explanatory text; falls back to a simple instruction if omitted. */}
        <Typography variant="body2" color="text.secondary">{helperDescription ?? 'Select the table and column to be mapped for the column.'}</Typography>
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2, px: 0 }}>
        <Box>
          <SelectField
            label="Table"
            value={selectedTable}
            onChange={(v: string) => setSelectedTable(v)}
            options={tables}
            placeholder="Select"
            required
          />
        </Box>

        <Box>
          <SelectField
            label="Column"
            value={selectedColumn}
            onChange={(v: string) => setSelectedColumn(v)}
            options={columns}
            placeholder="Select"
            required
          />
        </Box>
      </Box>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: '12px', px: 0, pb: 1 }}>
        <Button
          size="small"
          onClick={onClose}
          color="inherit"
          startIcon={<Box component="span" sx={{ fontSize: 16 }}>✕</Box>}
          sx={{
            color: '#0E9A8A',
            textTransform: 'none',
            minWidth: 64,
            height: 32,
            padding: '4px 10px',
            fontSize: '0.875rem'
          }}
        >
          Cancel
        </Button>

        <Button
          size="small"
          variant="outlined"
          onClick={handleApply}
          disabled={!selectedTable || !selectedColumn}
          startIcon={<Box component="span" sx={{ fontSize: 13 }}>✔︎</Box>}
          sx={{
            borderColor: '#0E9A8A',
            color: '#0E9A8A',
            textTransform: 'none',
            borderRadius: '16px',
            minWidth: 84,
            height: 32,
            padding: '4px 12px',
            fontSize: '0.875rem'
          }}
        >
          Apply Selection
        </Button>
      </Box>
    </Popover>
  );
};

export default SelectColumnModal;
