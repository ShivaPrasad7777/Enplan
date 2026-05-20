import React  from 'react';
import { Box, Paper } from '@mui/material';
import ListHeader from '../shared/ListHeader';
import { renderListItems } from '../shared/listUtils';
import { commonStyles, entityConfigurationStyles } from '../styles';
import { defaultSearchFieldStyle, defaultSearchFieldPlaceholder } from 'commonApp/SearchField';
const SearchField = React.lazy(() => import('commonApp/SearchField'));

interface CountriesListProps {
  allCountries: string[];
  isLoadingCountries: boolean;
  onLoadingChange?: (isLoading: boolean) => void;
  countrySearch: string;
  setCountrySearch: (value: string) => void;
  selectedCountries: string[];
  handleCountryToggle: (country: string) => void;
  isEditMode: boolean;
  prePopulatedCountries: string[];
}

const CountriesList: React.FC<CountriesListProps> = ({
  allCountries,
  isLoadingCountries,
  onLoadingChange,
  countrySearch,
  setCountrySearch,
  selectedCountries,
  handleCountryToggle,
  isEditMode,
  prePopulatedCountries,
}) => {
  React.useEffect(() => {
    if (typeof (onLoadingChange) === 'function') onLoadingChange(isLoadingCountries);
  }, [isLoadingCountries, onLoadingChange]);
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
        title="Countries List"
        count={selectedCountries.length}
        total={allCountries.length}
      />

      
        <Box
          sx={{
            opacity: isEditMode ? 1 : 0.5, 
            pointerEvents: isEditMode ? 'auto' : 'none',
          }}
        >
          <SearchField
            value={countrySearch}
            onChange={setCountrySearch}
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
            items: allCountries.map((country) => ({ country, id: country })),
            isLoading: isLoadingCountries,
            searchTerm: countrySearch,
            searchField: 'country',
            displayField: 'country',
            idField: 'id',
            selectedItems: selectedCountries,
            onToggle: handleCountryToggle,
            loadingMessage: 'Loading countries...',
            emptyMessage: 'No countries available',
            prePopulatedItems: prePopulatedCountries,
          },
          isEditMode
        )}
      </Box>
    </Paper>
  );
};

export default CountriesList;
