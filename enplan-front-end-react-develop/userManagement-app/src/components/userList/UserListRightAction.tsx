import React from 'react';
import ListToolbar from 'commonApp/ListToolbar';
import { hasSessionPermission } from '../../utils/permissionUtils';
import { ReportingStructureToolbar } from '../../components/reportingStructure';
import { ViewByType } from '../../constants/reportingStructureConstants';

interface UserListRightActionProps {
  activeTab: number;
  selectedViewBy: ViewByType;
  onViewByChange: (viewBy: ViewByType) => void;
  onSearchClick: () => void;
  onAddUser: () => void;
  onAddRole: () => void;
  onSortToggle: () => void;
  onViewByClick: () => void;
  onBulkUploadClick: () => void;
  isSearchActive: boolean;
  onSearchChange: (value: string) => void;
  searchValue: string;
  onSearchClose: () => void;
  isPermissionsPanelOpen: boolean;
  canAddUser?: boolean;
}

const UserListRightAction: React.FC<UserListRightActionProps> = ({
  activeTab,
  selectedViewBy,
  onViewByChange,
  onSearchClick,
  onAddUser,
  onAddRole,
  onSortToggle,
  onViewByClick,
  onBulkUploadClick,
  isSearchActive,
  onSearchChange,
  searchValue,
  onSearchClose,
  isPermissionsPanelOpen,
  canAddUser
}) => {
  if (activeTab === 1) {
    return (
      <ListToolbar
        onSearchClick={onSearchClick}
        onAddClick={onAddRole}
        onSortToggle={onSortToggle}
        // Only show Add button when session has ADD_ROLE permission
        showAdd={hasSessionPermission('ADD_ROLE')}
        isSearchActive={isSearchActive}
        onSearchChange={onSearchChange}
        searchValue={searchValue}
        onSearchClose={onSearchClose}
        showFilter={true}
      />
    );
  }
  
  if (activeTab === 3) {
    return (
      <ReportingStructureToolbar
        onSearchClick={onSearchClick}
        onSortToggle={onSortToggle}
        onViewByClick={onViewByClick}
        onBulkUploadClick={onBulkUploadClick}
        isSearchActive={isSearchActive}
        onSearchChange={onSearchChange}
        searchValue={searchValue}
        onSearchClose={onSearchClose}
        selectedViewBy={selectedViewBy}
        onViewByChange={onViewByChange}
      />
    );
  }
  
  return (
    <ListToolbar
      onSearchClick={onSearchClick}
      onAddClick={onAddUser}
      onBulkUploadClick={onBulkUploadClick}
      // Respect ADD_USER permission when rendering Add button
      showAdd={canAddUser}
      showAddBulk={true}
      onSortToggle={onSortToggle}
      isSearchActive={isSearchActive && !isPermissionsPanelOpen}
      onSearchChange={onSearchChange}
      searchValue={isPermissionsPanelOpen ? '' : searchValue}
      onSearchClose={onSearchClose}
    />
  );
};

export default UserListRightAction;

