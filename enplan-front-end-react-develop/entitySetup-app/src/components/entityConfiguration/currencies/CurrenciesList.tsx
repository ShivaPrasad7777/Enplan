import React from 'react';
import { Box, Paper } from '@mui/material';
import ListHeader from '../shared/ListHeader';
import { renderListItems } from '../shared/listUtils';
import { commonStyles, entityConfigurationStyles } from '../styles';
import { defaultSearchFieldStyle, defaultSearchFieldPlaceholder } from 'commonApp/SearchField';
const SearchField = React.lazy(() => import('commonApp/SearchField'));

interface CurrenciesListProps {
  currencies: any[];
  currenciesLoading: boolean;
  onLoadingChange?: (isLoading: boolean) => void;
  currencySearch: string;
  setCurrencySearch: (value: string) => void;
  selectedCurrencies: string[];
  handleCurrencyToggle: (currencyCode: string) => void;
  isEditMode: boolean;
  prePopulatedCurrencies: string[];
  defaultCurrency: string[];
  isDefault: string | null;
}

const CurrenciesList: React.FC<CurrenciesListProps> = ({
  currencies,
  currenciesLoading,
  onLoadingChange,
  currencySearch,
  setCurrencySearch,
  selectedCurrencies,
  handleCurrencyToggle,
  isEditMode,
  prePopulatedCurrencies,
  defaultCurrency,
  isDefault
}) => {
  React.useEffect(() => {
    if (typeof (onLoadingChange) === 'function') onLoadingChange(currenciesLoading);
  }, [currenciesLoading, onLoadingChange]);
  return (
    <Paper
      sx={{
        ...commonStyles.basePaper,
        ...entityConfigurationStyles.listPaper,
        width: '100%',
        maxWidth: '320px',
        height: '100%',
        paddingTop: '12px',
        boxSizing: 'border-box'
      }}
    >
      <ListHeader
        title="Currencies List"
        count={selectedCurrencies.length}
        total={currencies.length}
      />

      <Box
        sx={{
          opacity: isEditMode ? 1 : 0.5, 
          pointerEvents: isEditMode ? 'auto' : 'none',
        }}
      >
        <SearchField
          value={currencySearch}
          onChange={setCurrencySearch}
          triggerOnEnterOnly={true}
          placeholder={defaultSearchFieldPlaceholder}
          customStyle={defaultSearchFieldStyle}
          disabled={!isEditMode}
        />
      </Box>

      <Box sx={entityConfigurationStyles.listDivider} />

      <Box
        sx={{
          ...entityConfigurationStyles.listContent,
          ...commonStyles.listContainer,
          width: '100%',
          boxSizing: 'border-box'
        }}
      >
        {renderListItems(
          {
            items: currencies,
            isLoading: currenciesLoading,
            searchTerm: currencySearch,
            searchField: 'currencyName',
            displayField: 'currencyName',
            idField: 'id',
            selectedItems: selectedCurrencies,
            onToggle: handleCurrencyToggle,
            loadingMessage: 'Loading currencies...',
            emptyMessage: 'No currencies available',
            prePopulatedItems: prePopulatedCurrencies,
            defaultCurrency,
            isDefault,
          },
          isEditMode
        )}
      </Box>
    </Paper>
  );
};

export default CurrenciesList;
