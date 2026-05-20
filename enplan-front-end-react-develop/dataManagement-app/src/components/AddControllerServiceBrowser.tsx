import React, { useState, useMemo, useRef } from 'react';
import { AgGridReact } from 'ag-grid-react';
import 'ag-grid-community/styles/ag-grid.css';
import 'ag-grid-community/styles/ag-theme-alpine.css';
import { ControllerServiceType } from '../data/controllerServiceTypes';
import { nifiApiService } from '../api/nifi/nifiApiService';
// Use ReusablePanel wrapper so we can supply a custom width
import ReusablePanel from './common/ReusablePanel';

import './AddControllerServiceBrowser.scss';
import GridStyles from './Grid/GridStyles';
import {
  getDefaultColDef,
} from './common/browserUtils';
import { createBrowserColumnDefs, filterServices } from './common/browserGridUtils';
import { createTransformApiResponse } from './common/browserTransformers';
import { useDrawerState, useSearchState, useBrowserData } from './common/browserHooks';
import { createGridOptions } from './common/browserRowUtils';
import { getProcessGroupId, createServiceSelectHandler } from './common/browserServiceUtils';
import BrowserDetailsPanel from './common/BrowserDetailsPanel';
import BrowserSearchSection from './common/BrowserSearchSection';
import BrowserGridSection from './common/BrowserGridSection';


interface AddControllerServiceBrowserProps {
  open: boolean;
  onClose: () => void;
  onSelectService?: (service: ControllerServiceType) => void;
}

const AddControllerServiceBrowser: React.FC<AddControllerServiceBrowserProps> = ({ 
  open, 
  onClose, 
  onSelectService 
}) => {
  const gridRef = useRef<AgGridReact>(null);
  const gridContainerRef = useRef<HTMLDivElement>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  
  // Use shared hooks
  const isDrawerReady = useDrawerState(open);
  const { searchTerm, isSearchActive, handleSearchClick, handleSearchClose, handleSearchChange } = useSearchState();
  
  // Transform NiFi API response to ControllerServiceType format
  const transformApiResponse = createTransformApiResponse<ControllerServiceType>('controllerServiceTypes', 'cst-');
  
  // Use shared data fetching hook
  const {
    data: services,
    loadingError,
    selectedItem: selectedService,
    setSelectedItem: setSelectedService,
  } = useBrowserData<ControllerServiceType>(
    open,
    () => nifiApiService.getControllerServiceTypes(),
    transformApiResponse,
    'controller service types'
  );

  // Filter services based on search term
  const filteredServices = useMemo(() => filterServices(services, searchTerm), [searchTerm, services]);

  // Clear search state when the drawer/panel is closed so previous searches don't persist
  React.useEffect(() => {
    if (!open) {
      handleSearchClose();
    }
  }, [open, handleSearchClose]);


  // Handle service selection - update selected item but don't manipulate
  // AG Grid row classes or force selection visuals.
  const handleServiceSelect = React.useCallback((service: ControllerServiceType) => {
    // Ensure the service has an ID before proceeding
    if (!service?.id) return;
    const handler = createServiceSelectHandler<ControllerServiceType>(setSelectedService);
    handler(service);
    // Note: We do not manipulate AG Grid's internal selection or row classes here.
  }, [setSelectedService]);

  const handleAddService = async () => {
    if (!selectedService || isCreating) return;
    
    setIsCreating(true);
    setCreateError(null);
    
    try {
      const processGroupId = await getProcessGroupId();

      if (!selectedService.fullType) {
        throw new Error('Full type name missing for selected service');
      }

      if (!selectedService.bundle) {
        throw new Error('Bundle information missing for selected service');
      }

      const response = await nifiApiService.createControllerService(
        processGroupId,
        selectedService.fullType,
        selectedService.bundle
      );

      console.log('Controller service created successfully:', response);

      onClose();

      if (onSelectService) {
        setTimeout(() => {
        onSelectService(selectedService);
        }, 100);
      }
    } catch (error: any) {
      console.error('Failed to create controller service:', error);
      const errorMessage = error.message || 'Failed to create controller service';
      setCreateError(errorMessage);
    } finally {
      setIsCreating(false);
    }
  };

  // Column definitions
  const columnDefs = React.useMemo(() => createBrowserColumnDefs(
    searchTerm,
    handleServiceSelect,
    'restricted-service-icon',
    'controller-service-row-selected'
  ), [searchTerm, handleServiceSelect]);

  const defaultColDef = useMemo(() => getDefaultColDef(), []);


  // Note: row-class-based highlight removed; selection state maintained
  // for details panel but no visual class is applied here.

  const gridOptions = React.useMemo(() => createGridOptions(
    // No onRowClicked handler to manipulate selection visuals; selection is managed via state and details panel only.
    undefined,
    undefined, // Let AG Grid compute row heights (autoHeight on tags column)
    handleServiceSelect,
    "<div style='padding: 20px; font-family: InterTight-Regular, Inter Tight, sans-serif; color: #5B6061;'>No controller services found matching your search.</div>",
    false // Only Type column triggers selection
  ), [handleServiceSelect]);

  // Selection state is kept but no custom row highlight class is applied.

  return (
    <React.Suspense fallback={<div>Loading...</div>}>
      <GridStyles />
      <ReusablePanel
        isOpen={open}
        width="588px"
        className="controller-service-panel"
        onClose={onClose}
        title="Add Controller Service"
        resetButtonLabel="Cancel"
        submitButtonLabel="Add"
        onReset={onClose}
        onSubmit={handleAddService}
        submitButtonDisabled={!selectedService || isCreating}
        showResetButton={true}
        showSubmitButton={true}
        enableBlur={false}
      >
        <div className="controller-service-browser__container">

        {/* Search and Count */}
        <BrowserSearchSection
          searchTerm={searchTerm}
          filteredCount={filteredServices.length}
          totalCount={services.length}
          isSearchActive={isSearchActive}
          handleSearchClick={handleSearchClick}
          handleSearchChange={handleSearchChange}
          handleSearchClose={handleSearchClose}
          allItemsText="All Controller Services"
          className="controller-service-browser"
        />

        {/* AgGrid Table */}
        <BrowserGridSection
          loadingError={loadingError}
          isDrawerReady={isDrawerReady}
          gridRef={gridRef}
          gridContainerRef={gridContainerRef}
          rowData={filteredServices}
          columnDefs={columnDefs}
          defaultColDef={defaultColDef}
          gridOptions={gridOptions}
          entityName="controller services"
          gridContainerClassName="controller-service-browser__grid-container"
          gridWrapperClassName="controller-service-browser__grid-wrapper"
        />

        {/* Selected Service Details Panel */}
        <BrowserDetailsPanel
          selectedItem={selectedService}
          createError={createError}
          className="controller-service-browser__details"
          unknownItemName="Unknown Service"
          noDescriptionText="No description available for this controller service."
        />

      </div>
      </ReusablePanel>
    </React.Suspense>
  );
};

export default AddControllerServiceBrowser;