import { useState, useMemo } from 'react';
import { EntityModel } from '../services/entitySetupService';

/**
 * Filter entities based on search term
 */
const filterEntitiesBySearchTerm = (entities: EntityModel[], searchTerm: string): EntityModel[] => {
  if (!searchTerm) return entities;
  
  const lowerSearchTerm = searchTerm.toLowerCase();
  return entities.filter((entity) => {
    const address = [entity.addressLine1, entity.addressLine2, entity.country, entity.state, entity.city, entity.pinZipCode]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
    return (
      (entity.legalBusinessName || '').toLowerCase().includes(lowerSearchTerm) ||
      (entity.displayName || '').toLowerCase().includes(lowerSearchTerm) ||
      (entity.entityType || '').toLowerCase().includes(lowerSearchTerm) ||
      address.includes(lowerSearchTerm)
    );
  });
};

export const useEntitySearch = (entities: EntityModel[]) => {
  const [isSearchActive, setIsSearchActive] = useState<boolean>(false);
  const [searchValue, setSearchValue] = useState<string>('');

  // Filter entities based on search term using useMemo
  const filteredEntities = useMemo(() => {
    return filterEntitiesBySearchTerm(entities, searchValue);
  }, [entities, searchValue]);

  // Handle search icon click
  const handleSearchClick = () => {
    setIsSearchActive(true);
    setSearchValue('');
  };

  // Handle search input change
  const handleSearchChange = (value: string) => {
    setSearchValue(value);
  };

  // Handle search close
  const handleSearchClose = () => {
    setIsSearchActive(false);
    setSearchValue('');
  };

  return {
    filteredEntities,
    isSearchActive,
    searchValue,
    handleSearchClick,
    handleSearchChange,
    handleSearchClose
  };
};
