// ProcessGroupBoxColumnDefs.tsx - AG Grid column definitions
import React from 'react';
import { Box, Typography } from '@mui/material';
import { PropertyCellRenderer } from './ProcessGroupBoxCellRenderers';
import { ArrowUp, TrashCan, InformationFilled } from '@carbon/icons-react';
const IconWithTooltip = React.lazy(() => import('commonApp/IconWithTooltip'));
import ButtonComposer from 'commonApp/ButtonComposer';
import { commonColumnConfig, actionButtonSx } from './ProcessGroupBoxColumnDefsUtils';

interface CreatePropertiesColumnDefsParams {
  setSelectedValueProperty: (prop: { name: string; value: string }) => void;
  setValueDropdownText: (text: string) => void;
  setValueSetEmptyString: (value: boolean) => void;
  setValueDropdownAnchor: (anchor: HTMLElement | null) => void;
  setSelectedProperty: (prop: { name: string; value: string }) => void;
  setParameterName: (name: string) => void;
  setParameterValue: (value: string) => void;
  setSetEmptyString: (value: boolean) => void;
  setSensitiveValue: (value: 'Yes' | 'No') => void;
  setParameterDescription: (desc: string) => void;
  setShowEditParameterPanel: (show: boolean) => void;
  setProperties: React.Dispatch<React.SetStateAction<Record<string, string>>>;
}

export const createPropertiesColumnDefs = ({
  setSelectedValueProperty,
  setValueDropdownText,
  setValueSetEmptyString,
  setValueDropdownAnchor,
  setSelectedProperty,
  setParameterName,
  setParameterValue,
  setSetEmptyString,
  setSensitiveValue,
  setParameterDescription,
  setShowEditParameterPanel,
  setProperties,
}: CreatePropertiesColumnDefsParams) => [
  {
    field: 'property',
    headerName: 'Property',
    width: 133,
    // Allow wrapped text and let AG Grid auto-size row height
    wrapText: true,
    autoHeight: true,
    ...commonColumnConfig,
    cellClass: 'properties-cell',
    cellStyle: {
      // Merge with commonCellStyle from utils which sets display/flex
      display: 'flex',
      alignItems: 'center',
      padding: '4px 0',
      width: '100%',
      minWidth: 0,
      gap: '4px',
      boxSizing: 'border-box',
      whiteSpace: 'normal',
      wordWrap: 'break-word',
      wordBreak: 'break-word',
      overflow: 'visible'
    },
    cellRenderer: (params: any) => (
      <Box className="properties-property-inner" sx={{ 
        display: 'flex',
        alignItems: 'center',
        height: '100%',
        padding: '4px 0',
        width: '100%',
        minWidth: 0,
        gap: '4px',
        overflow: 'visible',
        boxSizing: 'border-box'
      }}>
        <Typography sx={{
          fontSize: '12px',
          color: '#4A4E52',
          flex: '1 1 auto',
          overflow: 'visible',
          textOverflow: 'initial',
          whiteSpace: 'normal',
          wordWrap: 'break-word',
          wordBreak: 'break-word',
          minWidth: 0,
          lineHeight: '1.2',
          paddingRight: '0px'
        }}>
          {params.value}
        </Typography>
        <React.Suspense fallback={<span />}>
          <IconWithTooltip
            title={`Information about ${params.value}`}
            placement="top"
            icon={(
              <Box sx={{ 
                flexShrink: 0, 
                flexGrow: 0,
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                width: '14px', 
                height: '14px',
                minWidth: '14px',
                marginLeft: 'auto',
                color: '#6c757d',
                cursor: 'default',
                transition: 'color 120ms ease-in-out',
                '&:hover': { color: '#87CEEB' }
              }}>
                <InformationFilled size={14} />
              </Box>
            )}
          />
        </React.Suspense>
      </Box>
    ),
  },
  {
    field: 'value',
    headerName: 'Value',
    width: 90,
    // Allow wrapped text in Value column as well
    wrapText: true,
    autoHeight: true,
    cellStyle: {
      display: 'flex',
      alignItems: 'center',
      padding: '4px 0',
      width: '100%',
      minWidth: 0,
      gap: '4px',
      boxSizing: 'border-box',
      whiteSpace: 'normal',
      wordWrap: 'break-word',
      wordBreak: 'break-word',
      overflow: 'visible'
    },
    cellRenderer: (params: any) => (
      <PropertyCellRenderer value={params.value} />
    ),
  },
  {
    field: 'actions',
    headerName: '',
    width: 87,
    sortable: false,
    filter: false,
    suppressHeaderMenuButton: true,
    cellRenderer: (params: any) => {
      const buttons = [
        {
          id: 'edit',
          icon: <ArrowUp size={14} style={{ color: '#6c757d' }} />,
          variant: 'icon-only',
          tooltip: 'Edit Parameter',
          tooltipPlacement: 'top',
          disabled: true,
          sx: { ...actionButtonSx, opacity: 0.3, cursor: 'not-allowed', pointerEvents: 'none' },
        },
        {
          id: 'delete',
          icon: <TrashCan size={14} style={{ color: '#6c757d' }} />,
          variant: 'icon-only',
          tooltip: 'Delete',
          tooltipPlacement: 'top',
          onClick: (e?: React.MouseEvent) => {
            e?.stopPropagation();
            setProperties(prev => {
              const newProps = { ...prev };
              delete newProps[params.data.propertyName];
              return newProps;
            });
          },
          sx: actionButtonSx,
        },
      ];

      return <ButtonComposer buttons={buttons} showDividers={false} />;
    },
  },
];

export const propertiesDefaultColDef = {
  resizable: true,
  suppressMovable: true,
};
