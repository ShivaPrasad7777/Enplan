import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import UserCreateForm from '../../../src/pages/userManagement/UserCreateForm';

// Mock all external dependencies
jest.mock('react-router-dom', () => ({
  useNavigate: () => jest.fn(),
  BrowserRouter: ({ children }: { children: React.ReactNode }) => <div>{children}</div>
}));

jest.mock('react-redux', () => ({
  useDispatch: () => jest.fn(),
    useSelector: jest.fn((selector) => {
      const mockState = {
        users: {
          users: [
            { id: 123, firstname: 'John', lastname: 'Doe', emailid: 'john.doe@example.com' },
            { id: 124, firstname: 'Jane', lastname: 'Smith', emailid: 'jane.smith@example.com' }
          ],
          hasUsers: true,
          usersForReporting: [],
          departments: ['IT', 'HR', 'Finance']
        },
        // Provide roles slice expected by component selectors
        roles: {
          roles: [{ id: 1, rolename: 'Admin' }, { id: 2, rolename: 'Manager' }],
          initialFetchAttempted: true,
          hasRoles: true
        }
      };
      try {
        // Some selector functions reference state.roles or state.users directly.
        // Detect common selector source by inspecting toString and return appropriate slice.
        const fnStr = selector && selector.toString ? selector.toString() : '';
        if (fnStr.includes('state.roles')) return mockState.roles;
        if (fnStr.includes('state.users')) return mockState.users;
        return selector(mockState);
      } catch (e) {
        return mockState;
      }
    }),
  Provider: ({ children }: { children: React.ReactNode }) => <div>{children}</div>
}));

jest.mock('../../../src/store/Reducers/userSlice', () => ({
  fetchRoles: jest.fn(() => ({ type: 'users/fetchRoles' })),
  fetchDepartments: jest.fn(() => ({ type: 'users/fetchDepartments' })),
  fetchUsersForReporting: jest.fn(() => ({ type: 'users/fetchUsersForReporting' })),
  fetchUsers: jest.fn(() => ({ type: 'users/fetchUsers' }))
}));

jest.mock('../../../src/services/userSaveService', () => ({
  saveUser: jest.fn(() => Promise.resolve({ success: true, id: 123 })),
  checkEmailExists: jest.fn(() => Promise.resolve(false))
}));

jest.mock('../../../src/utils/formValidationUtils', () => {
  const actual = jest.requireActual('../../../src/utils/formValidationUtils');
  return {
    ...actual,
    validateRequiredFields: jest.fn((formData, requiredFields, errors) => {
      return actual.validateRequiredFields(formData, requiredFields, errors);
    }),
    validateArrayFields: jest.fn((formData, requiredFields, errors) => {
      return actual.validateArrayFields(formData, requiredFields, errors);
    }),
    validateFormats: jest.fn((formData, formatValidations, errors) => {
      return actual.validateFormats(formData, formatValidations, errors);
    }),
    validateEmail: jest.fn((email) => actual.validateEmail(email)),
    validatePhoneNumber: jest.fn((phone) => actual.validatePhoneNumber(phone)),
    validatePhoneNumberLength: jest.fn((phone) => actual.validatePhoneNumberLength(phone)),
    validateMaxLength: jest.fn((value, maxLength) => actual.validateMaxLength(value, maxLength)),
  };
});

jest.mock('../../../src/utils/userFormUtils', () => {
  const actual = jest.requireActual('../../../src/utils/userFormUtils');
  return {
    ...actual,
    isInAdminApp: jest.fn(() => false),
    getNavigationPath: jest.fn(() => '/user-management'),
    navigateToUserManagement: jest.fn((navigate) => navigate('/user-management')),
    updateFormData: jest.fn((setFormData, updates) => {
      setFormData((prev: any) => ({ ...prev, ...updates }));
    }),
    TabPanel: ({ children, value, index }: any) => value === index ? <div>{children}</div> : null,
    createCompleteUserData: jest.fn((formData) => formData),
    validateSubmissionPrerequisites: jest.fn(() => true),
    showSaveConfirmationMessage: jest.fn((setShowSaveConfirmation) => {
      setShowSaveConfirmation(true);
      setTimeout(() => setShowSaveConfirmation(false), 7500);
    }),
    hideSaveConfirmationMessage: jest.fn((setShowSaveConfirmation) => {
      setShowSaveConfirmation(false);
    }),
    hasPermissionsTabValues: actual.hasPermissionsTabValues,
    createHandleDuplicatePermissions: actual.createHandleDuplicatePermissions,
  };
});

