import React, { useState, useMemo, useCallback } from 'react';
import { Box } from '@mui/material';
import { useLocation } from 'react-router-dom';
import ListToolbar from 'commonApp/ListToolbar';
import MasterTable from './MasterTable';
import { ModuleRegistry, AllCommunityModule } from 'ag-grid-community';
import 'ag-grid-community/styles/ag-grid.css';
import 'ag-grid-community/styles/ag-theme-alpine.css';
import './masterGridOverrides.css';
import { buddyCellRenderer } from './GridShared';
import useMasterNavigation from './useMasterNavigation';
import { createEllipsisCellRenderer } from 'commonApp/cellRenderers';
import { fetchMastersFromApi } from '../../services/masterFetchService';

// Register AG Grid community modules (keeps parity with UserManagement usage)
ModuleRegistry.registerModules([AllCommunityModule]);

// Helper to compute the routing prefix up to but not including the 'home' segment
const getPrefixFromPath = (pathname: string) => {
  try {
    const segments = pathname.split('/').filter(Boolean);
    const homeIdx = segments.indexOf('home');
    return homeIdx > 0 ? `/${segments.slice(0, homeIdx).join('/')}` : '';
  } catch (e) {
    return '';
  }
};

const HomeContent: React.FC = () => {
  const [isSearchActive, setIsSearchActive] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [isImportExportActive, setIsImportExportActive] = useState(false);

  const handleSearchClick = () => setIsSearchActive((s) => !s);
  const handleSearchChange = (value: string) => setSearchTerm(value);
  const handleSearchClose = () => setIsSearchActive(false);
  const handleFilterToggle = () => {
    /* Placeholder for filter toggle action */
  };
  const location = useLocation();

  const { goToAddNew, goToView, goToEdit, goToDuplicate, goToOpen } = useMasterNavigation();
  const handleAddClick = () => { if (typeof goToAddNew === 'function') goToAddNew(); };
  const handleImportExportClick = () => setIsImportExportActive(true);
  const handleImportExportClose = () => setIsImportExportActive(false);
  const handleDownload = () => {
    // implement download action
    console.log('Download clicked');
  };
  const handleUpload = () => {
    // implement upload action
    console.log('Upload clicked');
  };
  const handleRun = () => {
    // implement run action for master microfrontend
  };

  // Loader used by MasterTable: fetch and optionally exclude Transaction group when on home subtab
  const loadRows = useCallback(async () => {
    const rows = await fetchMastersFromApi();
    const segments = location.pathname.split('/').filter(Boolean);
    const homeIdx = segments.indexOf('home');
    const isHomeSubTab = homeIdx >= 0 && typeof segments[homeIdx + 1] === 'undefined';
    let result = rows;
    if (isHomeSubTab) {
      result = rows.filter(r => ((r.group ?? '').trim().toLowerCase() !== 'transaction'));
      result = result.map((m, idx) => ({ ...m, serial: idx + 1 }));
    }
    return result;
  }, [location.pathname]);

  // useMasterNavigation provides handlers: goToAddNew, goToView, goToEdit, goToDuplicate, goToOpen

  const onDelete = useCallback((id: string | number) => console.log('Delete master:', id), []);
  const columnDefs = useMemo(() => ([
    // Empty leading column rendered with a header component (Tuning icon)
    {
      field: 'select',
      headerName: '',
      width: 45,
      sortable: false,
      filter: false,
      suppressMenu: true,
      valueGetter: (params: any) => {
        try {
          const data = params?.data;
          if (data && typeof data.serial === 'number') return data.serial;
        } catch (e) {
          // fallback
        }
        return (params.node?.rowIndex ?? 0) + 1;
      },
      cellStyle: { textAlign: 'center' }
    },
    { field: 'masterName', headerName: 'Master Name', flex: 1.2, headerComponent: 'tuningHeader', cellRenderer: createEllipsisCellRenderer(searchTerm) },
    {
      field: 'group',
      headerName: 'Group',
      flex: 1,
      headerComponent: 'tuningHeader',
      cellRenderer: groupCellRenderer
    },
    { field: 'type', headerName: 'Type', flex: 1.2, headerComponent: 'tuningHeader', cellClassRules: {
      'dependent-master-cell': (params: any) => {
        try { return params?.value === 'Dependent Master'; } catch (e) { return false; }
      }
    } },
    {
      field: 'buddy',
      headerName: 'Buddy Support',
      flex: 1,
      headerComponent: 'tuningHeader',
      cellRenderer: buddyCellRenderer
    },
    { field: 'createdDate', headerName: 'Created Date', flex: 1, headerComponent: 'tuningHeader' },
    { field: 'actions', headerName: 'Actions', flex:2, cellRenderer: 'actionRenderer', sortable: false, filter: false }
  ]), [searchTerm]);

  return (
    <Box sx={{ 
      display: 'flex', 
      flexDirection: 'column', 
      height: '100vh', 
      width: '100%', 
      position: 'relative',
      // allow vertical scrolling when content exceeds viewport height
      overflowY: 'auto',
      // allow horizontal scrolling to accommodate wide grids or zoomed content
      overflowX: 'auto'
    }}>
      <Box sx={{paddingTop: '2px', paddingLeft: '4px', paddingRight: '16px', flex: '0 0 auto'}}>
        <ListToolbar
          onSearchClick={handleSearchClick}
          onFilterToggle={handleFilterToggle}
          onAddClick={handleAddClick}
          showImportExport
          showRun
          onImportExportClick={handleImportExportClick}
          onImportExportClose={handleImportExportClose}
          isImportExportActive={isImportExportActive}
          onDownloadClick={handleDownload}
          onUploadClick={handleUpload}
          onRunClick={handleRun}
          isSearchActive={isSearchActive}
          onSearchChange={handleSearchChange}
          searchValue={searchTerm}
          onSearchClose={handleSearchClose}
          filterPosition="left"
        />
      </Box>
      {/* AG Grid table placed below the ListToolbar — mirrors Entity List table config */}
      <Box sx={{ 
        width: '100%', 
        flex: 1, 
        // allow vertical scrolling for the table area when rows exceed available space
        overflowY: 'auto',
        // allow horizontal scrolling for wide tables or when zoom reduces viewport
        overflowX: 'auto',
        marginTop: '6px',
        display: 'flex',
        flexDirection: 'column',
        minHeight: 0
      }}>
        {/**
         * Column definitions mirror the columns required: Master Name, Group, Owner,
         * Type, Created Date, Update Date, Actions. Use consistent defaults
         * (sortable, filterable, resizable) and pagination similar to UserManagement.
         */}
        <MasterTable
          loadRows={loadRows}
          columnDefs={columnDefs}
          searchTerm={searchTerm}
          actionOptions={{ onView: goToView, onEdit: goToEdit, onCopy: goToDuplicate, onOpen: goToOpen, onDelete }}
          showFooter
        />
      </Box>
    </Box>
  );
};

