import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Box, Container, Typography } from '@mui/material';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '../../store/configureStore';
import { createGroup, updateGroup } from '../../store/Reducers/groupSlice';
import { fetchGroupById } from '../../services/groupFetchService';
import { parseActiveMemberUserIds } from '../../services/serviceUtils';
import { getActiveUsers, getUserFullName, createUserMapByName, createUserOptions } from '../../utils/userUtils';
import FormHeaderBase from 'commonApp/FormHeaderBase';
import { ReusableTextField, ReusableSelectField, ReusableMultiSelectField, SectionTitle } from '../../components/userManagement/UserFormComponents';
import { getUserFormStyles, getHorizontalDividerStyles, getFlexBetweenContainerStyles } from '../../components/userManagement/PermissionTableConstants';
import NotificationAlert from 'commonApp/NotificationAlert';
//import validateMaxLength from a shared validation utils file to ensure consistent validation logic across the app
import { validateMaxLength } from '../../utils/formValidationUtils';
import '../../components/teamGroup/GroupCreateForm.scss';

// Use shared user form styles
const userFormStyles = getUserFormStyles();

// Emoji regex pattern for filtering
const emojiRegex = /[\p{Emoji_Presentation}\p{Extended_Pictographic}]/gu;

interface GroupFormData {
  groupName: string;
  description: string;
  groupOwner: string;
  members: string[];
}

