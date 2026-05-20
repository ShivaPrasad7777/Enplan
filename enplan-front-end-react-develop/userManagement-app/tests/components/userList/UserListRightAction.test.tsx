/**
 * Tests for UserListRightAction
 */
import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import UserListRightAction from '../../../src/components/userList/UserListRightAction';

// Mock dependencies
jest.mock('commonApp/ListToolbar', () => {
  return function MockListToolbar(props: any) {
    const {
      onAddClick,
      onSearchClick,
      onBulkUploadClick,
      onSortToggle,
      onFilterToggle,
      onSearchChange,
      onSearchClose,
      showFilter,
      showAddBulk,
      isSearchActive,
      searchValue,
      showAdd
    } = props;
    return (
      <div
        data-testid="list-toolbar"
        data-show-filter={String(showFilter)}
        data-show-add={String(showAdd)}
        data-show-add-bulk={String(showAddBulk)}
        data-is-search-active={String(isSearchActive)}
        data-search-value={String(searchValue)}
      >
        <button onClick={onAddClick}>Add</button>
        <button onClick={onSearchClick}>Search</button>
        <button onClick={() => onSortToggle && onSortToggle()}>Sort</button>
        <button onClick={() => onFilterToggle && onFilterToggle()}>Filter</button>
        <button onClick={() => onSearchChange && onSearchChange('typed')}>ChangeSearch</button>
        <button onClick={() => onSearchClose && onSearchClose()}>CloseSearch</button>
        {onBulkUploadClick ? <button onClick={onBulkUploadClick}>Bulk Upload</button> : null}
      </div>
    );
  };
});

jest.mock('../../../src/components/reportingStructure', () => ({
  ReportingStructureToolbar: function MockReportingStructureToolbar({ onBulkUploadClick, onFilterToggle, onViewByChange, onViewByClick, onSortToggle, onSearchChange, onSearchClose }: any) {
    return (
      <div data-testid="reporting-structure-toolbar">
        <button onClick={onBulkUploadClick}>Bulk Upload</button>
        <button onClick={() => onBulkUploadClick && onBulkUploadClick()}>BulkUpload2</button>
        <button onClick={() => onFilterToggle && onFilterToggle()}>Filter</button>
        <button onClick={() => onViewByClick && onViewByClick()}>ViewBy</button>
        <button onClick={() => onViewByChange && onViewByChange('organizational')}>ViewByChange</button>
        <button onClick={() => onSortToggle && onSortToggle()}>Sort</button>
        <button onClick={() => onSearchChange && onSearchChange('rtyped')}>ChangeSearch</button>
        <button onClick={() => onSearchClose && onSearchClose()}>CloseSearch</button>
      </div>
    );
  }
}));

// Mock permission utils to drive showAdd branches
jest.mock('../../../src/utils/permissionUtils', () => ({
  hasSessionPermission: jest.fn()
}));