jest.mock('../../../src/hooks/useUserFormState', () => ({
  useUserFormState: jest.fn(() => ({
    activeTab: 0,
    setActiveTab: jest.fn(),
    isFormModified: false,
    setIsFormModified: jest.fn(),
    confirmOpen: false,
    setConfirmOpen: jest.fn(),
    confirmMessage: '',
    setConfirmMessage: jest.fn(),
    confirmType: null,
    setConfirmType: jest.fn(),
    notification: null,
    setNotification: jest.fn(),
    isSaveSuccessful: false,
    setIsSaveSuccessful: jest.fn(),
    isLoading: false,
    setIsLoading: jest.fn(),
    validationErrors: {},
    setValidationErrors: jest.fn(),
    savedUserId: null,
    setSavedUserId: jest.fn(),
    currentUserIdRef: { current: null },
    isDataSaved: false,
    setIsDataSaved: jest.fn(),
    originalFormData: null,
    setOriginalFormData: jest.fn(),
    isPermissionSaved: false,
    setIsPermissionSaved: jest.fn(),
    originalPermissionData: null,
    setOriginalPermissionData: jest.fn(),
    showSaveConfirmation: false,
    setShowSaveConfirmation: jest.fn(),
    permissionResetTrigger: 0,
    setPermissionResetTrigger: jest.fn(),
    frontendSavedData: null,
    setFrontendSavedData: jest.fn(),
    isUserDetailsSavedToFrontend: false,
    setIsUserDetailsSavedToFrontend: jest.fn(),
    isPermissionsSavedToFrontend: false,
    setIsPermissionsSavedToFrontend: jest.fn(),
    isSubmitLoading: false,
    setIsSubmitLoading: jest.fn(),
    formData: {
      id: undefined,
      firstName: '',
      lastName: '',
      phoneNumber: '',
      role: '',
      department: '',
      emailId: '',
      selfReporting: false,
      reportingManager: '',
      dottedLineManager: '',
      regions: [],
      countries: [],
      divisions: [],
      groups: [],
      departments: [],
      classes: [],
      subClasses: [],
      permissions: undefined,
    },
    setFormData: jest.fn(),
  }))
}));

jest.mock('../../../src/components/userManagement/PermissionTableConstants', () => ({
  getUserFormStyles: () => ({
    container: {},
    formContainer: {},
    tabContainer: {},
    tabPanel: {},
    formSection: {},
    formRow: {},
    formField: {},
    scrollableContent: {}
  }),
  getHorizontalDividerStyles: () => ({}),
  getVerticalDividerStyles: () => ({}),
  getSmallVerticalDividerStyles: () => ({}),
  getSectionTitleContainerStyles: () => ({}),
  getFlexBetweenContainerStyles: () => ({}),
  getActionButtonStyles: () => ({}),
  getButtonContentStyles: () => ({}),
  getButtonTextStyles: () => ({})
}));

jest.mock('commonApp/FormHeaderWithTabs', () => {
  return function MockFormHeaderWithTabs({ 
    title, 
    tabs, 
    activeTab, 
    onTabChange, 
    onBack, 
    onReset, 
    onCancel, 
    onSave, 
    onNext,
    isFormModified,
    isSaveDisabled,
    isNextDisabled,
        {showSaveButton && (
          <button 
            data-testid="save-button" 
            onClick={() => onSave && onSave()}
          >
            Save
          </button>
        )}
        {showNextButton && (
          <button 
            data-testid="next-button" 
            onClick={() => onNext && onNext()}
          >
            {useSubmitIcon ? submitButtonText || 'Submit' : 'Next'}
          </button>
        )}
          </button>
        ))}
        <button data-testid="back-button" onClick={onBack}>Back</button>
        <button data-testid="reset-button" onClick={onReset}>Reset</button>
        <button data-testid="cancel-button" onClick={onCancel}>Cancel</button>
        {showSaveButton && (
          <button 
            data-testid="save-button" 
            onClick={onSave}
            disabled={isSaveDisabled}
          >
            Save
          </button>
        )}
        {showNextButton && (
          <button 
            data-testid="next-button" 
            onClick={onNext}
            disabled={isNextDisabled}
          >
            {useSubmitIcon ? submitButtonText || 'Submit' : 'Next'}
          </button>
        )}
        {statusMessage && (
          <div data-testid="status-message">{statusMessage}</div>
        )}
      </div>
    );
  };
});

jest.mock('commonApp/CustomCheckbox', () => {
  return function MockCustomCheckbox({ label, checked, onChange, ...props }: any) {
    const name = props.name || (label === 'Self Reporting' ? 'selfReporting' : 'default');
    return (
      <div data-testid={`checkbox-${name}`} {...props}>
        <label>
          <input
            name={name}
            type="checkbox"
            checked={checked || false}
            onChange={(e) => onChange && onChange(e)}
          />
          {label}
        </label>
      </div>
    );
  };
});

jest.mock('commonApp/NotificationAlert', () => {
  return function MockNotificationAlert({ 
    open, 
    variant, 
    message, 
    title, 
    onClose, 
    actions, 
    autoHideDuration,
    ...props 
  }: any) {
    if (!open) return null;
    return (
      <div 
        data-testid="notification-alert" 
        data-variant={variant}
        data-title={title}
        data-message={message}
        {...props}
      >
        {title && <div data-testid="alert-title">{title}</div>}
        {message && <div data-testid="alert-message">{message}</div>}
        {actions && actions.map((action: any, index: number) => (
          <button key={index} data-testid={`alert-action-${action.label.toLowerCase()}`} onClick={action.onClick}>
            {action.label}
          </button>
        ))}
        <button data-testid="alert-close" onClick={onClose}>Close</button>
      </div>
    );
  };
});

jest.mock('../../../src/components/userManagement/PermissionsTabLayout', () => {
  return function MockPermissionsTabLayout({ formData, onInputChange, resetTrigger }: any) {
    return (
      <div data-testid="permissions-tab-layout">
        <div data-testid="permissions-reset-trigger">{resetTrigger}</div>
        <button 
          data-testid="permissions-test-button"
          onClick={() => onInputChange('regions', ['North America'])}
        >
          Test Permission Change
        </button>
      </div>
    );
  };
});

// Mock duplicate permission panel hook and wrapper to avoid executing complex UI logic
jest.mock('../../../src/hooks/useDuplicatePermissionPanel', () => ({
  useDuplicatePermissionPanel: jest.fn(() => ({
    isOpen: false,
    toggleDuplicatePanel: jest.fn(),
    onDuplicate: jest.fn()
  }))
}));