export default HomeContent;

// Separated AgGrid table component to keep HomeContent concise

// Top-level cell renderer for the "group" column to avoid redefining per render
const groupCellRenderer = (params: any) => {
  const v = params?.value;
  if (typeof v !== 'string') return <span>{v}</span>;
  const lower = v.toLowerCase();

  const base: React.CSSProperties = {
    position: 'absolute',
    left: '0px',
    top: '0px',
    height: '22px',
    background: 'inherit',
    boxSizing: 'border-box',
    borderWidth: '1px',
    borderStyle: 'solid',
    borderRadius: '12px',
    filter: 'drop-shadow(none)',
    transition: 'none',
    fontFamily: 'Inter-Regular, Inter, sans-serif',
    fontWeight: 400,
    fontStyle: 'normal',
    fontSize: '11px',
    textAlign: 'center',
    lineHeight: '22px',
    textTransform: 'none',
    display: 'inline-block',
    marginLeft: '12px',
    marginTop: '3px',
  };

  const styles: { [key: string]: React.CSSProperties } = {
    calendar: {
      ...base,
      width: '64px',
      backgroundColor: 'rgba(238, 248, 253, 1)',
      borderColor: 'rgba(51, 181, 229, 1)',
      color: '#33B5E5'
    },
    location: {
      ...base,
      width: '62px',
      backgroundColor: 'rgba(242, 234, 245, 1)',
      borderColor: 'rgba(128, 51, 152, 1)',
      color: '#803398'
    },
    merchandise: {
      ...base,
      width: '84px',
      backgroundColor: 'rgba(240, 252, 250, 1)',
      borderColor: 'rgba(64, 224, 208, 1)',
      color: '#40E0D0'
    },
    currency: {
      ...base,
      width: '65px',
      backgroundColor: 'rgba(239, 246, 234, 1)',
      borderColor: 'rgba(106, 160, 18, 1)',
      color: '#6AA012'
    },
    price: {
      ...base,
      width: '43px',
      backgroundColor: 'rgba(233, 234, 234, 1)',
      borderColor: 'rgba(55, 61, 63, 1)',
      color: '#373D3F'
    },
    size: {
      ...base,
      width: '39px',
      backgroundColor: 'rgba(253, 248, 240, 1)',
      borderColor: 'rgba(237, 185, 94, 1)',
      color: '#EDB95E'
    }
  };

  const key = Object.keys(styles).find(k => lower.includes(k)) ?? '';
  if (key) {
    return <div style={styles[key]}>{v}</div>;
  }

  return <span>{v}</span>;
};

// Buddy renderer and tuning header are provided by shared utilities (see GridShared.tsx)
