import React, { memo, Suspense } from 'react';
import { IconButton, Box } from '@mui/material';
const CustomRadio = React.lazy(() => import('commonApp/CustomRadio'));

interface CurrencyDefaultCellRendererProps {
  data: any;
  isEditMode: boolean;
  onSetDefault: (currencyCode: string) => void;
  defaultCurrency: string[];
  isDefault: string | null;
  isPrePopulated: boolean;
}

const CurrencyDefaultCellRenderer: React.FC<CurrencyDefaultCellRendererProps> = memo(({ 
  data, 
  isEditMode, 
  onSetDefault, 
  defaultCurrency,
  isDefault,
  isPrePopulated 
}) => {
  const handleClick = () => {
    onSetDefault(data.currencyCode);
  };

  return (
    <IconButton
      disabled={!isEditMode}
      onClick={handleClick}
      size="small"
      aria-label={`Set ${data.currencyCode} as default`}
      sx={{
        opacity: 1,
        cursor: isEditMode ? 'pointer' : 'default',
        padding: '0',
        transition: 'none',
        '&:hover': {
          backgroundColor: 'transparent'
        },
        '&:active': {
          backgroundColor: 'transparent'
        },
        '&:focus': {
          backgroundColor: 'transparent'
        },
        '&:focus-visible': {
          backgroundColor: 'transparent'
        }
      }}
    >
      <Suspense fallback={<Box sx={{ width: 18, height: 18 }} />}>
        <CustomRadio
          checked={isDefault === data.currencyCode}
          onChange={handleClick}
          disabled={!isEditMode || isPrePopulated}
          className="currency-default-radio"
        />
      </Suspense>
    </IconButton>
  );
}, (prevProps, nextProps) => {
  // Custom comparison function for better performance
  return (
    prevProps.data.currencyCode === nextProps.data.currencyCode &&
    prevProps.isEditMode === nextProps.isEditMode &&
    prevProps.defaultCurrency === nextProps.defaultCurrency &&
    prevProps.isDefault === nextProps.isDefault &&
    prevProps.isPrePopulated === nextProps.isPrePopulated &&
    prevProps.onSetDefault === nextProps.onSetDefault
  );
});

export default CurrencyDefaultCellRenderer;
