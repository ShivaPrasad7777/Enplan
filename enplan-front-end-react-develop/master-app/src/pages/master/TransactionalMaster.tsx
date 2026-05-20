import React, { useState, useMemo, useCallback } from 'react';
import { Box } from '@mui/material';
import ListToolbar from 'commonApp/ListToolbar';
import MasterTable from './MasterTable';
import { ModuleRegistry, AllCommunityModule } from 'ag-grid-community';
import 'ag-grid-community/styles/ag-grid.css';
import 'ag-grid-community/styles/ag-theme-alpine.css';
import './masterGridOverrides.css';
import { createEllipsisCellRenderer } from 'commonApp/cellRenderers';
import useMasterNavigation from './useMasterNavigation';
import { fetchMastersFromApi, MasterModel } from '../../services/masterFetchService';

ModuleRegistry.registerModules([AllCommunityModule]);

// Simple in-memory cache to avoid full reload flash when navigating.
// This module-level cache persists for the lifetime of the page and
// allows this list to display quickly when the user navigates back
// to the transactional masters view. It is intentionally lightweight
// and not persisted across page reloads.
let transactionalCache: MasterModel[] | null = null;

const TransactionalMaster: React.FC = () => {
  const [isSearchActive, setIsSearchActive] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [isImportExportActive, setIsImportExportActive] = useState(false);

  const handleImportExportClick = () => setIsImportExportActive(true);
  const handleImportExportClose = () => setIsImportExportActive(false);
  const handleDownload = () => { console.log('Transactional export clicked'); };
  const handleUpload = () => { console.log('Transactional import clicked'); };

  // Navigation helpers passed into the shared table via actionOptions
  // (useMasterNavigation now exposes `goToView|goToEdit|goToDuplicate` so
  // transactional tables can navigate to transaction-master routes)
  const { goToAddNew, goToView, goToEdit, goToDuplicate, goToOpen } = useMasterNavigation();

  const handleDelete = useCallback((id: string | number) => console.log('Delete', id), []);

  // Column definitions for the AG Grid used to render masters.
  // Some columns use custom renderers or header components provided
  // by the local grid helpers.
  const columnDefs = useMemo(() => ([
    { field: 'masterName', headerName: 'Master Name', flex: 1.5, headerComponent: 'tuningHeader', cellRenderer: createEllipsisCellRenderer(searchTerm) },
    { field: 'createdDate', headerName: 'Created Date', flex: 1, headerComponent: 'tuningHeader' },
    { field: 'updatedDate', headerName: 'Updated Date', flex: 1, headerComponent: 'tuningHeader' },
    { field: 'actions', headerName: 'Actions', flex: 2, cellRenderer: 'actionRenderer', sortable: false, filter: false }
  ]), [searchTerm]);

  // Loader for MasterTable: ensures serial numbers and updates module cache
  const loadRows = useCallback(async () => {
    const rows = await fetchMastersFromApi(100, 'Transaction');
    const mapped = rows.map((r, idx) => ({ ...r, serial: idx + 1 }));
    transactionalCache = mapped;
    return mapped;
  }, []);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', width: '100%' }}>
      <Box sx={{ paddingTop: '2px', paddingLeft: '4px', paddingRight: '16px', flex: '0 0 auto' }}>
        <ListToolbar
          onSearchClick={() => setIsSearchActive(s => !s)}
          onFilterToggle={() => {}}
          onAddClick={goToAddNew}
          showImportExport
          showRun
          onImportExportClick={handleImportExportClick}
          onImportExportClose={handleImportExportClose}
          isImportExportActive={isImportExportActive}
          onDownloadClick={handleDownload}
          onUploadClick={handleUpload}
          isSearchActive={isSearchActive}
          onSearchChange={(v: string) => setSearchTerm(v)}
          searchValue={searchTerm}
          onSearchClose={() => setIsSearchActive(false)}
          filterPosition="left"
        />
      </Box>
      {/* MasterTable container with auto overflow for scrolling wide grids or zoomed content */}
      <Box sx={{ width: '100%', flex: 1, overflowY: 'auto', overflowX: 'auto', marginTop: '6px', display: 'flex', flexDirection: 'column', minHeight: 0 }}>
        <MasterTable
          loadRows={loadRows}
          initialRows={transactionalCache ?? undefined}
          columnDefs={columnDefs}
          searchTerm={searchTerm}
          actionOptions={{
            // Map table actions to the navigation helpers (transactional-aware)
            onView: goToView,
            onEdit: goToEdit,
            onCopy: goToDuplicate,
            onOpen: goToOpen,
            onDelete: handleDelete,
            showDelete: false
          }}
          showFooter
        />
      </Box>
    </Box>
  );
};

export default TransactionalMaster;
