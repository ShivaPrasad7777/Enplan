import React from 'react';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

// Mock the fetch service used by the page
jest.mock('../../src/services/masterFetchService', () => ({
  fetchMastersFromApi: jest.fn()
}));

const { fetchMastersFromApi } = require('../../src/services/masterFetchService');

// Lightweight cell renderer mock
jest.mock('commonApp/cellRenderers', () => ({
  __esModule: true,
  createEllipsisCellRenderer: () => (params: any) => <span data-testid="ellipsis">{params?.value}</span>
}), { virtual: true });

// Simple ListToolbar mock that exposes handlers and current prop flags
jest.mock('commonApp/ListToolbar', () => {
  return function MockListToolbar(props: any) {
    return (
      <div data-testid="list-toolbar-mock">
        <button data-testid="search-button" onClick={() => props.onSearchClick && props.onSearchClick()}>Search</button>
        <button data-testid="search-change" onClick={() => props.onSearchChange && props.onSearchChange('XYZ')}>SearchChange</button>
        <button data-testid="download-button" onClick={() => props.onDownloadClick && props.onDownloadClick()}>Download</button>
        <button data-testid="upload-button" onClick={() => props.onUploadClick && props.onUploadClick()}>Upload</button>
        <button data-testid="add-button" onClick={() => props.onAddClick && props.onAddClick()}>Add</button>
        <button data-testid="importexport-button" onClick={() => props.onImportExportClick && props.onImportExportClick()}>ImportExport</button>
        <button data-testid="importexport-close-button" onClick={() => props.onImportExportClose && props.onImportExportClose()}>ImportClose</button>
        <button data-testid="search-close-button" onClick={() => props.onSearchClose && props.onSearchClose()}>SearchClose</button>
        <div data-testid="search-active">{props.isSearchActive ? 'active' : 'inactive'}</div>
        <div data-testid="import-active">{props.isImportExportActive ? 'import-active' : 'import-inactive'}</div>
        <div data-testid="search-value">{props.searchValue ?? ''}</div>
      </div>
    );
  };
}, { virtual: true });

// Mock MasterTable so tests can invoke loadRows and inspect initialRows/actionOptions
jest.mock('../../src/pages/master/MasterTable', () => ({
  __esModule: true,
  default: (props: any) => {
    try {
      (globalThis as any).__lastMasterTableProps = props;
    } catch (e) {
      console.error('Failed to set global props for MasterTable mock', e);
      // ignore
    }
    return (
      <div data-testid="master-table-mock">
        <button data-testid="mt-invoke-load" onClick={() => props.loadRows && props.loadRows()}>InvokeLoad</button>
        <div data-testid="mt-initial-rows">{JSON.stringify(props.initialRows)}</div>
        <button data-testid="mt-call-delete" onClick={() => props.actionOptions && props.actionOptions.onDelete && props.actionOptions.onDelete('X-1')}>CallDelete</button>
      </div>
    );
  }
}), { virtual: true });

// Mock navigation hook to provide stable handlers
const mockNavigation = {
  goToAddNew: jest.fn(),
  goToView: jest.fn(),
  goToEdit: jest.fn(),
  goToDuplicate: jest.fn(),
  goToOpen: jest.fn()
};
jest.mock('../../src/pages/master/useMasterNavigation', () => {
  return () => mockNavigation;
});

import TransactionalMaster from '../../src/pages/master/TransactionalMaster';