jest.mock('../../../src/components/userManagement/DuplicatePermissionPanelWrapper', () => {
  return function MockDuplicatePermissionPanelWrapper({ isOpen, onClose }: any) {
    return isOpen ? <div data-testid="duplicate-panel" /> : null;
  };
});

// Mock useModulePermissions hook to avoid network/API calls during tests
jest.mock('../../../src/hooks/useModulePermissions', () => ({
  useModulePermissions: jest.fn(() => ({
    modulesData: {},
    loading: false,
    error: null,
    rawData: [],
    loadModulePermissions: jest.fn()
  }))
}));

jest.mock('../../../src/components/userManagement/UserFormComponents', () => ({
  ReusableTextField: ({ field, label, value, onChange, error, errorMessage, ...props }: any) => (
    <div data-testid={`textfield-${field}`} {...props}>
      <label>{label}</label>
      <input
        name={field}
        value={value || ''}
        onChange={(e) => onChange?.(e.target.value)}
        data-error={error}
      />
      {error && errorMessage && <span data-testid={`error-${field}`}>{errorMessage}</span>}
    </div>
  ),
  ReusableSelectField: ({ field, label, value, onChange, options, placeholder, required, disabled, error, errorMessage, ...props }: any) => (
    <div data-testid={`selectfield-${field}`} {...props}>
      <label>{label}</label>
      <select
        name={field}
        value={value || ''}
        onChange={(e) => onChange?.(e.target.value)}
        disabled={disabled}
        required={required}
        data-error={error}
      >
        <option value="">{placeholder}</option>
        {options?.map((option: string, index: number) => (
          <option key={index} value={option}>{option}</option>
        ))}
      </select>
      {error && errorMessage && <span data-testid={`error-${field}`}>{errorMessage}</span>}
    </div>
  ),
  SectionTitle: ({ children, sx }: any) => <h3 data-testid="section-title" style={sx}>{children}</h3>,
  EmptyFormField: () => <div data-testid="empty-form-field" />
}));

// Create a mock store
const mockStore = configureStore({
  reducer: {
    users: () => ({
      users: [
        { id: 123, firstname: 'John', lastname: 'Doe', emailid: 'john.doe@example.com' },
        { id: 124, firstname: 'Jane', lastname: 'Smith', emailid: 'jane.smith@example.com' }
      ],
      hasUsers: true,
      roles: ['Admin', 'Manager', 'Developer'],
      departments: ['IT', 'HR', 'Finance'],
      usersForReporting: []
    })
  }
});

const TestWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <Provider store={mockStore}>
    <BrowserRouter>
      {children}
    </BrowserRouter>
  </Provider>
);