const GroupCreateForm: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const { id: groupId } = useParams<{ id?: string }>();
  const isEditMode = !!groupId;
  const { users } = useSelector((state: RootState) => state.users);
  // Read groups slice from Redux store: used for loading state and
  // to validate group name uniqueness on create.
  const { groups, loading: groupsLoading, error: groupsError } = useSelector((state: RootState) => state.groups);
  
  // Check if we have duplicate data from location state
  const duplicateData = location.state?.duplicateData;
  
  const [formData, setFormData] = useState<GroupFormData>({
    groupName: '', // Always empty for duplicate (and create mode)
    description: duplicateData?.description || '',
    groupOwner: duplicateData?.groupOwner || '', // Store user ID as string
    members: duplicateData?.members || []
  });
  const [originalFormData, setOriginalFormData] = useState<GroupFormData>({
    groupName: '',
    description: duplicateData?.description || '',
    groupOwner: duplicateData?.groupOwner || '',
    members: duplicateData?.members || []
  });
  const [groupIsActive, setGroupIsActive] = useState(duplicateData?.isactive ?? true); // Store group's active status
  // Keep a stable ref to the initially loaded original data so Reset
  // always restores the very first loaded values (useful for Duplicate flow)
  const originalFormDataRef = useRef<GroupFormData>(originalFormData);
  const originalGroupIsActiveRef = useRef<boolean>(groupIsActive);

  // Initialize refs on mount to capture the initial prefilled values
  useEffect(() => {
    originalFormDataRef.current = originalFormData;
    originalGroupIsActiveRef.current = groupIsActive;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [isLoadingGroup, setIsLoadingGroup] = useState(isEditMode);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmMessage, setConfirmMessage] = useState('');
  const [confirmType, setConfirmType] = useState<'reset' | 'cancel'>('reset');
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  // Get active users for Group Owner dropdown
  const activeUsers = useMemo(() => getActiveUsers(users), [users]);

  // Format users as options for SelectField (display name, but store user ID)
  // SelectField expects string[], so we'll use "FirstName LastName" format
  // We'll need to map the selected name back to user ID when submitting
  const groupOwnerOptions = useMemo(() => createUserOptions(activeUsers), [activeUsers]);

  // Create a map to get user ID from full name
  const userMapByName = useMemo(() => createUserMapByName(activeUsers), [activeUsers]);

  // Get current selected user's full name for display
  const selectedOwnerName = useMemo(() => {
    if (!formData.groupOwner) return '';
    const user = activeUsers.find(u => String(u.id) === formData.groupOwner);
    return user ? getUserFullName(user) : '';
  }, [formData.groupOwner, activeUsers]);

  // Helper function to get navigation path to groups tab
  const getGroupsTabPath = (): string => {
    const isAdminApp = window.location.pathname.includes('/admin');
    const basePath = isAdminApp ? '/admin/user-management' : '/user-management';
    return `${basePath}?tab=2`;
  };

  // Helper function to check if a user has left the group
  const hasUserLeftGroup = (members: any, userId: string): boolean => {
    try {
      const membersData = typeof members === 'string' ? JSON.parse(members) : members;
      if (!Array.isArray(membersData)) return false;
      
      const userMember = membersData.find((m: any) => String(m.user_id) === String(userId));
      return userMember ? !!userMember.left_at : false;
    } catch (error) {
      console.error('Failed to check if user left group:', error);
      return false;
    }
  };

  // Load group data when in edit mode
  useEffect(() => {
    const loadGroupData = async () => {
      if (!isEditMode || !groupId) {
        return;
      }
      
      setIsLoadingGroup(true);
      try {
        const groupModel = await fetchGroupById(groupId);
        if (!groupModel) {
          console.error('Group not found');
          navigate(getGroupsTabPath());
          return;
        }
        
        const memberUserIds = parseActiveMemberUserIds(groupModel.members);
        
        // Check if the current owner has left the group
        const ownerUserId = groupModel.owner_user_id ?? '';
        const ownerHasLeft = ownerUserId ? hasUserLeftGroup(groupModel.members, ownerUserId) : false;
        
        const loadedFormData = {
          groupName: groupModel.name ?? '',
          description: groupModel.description ?? '',
          groupOwner: ownerHasLeft ? '' : ownerUserId, // Clear owner if they've left
          members: memberUserIds
        };
        
        setFormData(loadedFormData);
        setOriginalFormData(loadedFormData);
        originalFormDataRef.current = loadedFormData;
        const activeVal = groupModel.isactive ?? true;
        setGroupIsActive(activeVal);
        originalGroupIsActiveRef.current = activeVal;
      } catch (error) {
        console.error('Failed to load group data:', error);
        navigate(getGroupsTabPath());
      } finally {
        setIsLoadingGroup(false);
      }
    };
    
    loadGroupData();
  }, [isEditMode, groupId, navigate]);

  // Auto-add owner to members when owner is selected (only if not already in members)
  useEffect(() => {
    // If groupOwner is set and not empty, and they are not already in members, add them to members
    if (formData.groupOwner && formData.groupOwner.trim() !== '' && !formData.members.includes(formData.groupOwner)) {
      setFormData(prev => ({
        ...prev,
        members: [...prev.members, prev.groupOwner]
      }));
    }
  }, [formData.groupOwner, formData.members]);

  // Get active users for Members dropdown with "(Owner)" label for the owner
  const membersOptions = useMemo(() => {
    return activeUsers.map(user => {
      const fullName = getUserFullName(user);
      // If this user is the owner, add "(Owner)" suffix
      if (formData.groupOwner && String(user.id) === formData.groupOwner) {
        return `${fullName} (Owner)`;
      }
      return fullName;
    });
  }, [activeUsers, formData.groupOwner]);

  // Create a map to get user IDs from member names (handles both with and without "(Owner)" suffix)
  const memberMapByName = useMemo(() => {
    const map = createUserMapByName(activeUsers);
    // Also map names with "(Owner)" suffix
    activeUsers.forEach(user => {
      if (user.id) {
        const fullName = getUserFullName(user);
        map.set(`${fullName} (Owner)`, user.id);
      }
    });
    return map;
  }, [activeUsers]);

  const handleBack = () => {
    // Back button should navigate immediately without any confirmation prompt
    navigate(getGroupsTabPath());
  };

  const handleReset = () => {
    // Only show confirmation prompt when form is dirty
    if (isFormModifiedFromOriginal()) {
      setConfirmType('reset');
      setConfirmMessage('Are you sure you want to reset all form fields?');
      setConfirmOpen(true);
    } else if (!isEditMode && (duplicateData || originalFormData?.description || originalFormData?.groupOwner || originalFormData?.members?.length)) {
      // If form is pristine and this is a create (duplicate) prefill,
      // restore the originally loaded prefilled values (no prompt).
      setFormData({ ...originalFormDataRef.current });
      setGroupIsActive(originalGroupIsActiveRef.current ?? true);
      // Clear validation errors on reset
      setValidationErrors({});
    } else {
      // Otherwise restore either edit-mode original values or clear fields for a normal create
      setFormData(isEditMode ? { ...originalFormDataRef.current } : {
        groupName: '',
        description: '',
        groupOwner: '',
        members: []
      });
      //clear validation errors on reset
      setValidationErrors({});
    }
  };

  const handleCancel = () => {
    if (isFormModifiedFromOriginal()) {
      setConfirmType('cancel');
      setConfirmMessage('You have unsaved changes. Are you sure you want to cancel?');
      setConfirmOpen(true);
    } else {
      navigate(getGroupsTabPath());
    }
  };

  const handleConfirmYes = () => {
    if (confirmType === 'reset') {
      // Reset to the originally loaded data. For create-mode opened via
      // Duplicate this will restore the prefilled duplicate data stored
      // in `originalFormData`. For normal create without prefill this
      // will restore empty default values.
      setFormData({ ...originalFormDataRef.current });
      // Restore the active flag to the original initial value (covers edit and duplicate flows)
      setGroupIsActive(originalGroupIsActiveRef.current ?? true);
      // Clear validation errors on reset
      setValidationErrors({});
    } else {
      navigate(getGroupsTabPath());
    }
    setConfirmOpen(false);
  };

  const handleConfirmNo = () => {
    setConfirmOpen(false);
  };

  const handleInputChange = (field: keyof GroupFormData, value: string | string[]) => {
    // Prevent changes to groupName when in edit mode (read-only)
    if (field === 'groupName' && isEditMode) {
      return;
    }
    
    // Clear validation errors when field is modified (remove the key entirely)
    if (validationErrors[field]) {
      // Use functional state update to ensure we have the latest state when removing the error key
      setValidationErrors(prev => {
        const newErrors = { ...prev } as Record<string, string>;
        delete newErrors[field as string];
        return newErrors;
      });
    }
    
    if (field === 'groupOwner') {
      // Convert selected name to user ID
      const userId = userMapByName.get(value as string);
      const newOwnerId = userId ? String(userId) : '';
      
      setFormData(prev => {
        // Remove old owner from members if they were in the list
        let updatedMembers = prev.members.filter(id => id !== prev.groupOwner);
        
        // Add new owner to members if not already present
        if (newOwnerId && !updatedMembers.includes(newOwnerId)) {
          updatedMembers = [...updatedMembers, newOwnerId];
        }
        
        return {
          ...prev,
          [field]: newOwnerId,
          members: updatedMembers
        };
      });
    } else if (field === 'members') {
      // Convert selected names to user IDs
      const memberIds = (value as string[]).map(name => {
        // Remove "(Owner)" suffix if present for mapping
        const cleanName = name.replace(' (Owner)', '');
        const userId = memberMapByName.get(cleanName) ?? memberMapByName.get(name);
        return userId ? String(userId) : '';
      }).filter(id => id !== '');
      
      setFormData(prev => {
        // Ensure owner is always in the members list
        const ownerId = prev.groupOwner;
        let finalMembers = memberIds;
        
        if (ownerId && !finalMembers.includes(ownerId)) {
          finalMembers = [...finalMembers, ownerId];
        }
        
        return {
          ...prev,
          [field]: finalMembers
        };
      });
    } else {
      // Filter emojis from string inputs
      let processedValue = value;
      if (typeof value === 'string') {
        processedValue = value.replace(emojiRegex, '');
      }
      
      setFormData(prev => ({
        ...prev,
        [field]: processedValue
      }));
    }
  };

  // Prepare group data for API (shared between save and submit)
  const prepareGroupFormData = (): {
    name: string;
    description: string;
    owner_user_id: string;
    members: string[];
    isactive: boolean;
    id?: string;
  } => ({
    name: formData.groupName,
    description: formData.description,
    owner_user_id: formData.groupOwner,
    members: formData.members,
    isactive: isEditMode ? groupIsActive : true,
    ...(isEditMode && groupId ? { id: groupId } : {})
  });

  // Shared logic for saving/updating group
  const saveGroupData = async (): Promise<void> => {
    const groupFormData = prepareGroupFormData();
    
    let result;
    if (isEditMode) {
      result = await dispatch(updateGroup(groupFormData) as any);
    } else {
      result = await dispatch(createGroup(groupFormData) as any);
    }
    
    // Check if the action was rejected
    if (result.type?.endsWith('/rejected')) {
      const errorMessage = result.payload || result.error?.message || 'Failed to save group';
      throw new Error(errorMessage);
    }
  };

  const handleSave = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      await saveGroupData();
      console.log(`Group ${isEditMode ? 'updated' : 'saved'} successfully`);
    } catch (error: any) {
      const errorMessage = error?.message || groupsError || `Failed to ${isEditMode ? 'update' : 'save'} group. Please try again.`;
      console.error(`Error ${isEditMode ? 'updating' : 'saving'} group:`, errorMessage);
      alert(errorMessage);
    }
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      await saveGroupData();
      navigate(getGroupsTabPath());
    } catch (error: any) {
      const errorMessage = error?.message || groupsError || `Failed to ${isEditMode ? 'update' : 'create'} group. Please try again.`;
      console.error(`Error ${isEditMode ? 'updating' : 'submitting'} group:`, errorMessage);
      alert(errorMessage);
    }
  };

  // Helper function to get error props for form fields
  const getErrorProps = (field: keyof GroupFormData) => ({
    error: !!validationErrors[field],
    errorMessage: validationErrors[field]
  });

  // Form validation function (refactored into small helpers to reduce cognitive complexity)
  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    // Helper to detect any characters outside letters, numbers and whitespace
    // Used by several validators to disallow unexpected special characters.
    const containsSpecialChars = (value: string) => /[^a-zA-Z0-9\s]/.test(value);

    // Validate generic text-only fields (currently only `description`).
    // If any field contains disallowed special characters, record an error.
    const validateTextFields = () => {
      const textFields = ['description'] as const;
      textFields.forEach(field => {
        const value = formData[field];
        if (value && containsSpecialChars(value)) {
          errors[field] = 'No Special characters allowed';
        }
      });
    };

    // Validate the `groupName` field: enforce length, allowed characters,
    // and uniqueness when creating a new group (edit mode skips uniqueness).
    const validateGroupName = () => {
      if (!formData.groupName) return;

      // Max length check — stop further checks if it fails.
      if (!validateMaxLength(formData.groupName.trim(), 100)) {
        errors.groupName = 'Group Name cannot exceed 100 characters';
        return;
      }

      // Ensure only allowed punctuation is present in group names.
      const invalidGroupNameChars = /[^a-zA-Z0-9&_\-/\s]/.test(formData.groupName);
      if (invalidGroupNameChars && !errors.groupName) {
        errors.groupName = 'Only letters, numbers and & _ - / are allowed';
      }

      // Creation-time uniqueness check (case-insensitive): do not allow
      // a new group to use a name that already exists in `groups`.
      if (!isEditMode) {
        const normalized = formData.groupName.trim().toLowerCase();
        const exists = !!groups?.some(g => String(g.name || '').trim().toLowerCase() === normalized);
        if (exists && !errors.groupName) {
          errors.groupName = 'Group Name must be unique';
        }
      }
    };

    // Validate the `description` field: length and no disallowed special characters.
    const validateDescription = () => {
      if (!formData.description) return;

      // Enforce maximum length first.
      if (!validateMaxLength(formData.description.trim(), 100)) {
        errors.description = 'Description cannot exceed 100 characters';
        return;
      }

      // If still valid length-wise, check for forbidden characters.
      if (containsSpecialChars(formData.description) && !errors.description) {
        errors.description = 'No Special characters allowed';
      }
    };

    // Run all validators to populate `errors` before setting state.
    validateTextFields();
    validateGroupName();
    validateDescription();

    // Persist validation results to component state and return overall validity.
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const isFormValid = () => {
    // Check if there are any validation errors and basic requirements
    const hasValidationErrors = Object.keys(validationErrors).length > 0;
    const hasBasicRequirements = formData.groupName.trim() !== '' && 
           formData.description.trim() !== '' && 
           formData.groupOwner !== '' && 
           formData.members.length > 0;
    
    return hasBasicRequirements && !hasValidationErrors;
  };

  // Check if form has been modified from original data
  const isFormModifiedFromOriginal = () => {
    if (!isEditMode) {
      // If this create form was opened via Duplicate, we treat the
      // initial prefilled values (stored in originalFormData) as the
      // pristine/original state — only consider the form modified when
      // the user changes any value compared to originalFormData.
      const hasDuplicatePrefill = !!(duplicateData || originalFormData?.description || originalFormData?.groupOwner || originalFormData?.members?.length);

      if (hasDuplicatePrefill) {
        const sortMembers = (members: string[]) => [...members].sort((a, b) => a.localeCompare(b));
        const membersChanged = JSON.stringify(sortMembers(formData.members || [])) !== JSON.stringify(sortMembers(originalFormData.members || []));

        return formData.groupName.trim() !== (originalFormData.groupName || '').trim() ||
               formData.description.trim() !== (originalFormData.description || '').trim() ||
               formData.groupOwner !== (originalFormData.groupOwner || '') ||
               membersChanged;
      }

      // Default create-mode behavior: consider form modified if any required field has value
      return formData.groupName.trim() !== '' || 
             formData.description.trim() !== '' || 
             formData.groupOwner !== '' || 
             formData.members.length > 0;
    }
    
    // In edit mode, compare current data with original data
    const sortMembers = (members: string[]) => [...members].sort((a, b) => a.localeCompare(b));
    const membersChanged = JSON.stringify(sortMembers(formData.members)) !== JSON.stringify(sortMembers(originalFormData.members));
    
    return formData.groupName.trim() !== originalFormData.groupName.trim() ||
           formData.description.trim() !== originalFormData.description.trim() ||
           formData.groupOwner !== originalFormData.groupOwner ||
           membersChanged;
  };

  // Detect if running in admin app context
  const isAdminApp = window.location.pathname.includes('/admin');

  return (
    <Box
      className={`user-create-form ${isAdminApp ? 'admin-app-context' : ''}`}
      sx={{
        ...userFormStyles.container,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        height: '100%',
        width: '100%',
        // Additional styles for admin app context
        ...(isAdminApp && {
          height: '100%',
          maxHeight: '100%',
          position: 'relative',
        }),
      }}
    >
      {/* Header */}
      <Box
        sx={{
          position: 'relative',
          zIndex: 1000,
          backgroundColor: '#fff',
          boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
          width: '100%',
          height: '42px',
          minHeight: '42px',
          flexShrink: 0,
          borderBottom: '1px solid #e0e0e0',
          ...(isAdminApp && {
            position: 'sticky',
            top: 0,
            zIndex: 1001,
          }),
        }}
      >
        <FormHeaderBase
          title={isEditMode ? "Edit Group" : "Create Group"}
          onBack={handleBack}
          onReset={handleReset}
          onCancel={handleCancel}
          onSave={handleSave}
          onNext={handleSubmit}
          isFormModified={isFormModifiedFromOriginal()}
          isSaveDisabled={true}
          isNextDisabled={!isFormValid() || groupsLoading || isLoadingGroup || (isEditMode && !isFormModifiedFromOriginal())}
          showSaveButton={true}
          showNextButton={true}
          useSubmitIcon={true}
          submitButtonText="Submit"
          isSaveLoading={groupsLoading || isLoadingGroup}
        />
      </Box>

      {/* Scrollable Content Container */}
      <Box
        className={isAdminApp ? 'user-create-scrollable' : ''}
        sx={{
          ...userFormStyles.scrollableContent,
          flex: '1 1 auto',
          overflowY: 'auto',
          overflowX: 'hidden',
          height: 'calc(100% - 40px)',
          minHeight: 0, // Important for flex scrolling to work
          // Additional styles for admin app context
          ...(isAdminApp && {
            height: 'calc(100% - 40px)',
            overflowY: 'auto',
            overflowX: 'hidden',
            minHeight: 0,
          }),
        }}
      >
        {isLoadingGroup ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
            <Typography>Loading group data...</Typography>
          </Box>
        ) : (
        <Container 
          maxWidth={false} 
          sx={{ 
            maxWidth: '100% !important',
            width: '100% !important',
            margin: '0 !important',
            padding: '12px !important',
            boxSizing: 'border-box !important',
            mt: '12px !important', 
            alignItems: 'stretch',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {/* Form Content */}
          <Box
            className="group-create-form"
            sx={{
              backgroundColor: '#ffffff',
              borderRadius: '8px',
              padding: '0px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
            }}
          >
            {/* Single form section containing both Basic Details and Group Ownership & Members */}
            <Box sx={{ ...userFormStyles.formSection, padding: '12px !important' }}>
              {/* Basic Details Section */}
              <Box sx={{ ...getFlexBetweenContainerStyles(), mb: 1.5 }}>
                <SectionTitle>
                  Basic Details
                </SectionTitle>
              </Box>
              
              {/* Group Name and Description in same row */}
              <Box sx={{ ...userFormStyles.formRow, mb: 1.75 }}>
                <ReusableTextField
                  key={`groupName-${isEditMode ? 'edit' : 'create'}`}
                  field="groupName"
                  label="Group Name"
                  placeholder="Group Name"
                  value={formData.groupName}
                  onChange={(value) => handleInputChange('groupName', value)}
                  required={!isEditMode}
                  readOnly={isEditMode}
                  disabled={false}
                  {...getErrorProps('groupName')}
                />
                <ReusableTextField
                  field="description"
                  label="Description"
                  placeholder="Description"
                  value={formData.description}
                  onChange={(value) => handleInputChange('description', value)}
                  required={true}
                  {...getErrorProps('description')}
                />
              </Box>

              {/* Horizontal Divider */}
              <Box sx={getHorizontalDividerStyles()} />

              {/* Group Ownership & Members Section */}
              <Box sx={{ ...getFlexBetweenContainerStyles(), mb: 1.5 }}>
                <SectionTitle>
                  Group Ownership & Members
                </SectionTitle>
              </Box>
              
              {/* Group Owner and Select Members in same row */}
              <Box sx={{ ...userFormStyles.formRow, mb: 1.75 }}>
                <ReusableSelectField
                  field="groupOwner"
                  label="Group Owner"
                  options={groupOwnerOptions}
                  placeholder="Select Group Owner"
                  value={selectedOwnerName}
                  onChange={(value) => handleInputChange('groupOwner', value)}
                  required={true}
                />
                <ReusableMultiSelectField
                  field="members"
                  label="Select Members"
                  options={membersOptions}
                  placeholder="Select Members"
                  value={formData.members.map(id => {
                    const user = activeUsers.find(u => String(u.id) === id);
                    if (!user) return '';
                    const fullName = getUserFullName(user);
                    // Show "(Owner)" suffix if this member is the owner
                    if (formData.groupOwner && String(user.id) === formData.groupOwner) {
                      return `${fullName} (Owner)`;
                    }
                    return fullName;
                  }).filter(name => name !== '')}
                  onChange={(value) => handleInputChange('members', value)}
                  required={true}
                />
              </Box>
            </Box>
          </Box>
        </Container>
        )}
      </Box>

      {/* Confirmation Dialog */}
      <NotificationAlert
        open={confirmOpen}
        variant="warning"
        title="Warning – Action Required"
        message={confirmMessage}
        onClose={handleConfirmNo}
        actions={[
          { label: 'No', onClick: handleConfirmNo, emphasis: 'secondary' },
          { label: 'Yes', onClick: handleConfirmYes, emphasis: 'primary' },
        ]}
      />
    </Box>
  );
};

export default GroupCreateForm;