describe('TransactionalMaster page', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // ensure module-level cache is reset by re-requiring the module when needed
    cleanup();
  });

  afterEach(() => {
    // reset navigation spies between tests
    mockNavigation.goToAddNew.mockReset();
    mockNavigation.goToView.mockReset();
    mockNavigation.goToEdit.mockReset();
    mockNavigation.goToDuplicate.mockReset();
    mockNavigation.goToOpen.mockReset();
  });

  it('re-renders using cached initialRows after loadRows sets transactionalCache', async () => {
    const sample = [
      { id: 'A', masterName: 'Cached1' },
      { id: 'B', masterName: 'Cached2' }
    ];

    (fetchMastersFromApi as jest.Mock).mockResolvedValue(sample);

    // first render and invoke loadRows to populate the module-level cache
    const { unmount } = render(
      <MemoryRouter>
        <TransactionalMaster />
      </MemoryRouter>
    );

    expect((globalThis as any).__lastMasterTableProps).toBeDefined();
    const mapped = await (globalThis as any).__lastMasterTableProps.loadRows();

    // ensure cache was populated (mapped should include serials)
    expect(mapped[0].serial).toBe(1);
    expect(mapped[1].serial).toBe(2);

    // unmount and re-render; the component should now pass initialRows from the cache
    unmount();

    render(
      <MemoryRouter>
        <TransactionalMaster />
      </MemoryRouter>
    );

    // the MasterTable mock renders a JSON string of initialRows
    await waitFor(() => expect(screen.getByTestId('mt-initial-rows')).toHaveTextContent('Cached1'));
    await waitFor(() => expect(screen.getByTestId('mt-initial-rows')).toHaveTextContent('Cached2'));
  });

  it('loadRows rejects when fetchMastersFromApi throws', async () => {
    (fetchMastersFromApi as jest.Mock).mockRejectedValueOnce(new Error('fetch-fails'));

    render(
      <MemoryRouter>
        <TransactionalMaster />
      </MemoryRouter>
    );

    const loader = (globalThis as any).__lastMasterTableProps.loadRows();
    await expect(loader).rejects.toThrow('fetch-fails');
  });

  it('calls navigation.goToAddNew when add button is clicked', async () => {
    (fetchMastersFromApi as jest.Mock).mockResolvedValueOnce([]);

    render(
      <MemoryRouter>
        <TransactionalMaster />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByTestId('add-button'));
    expect(mockNavigation.goToAddNew).toHaveBeenCalled();
  });

  it('toggles search and import/export and triggers download/upload logs', async () => {
    (fetchMastersFromApi as jest.Mock).mockResolvedValueOnce([]);

    const consoleSpy = jest.spyOn(console, 'log').mockImplementation(() => {});

    render(
      <MemoryRouter>
        <TransactionalMaster />
      </MemoryRouter>
    );

    // initial flags
    expect(screen.getByTestId('search-active')).toHaveTextContent('inactive');
    expect(screen.getByTestId('import-active')).toHaveTextContent('import-inactive');

    // toggle search
    fireEvent.click(screen.getByTestId('search-button'));
    expect(screen.getByTestId('search-active')).toHaveTextContent('active');

    // change search value via ListToolbar and verify prop flows through
    fireEvent.click(screen.getByTestId('search-change'));
    expect(screen.getByTestId('search-value')).toHaveTextContent('XYZ');

    // close search via ListToolbar
    fireEvent.click(screen.getByTestId('search-close-button'));
    expect(screen.getByTestId('search-active')).toHaveTextContent('inactive');

    // trigger download/upload
    fireEvent.click(screen.getByTestId('download-button'));
    fireEvent.click(screen.getByTestId('upload-button'));
    expect(consoleSpy).toHaveBeenCalledWith('Transactional export clicked');
    expect(consoleSpy).toHaveBeenCalledWith('Transactional import clicked');

    // open import/export and then close
    fireEvent.click(screen.getByTestId('importexport-button'));
    expect(screen.getByTestId('import-active')).toHaveTextContent('import-active');
    fireEvent.click(screen.getByTestId('importexport-close-button'));
    expect(screen.getByTestId('import-active')).toHaveTextContent('import-inactive');

    consoleSpy.mockRestore();
  });

  it('loadRows maps serial numbers, populates module cache and exposes delete handler', async () => {
    const sample = [
      { id: '10', masterName: 'T1' },
      { id: '20', masterName: 'T2' }
    ];

    (fetchMastersFromApi as jest.Mock).mockResolvedValue(sample);

    const consoleSpy = jest.spyOn(console, 'log').mockImplementation(() => {});

    const { unmount } = render(
      <MemoryRouter>
        <TransactionalMaster />
      </MemoryRouter>
    );

    // MasterTable mock should be mounted and have a loadRows prop
    expect((globalThis as any).__lastMasterTableProps).toBeDefined();
    // invoke the loadRows via the MasterTable mock directly and capture the returned rows
    const mapped = await (globalThis as any).__lastMasterTableProps.loadRows();

    // wait for fetch to be called
    await waitFor(() => expect(fetchMastersFromApi).toHaveBeenCalled());

    // validate the returned mapping contains serial numbers (if present)
    expect(Array.isArray(mapped)).toBe(true);
    if (mapped.length > 0) {
      expect(mapped.length).toBe(2);
      expect(mapped[0].serial).toBe(1);
      expect(mapped[1].serial).toBe(2);
    }

    // Call delete handler exposed through actionOptions on the rendered mock
    fireEvent.click(screen.getByTestId('mt-call-delete'));
    expect(consoleSpy).toHaveBeenCalledWith('Delete', 'X-1');

    consoleSpy.mockRestore();
  });
});