describe('UserCreateForm - Validation Paths and Form States', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('validates User Details tab required fields', () => {
    const mockSetValidationErrors = jest.fn();
    const formValidationUtils = require('../../../src/utils/formValidationUtils');

    const { useUserFormState } = require('../../../src/hooks/useUserFormState');
    useUserFormState.mockReturnValue({
      activeTab: 0,
      setActiveTab: jest.fn(),
      isFormModified: false,
      setIsFormModified: jest.fn(),
      confirmOpen: false,
      setConfirmOpen: jest.fn(),
      confirmMessage: '',
      setConfirmMessage: jest.fn(),
      confirmType: null,
      setConfirmType: jest.fn(),
      notification: null,
      setNotification: jest.fn(),
      isSaveSuccessful: false,
      setIsSaveSuccessful: jest.fn(),
      isLoading: false,
      setIsLoading: jest.fn(),
      validationErrors: {},
      setValidationErrors: mockSetValidationErrors,
      savedUserId: null,
      setSavedUserId: jest.fn(),
      currentUserIdRef: { current: null },
      isDataSaved: false,
      setIsDataSaved: jest.fn(),
      originalFormData: null,
      setOriginalFormData: jest.fn(),
      isPermissionSaved: false,
      setIsPermissionSaved: jest.fn(),
      originalPermissionData: null,
      setOriginalPermissionData: jest.fn(),
      showSaveConfirmation: false,
      setShowSaveConfirmation: jest.fn(),
      permissionResetTrigger: 0,
      setPermissionResetTrigger: jest.fn(),
      frontendSavedData: null,
      setFrontendSavedData: jest.fn(),
      isUserDetailsSavedToFrontend: false,
      setIsUserDetailsSavedToFrontend: jest.fn(),
      isPermissionsSavedToFrontend: false,
      setIsPermissionsSavedToFrontend: jest.fn(),
      isSubmitLoading: false,
      setIsSubmitLoading: jest.fn(),
      formData: {
        firstName: '',
        lastName: '',
        phoneNumber: '',
        role: '',
        department: '',
        emailId: '',
        selfReporting: false,
        reportingManager: '',
        dottedLineManager: '',
        regions: [],
        countries: [],
        divisions: [],
        groups: [],
        departments: [],
        classes: [],
        subClasses: [],
        permissions: undefined,
      },
      setFormData: jest.fn(),
    });

    render(
      <TestWrapper>
        <UserCreateForm />
      </TestWrapper>
    );

    const saveButton = screen.getByTestId('save-button');
    fireEvent.click(saveButton);

    expect(formValidationUtils.validateRequiredFields).toHaveBeenCalled();
    expect(formValidationUtils.validateFormats).toHaveBeenCalled();
    expect(mockSetValidationErrors).toHaveBeenCalled();
  });

  it('validates Permissions tab required array fields', () => {
    const mockSetValidationErrors = jest.fn();
    const formValidationUtils = require('../../../src/utils/formValidationUtils');

    const { useUserFormState } = require('../../../src/hooks/useUserFormState');
    useUserFormState.mockReturnValue({
      activeTab: 1,
      setActiveTab: jest.fn(),
      isFormModified: false,
      setIsFormModified: jest.fn(),
      confirmOpen: false,
      setConfirmOpen: jest.fn(),
      confirmMessage: '',
      setConfirmMessage: jest.fn(),
      confirmType: null,
      setConfirmType: jest.fn(),
      notification: null,
      setNotification: jest.fn(),
      isSaveSuccessful: false,
      setIsSaveSuccessful: jest.fn(),
      isLoading: false,
      setIsLoading: jest.fn(),
      validationErrors: {},
      setValidationErrors: mockSetValidationErrors,
      savedUserId: null,
      setSavedUserId: jest.fn(),
      currentUserIdRef: { current: null },
      isDataSaved: false,
      setIsDataSaved: jest.fn(),
      originalFormData: null,
      setOriginalFormData: jest.fn(),
      isPermissionSaved: false,
      setIsPermissionSaved: jest.fn(),
      originalPermissionData: null,
      setOriginalPermissionData: jest.fn(),
      showSaveConfirmation: false,
      setShowSaveConfirmation: jest.fn(),
      permissionResetTrigger: 0,
      setPermissionResetTrigger: jest.fn(),
      frontendSavedData: null,
      setFrontendSavedData: jest.fn(),
      isUserDetailsSavedToFrontend: false,
      setIsUserDetailsSavedToFrontend: jest.fn(),
      isPermissionsSavedToFrontend: false,
      setIsPermissionsSavedToFrontend: jest.fn(),
      isSubmitLoading: false,
      setIsSubmitLoading: jest.fn(),
      formData: {
        firstName: 'John',
        lastName: 'Doe',
        phoneNumber: '1234567890',
        role: 'Admin',
        department: 'IT',
        emailId: 'john.doe@example.com',
        selfReporting: false,
        reportingManager: 'Jane Smith',
        dottedLineManager: '',
        regions: [],
        countries: [],
        divisions: [],
        groups: [],
        departments: [],
        classes: [],
        subClasses: [],
        permissions: undefined,
      },
      setFormData: jest.fn(),
    });

    render(
      <TestWrapper>
        <UserCreateForm />
      </TestWrapper>
    );

    const saveButton = screen.getByTestId('save-button');
    fireEvent.click(saveButton);

    expect(formValidationUtils.validateArrayFields).toHaveBeenCalled();
    expect(mockSetValidationErrors).toHaveBeenCalled();
  });

  it('validates email format', () => {
    const mockSetValidationErrors = jest.fn();
    const formValidationUtils = require('../../../src/utils/formValidationUtils');
    formValidationUtils.validateEmail.mockReturnValue(false);

    const { useUserFormState } = require('../../../src/hooks/useUserFormState');
    useUserFormState.mockReturnValue({
      activeTab: 0,
      setActiveTab: jest.fn(),
      isFormModified: false,
      setIsFormModified: jest.fn(),
      confirmOpen: false,
      setConfirmOpen: jest.fn(),
      confirmMessage: '',
      setConfirmMessage: jest.fn(),
      confirmType: null,
      setConfirmType: jest.fn(),
      notification: null,
      setNotification: jest.fn(),
      isSaveSuccessful: false,
      setIsSaveSuccessful: jest.fn(),
      isLoading: false,
      setIsLoading: jest.fn(),
      validationErrors: {},
      setValidationErrors: mockSetValidationErrors,
      savedUserId: null,
      setSavedUserId: jest.fn(),
      currentUserIdRef: { current: null },
      isDataSaved: false,
      setIsDataSaved: jest.fn(),
      originalFormData: null,
      setOriginalFormData: jest.fn(),
      isPermissionSaved: false,
      setIsPermissionSaved: jest.fn(),
      originalPermissionData: null,
      setOriginalPermissionData: jest.fn(),
      showSaveConfirmation: false,
      setShowSaveConfirmation: jest.fn(),
      permissionResetTrigger: 0,
      setPermissionResetTrigger: jest.fn(),
      frontendSavedData: null,
      setFrontendSavedData: jest.fn(),
      isUserDetailsSavedToFrontend: false,
      setIsUserDetailsSavedToFrontend: jest.fn(),
      isPermissionsSavedToFrontend: false,
      setIsPermissionsSavedToFrontend: jest.fn(),
      isSubmitLoading: false,
      setIsSubmitLoading: jest.fn(),
      formData: {
        firstName: 'John',
        lastName: 'Doe',
        phoneNumber: '1234567890',
        role: 'Admin',
        department: 'IT',
        emailId: 'invalid-email',
        selfReporting: false,
        reportingManager: 'Jane Smith',
        dottedLineManager: '',
        regions: [],
        countries: [],
        divisions: [],
        groups: [],
        departments: [],
        classes: [],
        subClasses: [],
        permissions: undefined,
      },
      setFormData: jest.fn(),
    });

    render(
      <TestWrapper>
        <UserCreateForm />
      </TestWrapper>
    );

    const saveButton = screen.getByTestId('save-button');
    fireEvent.click(saveButton);

    expect(formValidationUtils.validateEmail).toHaveBeenCalledWith('invalid-email');
    expect(mockSetValidationErrors).toHaveBeenCalled();
  });

  it('validates phone number format', () => {
    const mockSetValidationErrors = jest.fn();
    const formValidationUtils = require('../../../src/utils/formValidationUtils');
    formValidationUtils.validatePhoneNumber.mockReturnValue(false);

    const { useUserFormState } = require('../../../src/hooks/useUserFormState');
    useUserFormState.mockReturnValue({
      activeTab: 0,
      setActiveTab: jest.fn(),
      isFormModified: false,
      setIsFormModified: jest.fn(),
      confirmOpen: false,
      setConfirmOpen: jest.fn(),
      confirmMessage: '',
      setConfirmMessage: jest.fn(),
      confirmType: null,
      setConfirmType: jest.fn(),
      notification: null,
      setNotification: jest.fn(),
      isSaveSuccessful: false,
      setIsSaveSuccessful: jest.fn(),
      isLoading: false,
      setIsLoading: jest.fn(),
      validationErrors: {},
      setValidationErrors: mockSetValidationErrors,
      savedUserId: null,
      setSavedUserId: jest.fn(),
      currentUserIdRef: { current: null },
      isDataSaved: false,
      setIsDataSaved: jest.fn(),
      originalFormData: null,
      setOriginalFormData: jest.fn(),
      isPermissionSaved: false,
      setIsPermissionSaved: jest.fn(),
      originalPermissionData: null,
      setOriginalPermissionData: jest.fn(),
      showSaveConfirmation: false,
      setShowSaveConfirmation: jest.fn(),
      permissionResetTrigger: 0,
      setPermissionResetTrigger: jest.fn(),
      frontendSavedData: null,
      setFrontendSavedData: jest.fn(),
      isUserDetailsSavedToFrontend: false,
      setIsUserDetailsSavedToFrontend: jest.fn(),
      isPermissionsSavedToFrontend: false,
      setIsPermissionsSavedToFrontend: jest.fn(),
      isSubmitLoading: false,
      setIsSubmitLoading: jest.fn(),
      formData: {
        firstName: 'John',
        lastName: 'Doe',
        phoneNumber: 'invalid-phone',
        role: 'Admin',
        department: 'IT',
        emailId: 'john.doe@example.com',
        selfReporting: false,
        reportingManager: 'Jane Smith',
        dottedLineManager: '',
        regions: [],
        countries: [],
        divisions: [],
        groups: [],
        departments: [],
        classes: [],
        subClasses: [],
        permissions: undefined,
      },
      setFormData: jest.fn(),
    });

    render(
      <TestWrapper>
        <UserCreateForm />
      </TestWrapper>
    );

    const saveButton = screen.getByTestId('save-button');
    fireEvent.click(saveButton);

    expect(formValidationUtils.validatePhoneNumber).toHaveBeenCalledWith('invalid-phone');
    expect(mockSetValidationErrors).toHaveBeenCalled();
  });

  it('validates reporting manager requirement when not self-reporting', () => {
    const mockSetValidationErrors = jest.fn();

    const { useUserFormState } = require('../../../src/hooks/useUserFormState');
    useUserFormState.mockReturnValue({
      activeTab: 0,
      setActiveTab: jest.fn(),
      isFormModified: false,
      setIsFormModified: jest.fn(),
      confirmOpen: false,
      setConfirmOpen: jest.fn(),
      confirmMessage: '',
      setConfirmMessage: jest.fn(),
      confirmType: null,
      setConfirmType: jest.fn(),
      notification: null,
      setNotification: jest.fn(),
      isSaveSuccessful: false,
      setIsSaveSuccessful: jest.fn(),
      isLoading: false,
      setIsLoading: jest.fn(),
      validationErrors: {},
      setValidationErrors: mockSetValidationErrors,
      savedUserId: null,
      setSavedUserId: jest.fn(),
      currentUserIdRef: { current: null },
      isDataSaved: false,
      setIsDataSaved: jest.fn(),
      originalFormData: null,
      setOriginalFormData: jest.fn(),
      isPermissionSaved: false,
      setIsPermissionSaved: jest.fn(),
      originalPermissionData: null,
      setOriginalPermissionData: jest.fn(),
      showSaveConfirmation: false,
      setShowSaveConfirmation: jest.fn(),
      permissionResetTrigger: 0,
      setPermissionResetTrigger: jest.fn(),
      frontendSavedData: null,
      setFrontendSavedData: jest.fn(),
      isUserDetailsSavedToFrontend: false,
      setIsUserDetailsSavedToFrontend: jest.fn(),
      isPermissionsSavedToFrontend: false,
      setIsPermissionsSavedToFrontend: jest.fn(),
      isSubmitLoading: false,
      setIsSubmitLoading: jest.fn(),
      formData: {
        firstName: 'John',
        lastName: 'Doe',
        phoneNumber: '1234567890',
        role: 'Admin',
        department: 'IT',
        emailId: 'john.doe@example.com',
        selfReporting: false,
        reportingManager: '', // Missing required field
        dottedLineManager: '',
        regions: [],
        countries: [],
        divisions: [],
        groups: [],
        departments: [],
        classes: [],
        subClasses: [],
        permissions: undefined,
      },
      setFormData: jest.fn(),
    });

    render(
      <TestWrapper>
        <UserCreateForm />
      </TestWrapper>
    );

    const saveButton = screen.getByTestId('save-button');
    fireEvent.click(saveButton);

    expect(mockSetValidationErrors).toHaveBeenCalled();
  });

  it('handles form validation with self-reporting enabled', () => {
    const mockSetValidationErrors = jest.fn();

    const { useUserFormState } = require('../../../src/hooks/useUserFormState');
    useUserFormState.mockReturnValue({
      activeTab: 0,
      setActiveTab: jest.fn(),
      isFormModified: false,
      setIsFormModified: jest.fn(),
      confirmOpen: false,
      setConfirmOpen: jest.fn(),
      confirmMessage: '',
      setConfirmMessage: jest.fn(),
      confirmType: null,
      setConfirmType: jest.fn(),
      notification: null,
      setNotification: jest.fn(),
      isSaveSuccessful: false,
      setIsSaveSuccessful: jest.fn(),
      isLoading: false,
      setIsLoading: jest.fn(),
      validationErrors: {},
      setValidationErrors: mockSetValidationErrors,
      savedUserId: null,
      setSavedUserId: jest.fn(),
      currentUserIdRef: { current: null },
      isDataSaved: false,
      setIsDataSaved: jest.fn(),
      originalFormData: null,
      setOriginalFormData: jest.fn(),
      isPermissionSaved: false,
      setIsPermissionSaved: jest.fn(),
      originalPermissionData: null,
      setOriginalPermissionData: jest.fn(),
      showSaveConfirmation: false,
      setShowSaveConfirmation: jest.fn(),
      permissionResetTrigger: 0,
      setPermissionResetTrigger: jest.fn(),
      frontendSavedData: null,
      setFrontendSavedData: jest.fn(),
      isUserDetailsSavedToFrontend: false,
      setIsUserDetailsSavedToFrontend: jest.fn(),
      isPermissionsSavedToFrontend: false,
      setIsPermissionsSavedToFrontend: jest.fn(),
      isSubmitLoading: false,
      setIsSubmitLoading: jest.fn(),
      formData: {
        firstName: 'John',
        lastName: 'Doe',
        phoneNumber: '1234567890',
        role: 'Admin',
        department: 'IT',
        emailId: 'john.doe@example.com',
        selfReporting: true, // Self-reporting enabled
        reportingManager: '',
        dottedLineManager: '',
        regions: [],
        countries: [],
        divisions: [],
        groups: [],
        departments: [],
        classes: [],
        subClasses: [],
        permissions: undefined,
      },
      setFormData: jest.fn(),
    });

    render(
      <TestWrapper>
        <UserCreateForm />
      </TestWrapper>
    );

    const saveButton = screen.getByTestId('save-button');
    fireEvent.click(saveButton);

    expect(mockSetValidationErrors).toHaveBeenCalled();
  });

  it('handles form validation error clearing', () => {
    const mockSetValidationErrors = jest.fn();

    const { useUserFormState } = require('../../../src/hooks/useUserFormState');
    useUserFormState.mockReturnValue({
      activeTab: 0,
      setActiveTab: jest.fn(),
      isFormModified: false,
      setIsFormModified: jest.fn(),
      confirmOpen: false,
      setConfirmOpen: jest.fn(),
      confirmMessage: '',
      setConfirmMessage: jest.fn(),
      confirmType: null,
      setConfirmType: jest.fn(),
      notification: null,
      setNotification: jest.fn(),
      isSaveSuccessful: false,
      setIsSaveSuccessful: jest.fn(),
      isLoading: false,
      setIsLoading: jest.fn(),
      validationErrors: {
        firstName: 'First Name is required',
        reportingManager: 'Reporting Manager is required'
      },
      setValidationErrors: mockSetValidationErrors,
      savedUserId: null,
      setSavedUserId: jest.fn(),
      currentUserIdRef: { current: null },
      isDataSaved: false,
      setIsDataSaved: jest.fn(),
      originalFormData: null,
      setOriginalFormData: jest.fn(),
      isPermissionSaved: false,
      setIsPermissionSaved: jest.fn(),
      originalPermissionData: null,
      setOriginalPermissionData: jest.fn(),
      showSaveConfirmation: false,
      setShowSaveConfirmation: jest.fn(),
      permissionResetTrigger: 0,
      setPermissionResetTrigger: jest.fn(),
      frontendSavedData: null,
      setFrontendSavedData: jest.fn(),
      isUserDetailsSavedToFrontend: false,
      setIsUserDetailsSavedToFrontend: jest.fn(),
      isPermissionsSavedToFrontend: false,
      setIsPermissionsSavedToFrontend: jest.fn(),
      isSubmitLoading: false,
      setIsSubmitLoading: jest.fn(),
      formData: {
        firstName: 'John',
        lastName: 'Doe',
        phoneNumber: '1234567890',
        role: 'Admin',
        department: 'IT',
        emailId: 'john.doe@example.com',
        selfReporting: false,
        reportingManager: '',
        dottedLineManager: '',
        regions: [],
        countries: [],
        divisions: [],
        groups: [],
        departments: [],
        classes: [],
        subClasses: [],
        permissions: undefined,
      },
      setFormData: jest.fn(),
    });

    render(
      <TestWrapper>
        <UserCreateForm />
      </TestWrapper>
    );

    // Test input change to clear validation error
    const firstNameInput = screen.getByTestId('textfield-firstName').querySelector('input');
    fireEvent.change(firstNameInput!, { target: { value: 'John' } });

    expect(mockSetValidationErrors).toHaveBeenCalled();
  });

  it('handles form validation with self-reporting checkbox change', () => {
    const mockSetValidationErrors = jest.fn();

    const { useUserFormState } = require('../../../src/hooks/useUserFormState');
    useUserFormState.mockReturnValue({
      activeTab: 0,
      setActiveTab: jest.fn(),
      isFormModified: false,
      setIsFormModified: jest.fn(),
      confirmOpen: false,
      setConfirmOpen: jest.fn(),
      confirmMessage: '',
      setConfirmMessage: jest.fn(),
      confirmType: null,
      setConfirmType: jest.fn(),
      notification: null,
      setNotification: jest.fn(),
      isSaveSuccessful: false,
      setIsSaveSuccessful: jest.fn(),
      isLoading: false,
      setIsLoading: jest.fn(),
      validationErrors: {
        reportingManager: 'Reporting Manager is required'
      },
      setValidationErrors: mockSetValidationErrors,
      savedUserId: null,
      setSavedUserId: jest.fn(),
      currentUserIdRef: { current: null },
      isDataSaved: false,
      setIsDataSaved: jest.fn(),
      originalFormData: null,
      setOriginalFormData: jest.fn(),
      isPermissionSaved: false,
      setIsPermissionSaved: jest.fn(),
      originalPermissionData: null,
      setOriginalPermissionData: jest.fn(),
      showSaveConfirmation: false,
      setShowSaveConfirmation: jest.fn(),
      permissionResetTrigger: 0,
      setPermissionResetTrigger: jest.fn(),
      frontendSavedData: null,
      setFrontendSavedData: jest.fn(),
      isUserDetailsSavedToFrontend: false,
      setIsUserDetailsSavedToFrontend: jest.fn(),
      isPermissionsSavedToFrontend: false,
      setIsPermissionsSavedToFrontend: jest.fn(),
      isSubmitLoading: false,
      setIsSubmitLoading: jest.fn(),
      formData: {
        firstName: 'John',
        lastName: 'Doe',
        phoneNumber: '1234567890',
        role: 'Admin',
        department: 'IT',
        emailId: 'john.doe@example.com',
        selfReporting: false,
        reportingManager: '',
        dottedLineManager: '',
        regions: [],
        countries: [],
        divisions: [],
        groups: [],
        departments: [],
        classes: [],
        subClasses: [],
        permissions: undefined,
      },
      setFormData: jest.fn(),
    });

    render(
      <TestWrapper>
        <UserCreateForm />
      </TestWrapper>
    );

    // Test self-reporting checkbox change to clear reporting manager error
    const selfReportingCheckbox = screen.getByTestId('checkbox-selfReporting').querySelector('input');
    fireEvent.click(selfReportingCheckbox!);

    expect(mockSetValidationErrors).toHaveBeenCalled();
  });

  it('handles form validation with all validation utilities', () => {
    const mockSetValidationErrors = jest.fn();
    const formValidationUtils = require('../../../src/utils/formValidationUtils');

    const { useUserFormState } = require('../../../src/hooks/useUserFormState');
    useUserFormState.mockReturnValue({
      activeTab: 0,
      setActiveTab: jest.fn(),
      isFormModified: false,
      setIsFormModified: jest.fn(),
      confirmOpen: false,
      setConfirmOpen: jest.fn(),
      confirmMessage: '',
      setConfirmMessage: jest.fn(),
      confirmType: null,
      setConfirmType: jest.fn(),
      notification: null,
      setNotification: jest.fn(),
      isSaveSuccessful: false,
      setIsSaveSuccessful: jest.fn(),
      isLoading: false,
      setIsLoading: jest.fn(),
      validationErrors: {},
      setValidationErrors: mockSetValidationErrors,
      savedUserId: null,
      setSavedUserId: jest.fn(),
      currentUserIdRef: { current: null },
      isDataSaved: false,
      setIsDataSaved: jest.fn(),
      originalFormData: null,
      setOriginalFormData: jest.fn(),
      isPermissionSaved: false,
      setIsPermissionSaved: jest.fn(),
      originalPermissionData: null,
      setOriginalPermissionData: jest.fn(),
      showSaveConfirmation: false,
      setShowSaveConfirmation: jest.fn(),
      permissionResetTrigger: 0,
      setPermissionResetTrigger: jest.fn(),
      frontendSavedData: null,
      setFrontendSavedData: jest.fn(),
      isUserDetailsSavedToFrontend: false,
      setIsUserDetailsSavedToFrontend: jest.fn(),
      isPermissionsSavedToFrontend: false,
      setIsPermissionsSavedToFrontend: jest.fn(),
      isSubmitLoading: false,
      setIsSubmitLoading: jest.fn(),
      formData: {
        firstName: 'John',
        lastName: 'Doe',
        phoneNumber: '1234567890',
        role: 'Admin',
        department: 'IT',
        emailId: 'john.doe@example.com',
        selfReporting: false,
        reportingManager: 'Jane Smith',
        dottedLineManager: '',
        regions: [],
        countries: [],
        divisions: [],
        groups: [],
        departments: [],
        classes: [],
        subClasses: [],
        permissions: undefined,
      },
      setFormData: jest.fn(),
    });

    render(
      <TestWrapper>
        <UserCreateForm />
      </TestWrapper>
    );

    const saveButton = screen.getByTestId('save-button');
    fireEvent.click(saveButton);

    expect(formValidationUtils.validateRequiredFields).toHaveBeenCalled();
    expect(formValidationUtils.validateFormats).toHaveBeenCalled();
    expect(mockSetValidationErrors).toHaveBeenCalled();
  });

  it('handles form validation with permissions tab', () => {
    const mockSetValidationErrors = jest.fn();
    const formValidationUtils = require('../../../src/utils/formValidationUtils');

    const { useUserFormState } = require('../../../src/hooks/useUserFormState');
    useUserFormState.mockReturnValue({
      activeTab: 1,
      setActiveTab: jest.fn(),
      isFormModified: false,
      setIsFormModified: jest.fn(),
      confirmOpen: false,
      setConfirmOpen: jest.fn(),
      confirmMessage: '',
      setConfirmMessage: jest.fn(),
      confirmType: null,
      setConfirmType: jest.fn(),
      notification: null,
      setNotification: jest.fn(),
      isSaveSuccessful: false,
      setIsSaveSuccessful: jest.fn(),
      isLoading: false,
      setIsLoading: jest.fn(),
      validationErrors: {},
      setValidationErrors: mockSetValidationErrors,
      savedUserId: null,
      setSavedUserId: jest.fn(),
      currentUserIdRef: { current: null },
      isDataSaved: false,
      setIsDataSaved: jest.fn(),
      originalFormData: null,
      setOriginalFormData: jest.fn(),
      isPermissionSaved: false,
      setIsPermissionSaved: jest.fn(),
      originalPermissionData: null,
      setOriginalPermissionData: jest.fn(),
      showSaveConfirmation: false,
      setShowSaveConfirmation: jest.fn(),
      permissionResetTrigger: 0,
      setPermissionResetTrigger: jest.fn(),
      frontendSavedData: null,
      setFrontendSavedData: jest.fn(),
      isUserDetailsSavedToFrontend: false,
      setIsUserDetailsSavedToFrontend: jest.fn(),
      isPermissionsSavedToFrontend: false,
      setIsPermissionsSavedToFrontend: jest.fn(),
      isSubmitLoading: false,
      setIsSubmitLoading: jest.fn(),
      formData: {
        firstName: 'John',
        lastName: 'Doe',
        phoneNumber: '1234567890',
        role: 'Admin',
        department: 'IT',
        emailId: 'john.doe@example.com',
        selfReporting: false,
        reportingManager: 'Jane Smith',
        dottedLineManager: '',
        regions: ['North America'],
        countries: ['USA'],
        divisions: ['Engineering'],
        groups: ['Development'],
        departments: ['IT'],
        classes: ['Senior'],
        subClasses: ['Lead'],
        permissions: undefined,
      },
      setFormData: jest.fn(),
    });

    render(
      <TestWrapper>
        <UserCreateForm />
      </TestWrapper>
    );

    const saveButton = screen.getByTestId('save-button');
    fireEvent.click(saveButton);

    expect(formValidationUtils.validateArrayFields).toHaveBeenCalled();
    expect(mockSetValidationErrors).toHaveBeenCalled();
  });

  it('handles form validation with mixed validation errors', () => {
    const mockSetValidationErrors = jest.fn();
    const formValidationUtils = require('../../../src/utils/formValidationUtils');
    formValidationUtils.validateEmail.mockReturnValue(false);
    formValidationUtils.validatePhoneNumber.mockReturnValue(false);

    const { useUserFormState } = require('../../../src/hooks/useUserFormState');
    useUserFormState.mockReturnValue({
      activeTab: 0,
      setActiveTab: jest.fn(),
      isFormModified: false,
      setIsFormModified: jest.fn(),
      confirmOpen: false,
      setConfirmOpen: jest.fn(),
      confirmMessage: '',
      setConfirmMessage: jest.fn(),
      confirmType: null,
      setConfirmType: jest.fn(),
      notification: null,
      setNotification: jest.fn(),
      isSaveSuccessful: false,
      setIsSaveSuccessful: jest.fn(),
      isLoading: false,
      setIsLoading: jest.fn(),
      validationErrors: {},
      setValidationErrors: mockSetValidationErrors,
      savedUserId: null,
      setSavedUserId: jest.fn(),
      currentUserIdRef: { current: null },
      isDataSaved: false,
      setIsDataSaved: jest.fn(),
      originalFormData: null,
      setOriginalFormData: jest.fn(),
      isPermissionSaved: false,
      setIsPermissionSaved: jest.fn(),
      originalPermissionData: null,
      setOriginalPermissionData: jest.fn(),
      showSaveConfirmation: false,
      setShowSaveConfirmation: jest.fn(),
      permissionResetTrigger: 0,
      setPermissionResetTrigger: jest.fn(),
      frontendSavedData: null,
      setFrontendSavedData: jest.fn(),
      isUserDetailsSavedToFrontend: false,
      setIsUserDetailsSavedToFrontend: jest.fn(),
      isPermissionsSavedToFrontend: false,
      setIsPermissionsSavedToFrontend: jest.fn(),
      isSubmitLoading: false,
      setIsSubmitLoading: jest.fn(),
      formData: {
        firstName: '',
        lastName: '',
        phoneNumber: 'invalid-phone',
        role: '',
        department: '',
        emailId: 'invalid-email',
        selfReporting: false,
        reportingManager: '',
        dottedLineManager: '',
        regions: [],
        countries: [],
        divisions: [],
        groups: [],
        departments: [],
        classes: [],
        subClasses: [],
        permissions: undefined,
      },
      setFormData: jest.fn(),
    });

    render(
      <TestWrapper>
        <UserCreateForm />
      </TestWrapper>
    );

    const saveButton = screen.getByTestId('save-button');
    fireEvent.click(saveButton);

    expect(formValidationUtils.validateRequiredFields).toHaveBeenCalled();
    expect(formValidationUtils.validateFormats).toHaveBeenCalled();
    expect(formValidationUtils.validateEmail).toHaveBeenCalledWith('invalid-email');
    expect(formValidationUtils.validatePhoneNumber).toHaveBeenCalledWith('invalid-phone');
    expect(mockSetValidationErrors).toHaveBeenCalled();
  });
});