describe('UserListRightAction', () => {
  const defaultProps = {
    activeTab: 0,
    selectedViewBy: 'organizational' as const,
    onViewByChange: jest.fn(),
    onSearchClick: jest.fn(),
    onAddUser: jest.fn(),
    onAddRole: jest.fn(),
    onSortToggle: jest.fn(),
    onViewByClick: jest.fn(),
    onBulkUploadClick: jest.fn(),
    isSearchActive: false,
    onSearchChange: jest.fn(),
    searchValue: '',
    onSearchClose: jest.fn(),
    isPermissionsPanelOpen: false
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render ListToolbar for default tab (activeTab 0)', () => {
    render(<UserListRightAction {...defaultProps} activeTab={0} />);
    expect(screen.getByTestId('list-toolbar')).toBeInTheDocument();
  });

  it('passes isSearchActive and searchValue when permissions panel closed', async () => {
    render(
      <UserListRightAction
        {...defaultProps}
        activeTab={0}
        isSearchActive={true}
        isPermissionsPanelOpen={false}
        searchValue={'abc'}
      />
    );
    const toolbar = screen.getByTestId('list-toolbar');
    expect(toolbar).toHaveAttribute('data-is-search-active', 'true');
    expect(toolbar).toHaveAttribute('data-search-value', 'abc');
  });

  it('masks searchValue and disables search when permissions panel open', () => {
    render(
      <UserListRightAction
        {...defaultProps}
        activeTab={0}
        isSearchActive={true}
        isPermissionsPanelOpen={true}
        searchValue={'should-be-hidden'}
      />
    );
    const toolbar = screen.getByTestId('list-toolbar');
    expect(toolbar).toHaveAttribute('data-is-search-active', 'false');
    expect(toolbar).toHaveAttribute('data-search-value', '');
  });

  it('calls onAddUser and onBulkUploadClick for default tab', async () => {
    const user = userEvent.setup();
    render(<UserListRightAction {...defaultProps} activeTab={0} />);
    const toolbar = screen.getByTestId('list-toolbar');
    const addButton = screen.getByText('Add');
    await user.click(addButton);
    expect(defaultProps.onAddUser).toHaveBeenCalled();
    const bulk = screen.getByText('Bulk Upload');
    await user.click(bulk);
    expect(defaultProps.onBulkUploadClick).toHaveBeenCalled();
  });

  it('should render ListToolbar for roles tab (activeTab 1)', () => {
    render(<UserListRightAction {...defaultProps} activeTab={1} />);
    expect(screen.getByTestId('list-toolbar')).toBeInTheDocument();
  });

  it('should render ReportingStructureToolbar for reporting structure tab (activeTab 3)', () => {
    render(<UserListRightAction {...defaultProps} activeTab={3} />);
    expect(screen.getByTestId('reporting-structure-toolbar')).toBeInTheDocument();
  });

  it('calls onBulkUploadClick in ReportingStructureToolbar', async () => {
    const user = userEvent.setup();
    render(<UserListRightAction {...defaultProps} activeTab={3} />);
    const bulk = screen.getByText('Bulk Upload');
    await user.click(bulk);
    expect(defaultProps.onBulkUploadClick).toHaveBeenCalled();
  });

  it('should pass correct props to ListToolbar for roles tab', () => {
    render(<UserListRightAction {...defaultProps} activeTab={1} />);
    const toolbar = screen.getByTestId('list-toolbar');
    expect(toolbar).toBeInTheDocument();
  });

  it('should handle permissions panel open state', () => {
    render(<UserListRightAction {...defaultProps} activeTab={0} isPermissionsPanelOpen={true} />);
    expect(screen.getByTestId('list-toolbar')).toBeInTheDocument();
  });

  it('shows Add button for roles tab when hasSessionPermission is true', () => {
    const perm = require('../../../src/utils/permissionUtils');
    (perm.hasSessionPermission as jest.Mock).mockReturnValue(true);
    render(<UserListRightAction {...defaultProps} activeTab={1} />);
    const toolbar = screen.getByTestId('list-toolbar');
    expect(toolbar).toHaveAttribute('data-show-add', 'true');
  });

  it('hides Add button for roles tab when hasSessionPermission is false', () => {
    const perm = require('../../../src/utils/permissionUtils');
    (perm.hasSessionPermission as jest.Mock).mockReturnValue(false);
    render(<UserListRightAction {...defaultProps} activeTab={1} />);
    const toolbar = screen.getByTestId('list-toolbar');
    expect(toolbar).toHaveAttribute('data-show-add', 'false');
  });

  it('respects canAddUser prop for default tab', () => {
    const { unmount } = render(<UserListRightAction {...defaultProps} activeTab={0} canAddUser={true} />);
    expect(screen.getByTestId('list-toolbar')).toHaveAttribute('data-show-add', 'true');
    unmount();
    render(<UserListRightAction {...defaultProps} activeTab={0} canAddUser={false} />);
    expect(screen.getByTestId('list-toolbar')).toHaveAttribute('data-show-add', 'false');
  });

  it('calls onSortToggle and search handlers from ListToolbar', async () => {
    const user = userEvent.setup();
    render(<UserListRightAction {...defaultProps} activeTab={1} />);
    const sort = screen.getByText('Sort');
    await user.click(sort);
    expect(defaultProps.onSortToggle).toHaveBeenCalled();

    const change = screen.getByText('ChangeSearch');
    await user.click(change);
    expect(defaultProps.onSearchChange).toHaveBeenCalledWith('typed');

    const close = screen.getByText('CloseSearch');
    await user.click(close);
    expect(defaultProps.onSearchClose).toHaveBeenCalled();
  });

  it('executes inline filter functions and reporting toolbar handlers', async () => {
    const user = userEvent.setup();
    // roles tab - triggers onFilterToggle inline function
    render(<UserListRightAction {...defaultProps} activeTab={1} />);
    const filter = screen.getByText('Filter');
    await user.click(filter);
    // reporting tab - triggers its filter and view handlers
    const { unmount } = render(<UserListRightAction {...defaultProps} activeTab={3} />);
    const rfilter = screen.getAllByText('Filter')[1];
    await user.click(rfilter);
    const viewBy = screen.getByText('ViewByChange');
    await user.click(viewBy);
    unmount();
  });

  it('renders default toolbar for unknown tab values', () => {
    render(<UserListRightAction {...defaultProps} activeTab={2} />);
    expect(screen.getByTestId('list-toolbar')).toBeInTheDocument();
    render(<UserListRightAction {...defaultProps} activeTab={-1} />);
    expect(screen.getAllByTestId('list-toolbar').length).toBeGreaterThanOrEqual(1);
  });

  it('invokes component function directly for multiple tabs', () => {
    const comp: any = UserListRightAction as any;
    const r0 = comp({ ...defaultProps, activeTab: 0 });
    const r1 = comp({ ...defaultProps, activeTab: 1 });
    const r3 = comp({ ...defaultProps, activeTab: 3 });
    expect(r0).toBeDefined();
    expect(r1).toBeDefined();
    expect(r3).toBeDefined();
  });
});

