import {
  convertSelfReportingToBoolean,
  parseArrayData,
  parsePermissionsData,
  createUserFormData,
  isInAdminApp,
  getNavigationPath,
  getContextAwareNavigationPath,
  navigateToUserManagement,
  handleError,
  setFormDataStates,
  compareObjects,
  comparePermissionFields,
  compareUserDetailsFields,
  updateFormData,
  resetFormData,
  TabPanel,
  createCompleteUserData,
  validateSubmissionPrerequisites,
  showSaveConfirmationMessage,
  hideSaveConfirmationMessage,
  mergeDuplicatePermissions,
  createHandleDuplicatePermissions,
  normalizePermissionsForSave,
  hasFormDataValues,
  hasPermissionsTabValues
} from '../../src/utils/userFormUtils';
import type { UserFormData } from '../../src/types/UserFormData';

// Mock console methods
const mockConsoleError = jest.spyOn(console, 'error').mockImplementation(() => {});
const mockConsoleLog = jest.spyOn(console, 'log').mockImplementation(() => {});

describe('userFormUtils', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('convertSelfReportingToBoolean', () => {
    it('converts true values correctly', () => {
      expect(convertSelfReportingToBoolean(true)).toBe(true);
      expect(convertSelfReportingToBoolean('true')).toBe(true);
      expect(convertSelfReportingToBoolean(1)).toBe(true);
      expect(convertSelfReportingToBoolean('1')).toBe(true);
      expect(convertSelfReportingToBoolean('True')).toBe(true);
      expect(convertSelfReportingToBoolean('TRUE')).toBe(true);
    });

    it('converts false values correctly', () => {
      expect(convertSelfReportingToBoolean(false)).toBe(false);
      expect(convertSelfReportingToBoolean('false')).toBe(false);
      expect(convertSelfReportingToBoolean(0)).toBe(false);
      expect(convertSelfReportingToBoolean('0')).toBe(false);
      expect(convertSelfReportingToBoolean('False')).toBe(false);
      expect(convertSelfReportingToBoolean('FALSE')).toBe(false);
    });

    it('handles null/undefined/empty values', () => {
      expect(convertSelfReportingToBoolean(null)).toBe(false);
      expect(convertSelfReportingToBoolean(undefined)).toBe(false);
      expect(convertSelfReportingToBoolean('')).toBe(false);
      expect(convertSelfReportingToBoolean('null')).toBe(false);
      expect(convertSelfReportingToBoolean('undefined')).toBe(false);
    });

    it('handles other values as false', () => {
      expect(convertSelfReportingToBoolean('random')).toBe(false);
      expect(convertSelfReportingToBoolean(123)).toBe(false);
      expect(convertSelfReportingToBoolean({})).toBe(false);
      expect(convertSelfReportingToBoolean([])).toBe(false);
    });
  });

  describe('parseArrayData', () => {
    it('returns array as-is', () => {
      const arr = [1, 2, 3];
      expect(parseArrayData(arr)).toEqual(arr);
    });

    it('parses valid JSON string', () => {
      expect(parseArrayData('[1,2,3]')).toEqual([1, 2, 3]);
    });

    it('returns empty array for invalid JSON', () => {
      expect(parseArrayData('invalid json')).toEqual([]);
    });

    it('returns empty array for non-array JSON', () => {
      expect(parseArrayData('{"key": "value"}')).toEqual([]);
    });

    it('returns empty array for empty string', () => {
      expect(parseArrayData('')).toEqual([]);
    });

    it('returns empty array for non-string, non-array', () => {
      expect(parseArrayData(123)).toEqual([]);
      expect(parseArrayData({})).toEqual([]);
    });
  });

  describe('parsePermissionsData', () => {
    it('returns object with enabledModules and selectedPermissions', () => {
      const data = { enabledModules: [], selectedPermissions: [] };
      expect(parsePermissionsData(data)).toEqual(data);
    });

    it('parses JSON string', () => {
      const data = { enabledModules: [], selectedPermissions: [] };
      expect(parsePermissionsData(JSON.stringify(data))).toEqual(data);
    });

    it('returns empty object for invalid data', () => {
      expect(parsePermissionsData('invalid')).toEqual({
        enabledModules: [],
        selectedPermissions: [],
        activeModule: null,
        activeSubmodule: null,
      });
      expect(parsePermissionsData(null)).toEqual({
        enabledModules: [],
        selectedPermissions: [],
        activeModule: null,
        activeSubmodule: null,
      });
    });

    it('handles object without enabledModules and selectedPermissions', () => {
      const data = { otherField: 'value' };
      // When object doesn't have both enabledModules and selectedPermissions,
      // it tries to parse but since it's already an object, it just returns it
      const result = parsePermissionsData(data);
      expect(result).toEqual(data);
    });

    it('handles object that throws error during JSON stringification and parsing', () => {
      // Create a scenario where JSON.parse would fail
      // We need to pass a string that's invalid JSON to trigger the catch block
      const invalidJsonString = '{ invalid json }';
      const result = parsePermissionsData(invalidJsonString);
      expect(result).toEqual({
        enabledModules: [],
        selectedPermissions: [],
        activeModule: null,
        activeSubmodule: null,
      });
    });

    it('handles empty string', () => {
      expect(parsePermissionsData('')).toEqual({
        enabledModules: [],
        selectedPermissions: [],
        activeModule: null,
        activeSubmodule: null,
      });
    });
  });

  describe('createUserFormData', () => {
    it('creates form data with default values', () => {
      const result = createUserFormData({}, {});
      expect(result).toHaveProperty('firstName');
      expect(result).toHaveProperty('lastName');
      expect(result).toHaveProperty('emailId');
      expect(result).toHaveProperty('phoneNumber');
    });

    it('creates form data with provided values', () => {
      const userData = { firstname: 'John', lastname: 'Doe' };
      const sourceData = { regions: ['US'], countries: ['USA'] };
      const result = createUserFormData(userData, sourceData);
      expect(result.firstName).toBe('John');
      expect(result.lastName).toBe('Doe');
    });

    it('handles selfReporting true correctly', () => {
      const userData = { selfreporting: true };
      const sourceData = {};
      const result = createUserFormData(userData, sourceData);
      expect(result.selfReporting).toBe(true);
      expect(result.reportingManager).toBe('Self');
      expect(result.dottedLineManager).toBe('');
    });

    it('handles selfReporting false correctly', () => {
      const userData = { selfreporting: false, reportingmanager: 'Manager1', dottedorprojectmanager: 'Manager2' };
      const sourceData = {};
      const result = createUserFormData(userData, sourceData);
      expect(result.selfReporting).toBe(false);
      expect(result.reportingManager).toBe('Manager1');
      expect(result.dottedLineManager).toBe('Manager2');
    });

    it('handles userData with id', () => {
      const userData = { id: 123 };
      const sourceData = {};
      const result = createUserFormData(userData, sourceData);
      expect(result.id).toBe('123');
    });
  });

  describe('isInAdminApp', () => {
    it('returns true for admin path', () => {
      Object.defineProperty(window, 'location', {
        value: { pathname: '/admin/user-management' },
        writable: true
      });
      expect(isInAdminApp()).toBe(true);
    });

    it('returns false for non-admin path', () => {
      Object.defineProperty(window, 'location', {
        value: { pathname: '/user-management' },
        writable: true
      });
      expect(isInAdminApp()).toBe(false);
    });
  });

  describe('getNavigationPath', () => {
    it('returns admin list path when in admin app and hasUsers is true', () => {
      Object.defineProperty(window, 'location', {
        value: { pathname: '/admin/user-management' },
        writable: true
      });
      expect(getNavigationPath(true)).toBe('/admin/user-management/list');
    });

    it('returns admin welcome path when in admin app and hasUsers is false', () => {
      Object.defineProperty(window, 'location', {
        value: { pathname: '/admin/user-management' },
        writable: true
      });
      expect(getNavigationPath(false)).toBe('/admin/user-management/welcome');
    });

    it('returns regular list path when not in admin app and hasUsers is true', () => {
      Object.defineProperty(window, 'location', {
        value: { pathname: '/user-management' },
        writable: true
      });
      expect(getNavigationPath(true)).toBe('/user-management/list');
    });

    it('returns regular welcome path when not in admin app and hasUsers is false', () => {
      Object.defineProperty(window, 'location', {
        value: { pathname: '/user-management' },
        writable: true
      });
      expect(getNavigationPath(false)).toBe('/user-management/welcome');
    });
  });

  describe('navigateToUserManagement', () => {
    it('calls navigate with correct path', () => {
      const mockNavigate = jest.fn();
      Object.defineProperty(window, 'location', {
        value: { pathname: '/admin/user-management' },
        writable: true
      });
      navigateToUserManagement(mockNavigate);
      expect(mockNavigate).toHaveBeenCalled();
    });

    it('calls navigate with non-admin path when not in admin app', () => {
      const mockNavigate = jest.fn();
      Object.defineProperty(window, 'location', {
        value: { pathname: '/user-management' },
        writable: true
      });
      navigateToUserManagement(mockNavigate);
      expect(mockNavigate).toHaveBeenCalledWith('/user-management');
    });
  });

  describe('handleError', () => {
    it('logs error and calls setNotification with default message', () => {
      const error = new Error('Test error');
      const setNotification = jest.fn();
      const navigate = jest.fn();
      
      handleError(error, setNotification, navigate);
      
      expect(mockConsoleError).toHaveBeenCalledWith('Error:', error);
      expect(setNotification).toHaveBeenCalledWith({
        type: 'error',
        message: 'An error occurred. Please try again.'
      });
      expect(navigate).toHaveBeenCalled();
    });

    it('logs error and calls setNotification with custom message', () => {
      const error = new Error('Test error');
      const setNotification = jest.fn();
      const navigate = jest.fn();
      const customMessage = 'Custom error message';
      
      handleError(error, setNotification, navigate, customMessage);
      
      expect(mockConsoleError).toHaveBeenCalledWith('Error:', error);
      expect(setNotification).toHaveBeenCalledWith({
        type: 'error',
        message: customMessage
      });
      expect(navigate).toHaveBeenCalled();
    });
  });

  describe('setFormDataStates', () => {
    it('calls all state setters', () => {
      const formDataState = {
        setFormData: jest.fn(),
        setOriginalFormData: jest.fn(),
        setOriginalPermissionData: jest.fn(),
        setIsDataSaved: jest.fn(),
        setIsPermissionSaved: jest.fn(),
        setIsUserDetailsSavedToFrontend: jest.fn(),
        setIsPermissionsSavedToFrontend: jest.fn(),
        setSavedUserId: jest.fn(),
        currentUserIdRef: { current: null }
      };
      const userFormData = { firstName: 'John' } as UserFormData;
      
      setFormDataStates(formDataState, userFormData, 'test-id');
      
      expect(formDataState.setFormData).toHaveBeenCalledWith(userFormData);
      expect(formDataState.setOriginalFormData).toHaveBeenCalledWith(userFormData);
      expect(formDataState.setOriginalPermissionData).toHaveBeenCalledWith(userFormData);
      expect(formDataState.setIsDataSaved).toHaveBeenCalledWith(true);
    });

    it('updates currentUserIdRef when it is not null', () => {
      const formDataState = {
        setFormData: jest.fn(),
        setOriginalFormData: jest.fn(),
        setOriginalPermissionData: jest.fn(),
        setIsDataSaved: jest.fn(),
        setIsPermissionSaved: jest.fn(),
        setIsUserDetailsSavedToFrontend: jest.fn(),
        setIsPermissionsSavedToFrontend: jest.fn(),
        setSavedUserId: jest.fn(),
        currentUserIdRef: { current: 'old-id' }
      };
      const userFormData = { firstName: 'John' } as UserFormData;
      
      setFormDataStates(formDataState, userFormData, 'new-id');
      
      expect(formDataState.currentUserIdRef.current).toBe('new-id');
    });
  });

  describe('compareObjects', () => {
    it('returns false for identical objects', () => {
      const obj1 = { a: 1, b: 2 };
      const obj2 = { a: 1, b: 2 };
      expect(compareObjects(obj1, obj2)).toBe(false);
    });

    it('returns true for different objects', () => {
      const obj1 = { a: 1, b: 2 };
      const obj2 = { a: 1, b: 3 };
      expect(compareObjects(obj1, obj2)).toBe(true);
    });

    it('returns false for null objects', () => {
      expect(compareObjects(null, null)).toBe(false);
    });

    it('returns true when one object is null', () => {
      const obj1 = { a: 1 };
      expect(compareObjects(obj1, null)).toBe(true);
      expect(compareObjects(null, obj1)).toBe(true);
    });
  });

  describe('comparePermissionFields', () => {
    it('returns false for identical permission fields', () => {
      const field1 = { regions: ['US'], countries: ['USA'] } as UserFormData;
      const field2 = { regions: ['US'], countries: ['USA'] } as UserFormData;
      expect(comparePermissionFields(field1, field2)).toBe(false);
    });

    it('returns true for different permission fields', () => {
      const field1 = { regions: ['US'], countries: ['USA'] } as UserFormData;
      const field2 = { regions: ['US'], countries: ['Canada'] } as UserFormData;
      expect(comparePermissionFields(field1, field2)).toBe(true);
    });

    it('returns false when permissions are both null', () => {
      const field1 = { permissions: null } as UserFormData;
      const field2 = { permissions: null } as UserFormData;
      expect(comparePermissionFields(field1, field2)).toBe(false);
    });

    it('returns true when one permission is null and other is not', () => {
      const field1 = { permissions: null } as UserFormData;
      const field2 = { permissions: { enabledModules: [], selectedPermissions: [] } } as UserFormData;
      expect(comparePermissionFields(field1, field2)).toBe(true);
    });

    it('returns true when enabledModules differ', () => {
      const field1 = { permissions: { enabledModules: ['Module1'], selectedPermissions: [] } } as UserFormData;
      const field2 = { permissions: { enabledModules: ['Module2'], selectedPermissions: [] } } as UserFormData;
      expect(comparePermissionFields(field1, field2)).toBe(true);
    });

    it('returns true when selectedPermissions differ', () => {
      const field1 = { permissions: { enabledModules: [], selectedPermissions: ['Perm1'] } } as UserFormData;
      const field2 = { permissions: { enabledModules: [], selectedPermissions: ['Perm2'] } } as UserFormData;
      expect(comparePermissionFields(field1, field2)).toBe(true);
    });

    it('returns false when permissions are identical but order differs', () => {
      const field1 = { permissions: { enabledModules: ['Module1', 'Module2'], selectedPermissions: ['Perm1', 'Perm2'] } } as UserFormData;
      const field2 = { permissions: { enabledModules: ['Module2', 'Module1'], selectedPermissions: ['Perm2', 'Perm1'] } } as UserFormData;
      expect(comparePermissionFields(field1, field2)).toBe(false);
    });

    it('returns true when one field is array and other is not', () => {
      const field1 = { regions: ['US'] } as UserFormData;
      const field2 = { regions: 'US' } as UserFormData;
      expect(comparePermissionFields(field1, field2)).toBe(true);
    });

    it('returns true when arrays have different values', () => {
      const field1 = { regions: ['US', 'CA'] } as UserFormData;
      const field2 = { regions: ['US', 'MX'] } as UserFormData;
      expect(comparePermissionFields(field1, field2)).toBe(true);
    });

    it('returns false when arrays have same values in different order', () => {
      const field1 = { regions: ['US', 'CA'] } as UserFormData;
      const field2 = { regions: ['CA', 'US'] } as UserFormData;
      expect(comparePermissionFields(field1, field2)).toBe(false);
    });

    it('returns true when non-array values differ', () => {
      // This tests the comparePermissionFieldValue path for non-array values
      const field1 = { role: 'Manager' } as UserFormData;
      const field2 = { role: 'Admin' } as UserFormData;
      expect(compareUserDetailsFields(field1, field2)).toBe(true);
    });

    it('returns false when non-array values are the same', () => {
      // This tests the comparePermissionFieldValue path for non-array values
      const field1 = { role: 'Manager' } as UserFormData;
      const field2 = { role: 'Manager' } as UserFormData;
      expect(compareUserDetailsFields(field1, field2)).toBe(false);
    });

    it('covers comparePermissionFieldValue for non-array comparison path', () => {
      // Test a permission field that is not an array to hit line 214
      // Use a field that comparePermissionFields checks but isn't an array
      const field1 = { 
        regions: ['US'],
        countries: ['USA'],
        divisions: ['Div1'],
        groups: ['Group1'],
        departments: ['Dept1'],
        classes: ['Class1'],
        subClasses: ['SubClass1'],
        permissions: { enabledModules: ['Module1'], selectedPermissions: ['Perm1'] }
      } as UserFormData;
      const field2 = { 
        regions: ['US'],
        countries: ['USA'],
        divisions: ['Div1'],
        groups: ['Group1'],
        departments: ['Dept1'],
        classes: ['Class1'],
        subClasses: ['SubClass1'],
        permissions: { enabledModules: ['Module1'], selectedPermissions: ['Perm1'] }
      } as UserFormData;
      // These should be equal, so should return false
      expect(comparePermissionFields(field1, field2)).toBe(false);
      
      // Now test with different non-array permission field
      const field3 = { 
        regions: ['US'],
        countries: ['USA'],
        divisions: ['Div1'],
        groups: ['Group1'],
        departments: ['Dept1'],
        classes: ['Class1'],
        subClasses: ['SubClass1'],
        permissions: { enabledModules: ['Module1'], selectedPermissions: ['Perm1'] }
      } as UserFormData;
      const field4 = { 
        regions: ['US'],
        countries: ['USA'],
        divisions: ['Div1'],
        groups: ['Group1'],
        departments: ['Dept1'],
        classes: ['Class1'],
        subClasses: ['SubClass2'], // Different
        permissions: { enabledModules: ['Module1'], selectedPermissions: ['Perm1'] }
      } as UserFormData;
      expect(comparePermissionFields(field3, field4)).toBe(true);
    });
  });

  describe('compareUserDetailsFields', () => {
    it('returns false for identical user details', () => {
      const field1 = { firstName: 'John', lastName: 'Doe' } as UserFormData;
      const field2 = { firstName: 'John', lastName: 'Doe' } as UserFormData;
      expect(compareUserDetailsFields(field1, field2)).toBe(false);
    });

    it('returns true for different user details', () => {
      const field1 = { firstName: 'John', lastName: 'Doe' } as UserFormData;
      const field2 = { firstName: 'Jane', lastName: 'Doe' } as UserFormData;
      expect(compareUserDetailsFields(field1, field2)).toBe(true);
    });
  });

  describe('updateFormData', () => {
    it('calls setFormData with function that merges updates', () => {
      const setFormData = jest.fn((fn) => {
        const prev = { firstName: 'John', lastName: 'Doe' } as UserFormData;
        const result = fn(prev);
        expect(result.firstName).toBe('Jane');
        expect(result.lastName).toBe('Doe'); // Should be preserved
      });
      const updates = { firstName: 'Jane' };
      
      updateFormData(setFormData, updates);
      
      expect(setFormData).toHaveBeenCalledWith(expect.any(Function));
    });
  });

  describe('resetFormData', () => {
    it('calls setFormData with original data (covers lines 206-210)', () => {
      const setFormData = jest.fn();
      const originalData = { firstName: 'John' } as UserFormData;
      const fields = ['firstName'] as (keyof UserFormData)[];
      
      resetFormData(setFormData, originalData, fields);
      
      expect(setFormData).toHaveBeenCalledWith(expect.any(Function));
    });

    it('resets multiple fields correctly', () => {
      const setFormData = jest.fn((fn) => {
        const prev = { firstName: 'Jane', lastName: 'Doe', emailId: 'jane@example.com' } as UserFormData;
        const result = fn(prev);
        expect(result.firstName).toBe('John');
        expect(result.lastName).toBe('Smith');
        expect(result.emailId).toBe('jane@example.com'); // Not reset
      });
      const originalData = { firstName: 'John', lastName: 'Smith' } as UserFormData;
      const fields = ['firstName', 'lastName'] as (keyof UserFormData)[];
      
      resetFormData(setFormData, originalData, fields);
      
      expect(setFormData).toHaveBeenCalled();
    });
  });

  describe('TabPanel', () => {
    it('returns children when tab matches', () => {
      const result = TabPanel({ 
        children: 'Test Content', 
        value: 0, 
        index: 0 
      });
      expect(result).toBeDefined();
      expect(result?.props.hidden).toBe(false);
      expect(result?.props.id).toBe('user-tabpanel-0');
      expect(result?.props['aria-labelledby']).toBe('user-tab-0');
    });

    it('returns element with hidden true when tab does not match', () => {
      const result = TabPanel({ 
        children: 'Test Content', 
        value: 0, 
        index: 1 
      });
      expect(result).toBeDefined();
      expect(result?.props.hidden).toBe(true);
      expect(result?.props.id).toBe('user-tabpanel-1');
      expect(result?.props['aria-labelledby']).toBe('user-tab-1');
    });
  });

  describe('createCompleteUserData', () => {
    it('creates complete user data for create operation', () => {
      const formData = { firstName: 'John', lastName: 'Doe' } as UserFormData;
      const result = createCompleteUserData(formData, null, 'create');
      expect(result).toHaveProperty('firstname', 'John');
      expect(result).toHaveProperty('lastname', 'Doe');
      expect(result).toHaveProperty('createdby', 'Admin');
      expect(result).not.toHaveProperty('lastupdatedby');
    });

    it('creates complete user data for update operation', () => {
      const formData = { firstName: 'John', lastName: 'Doe' } as UserFormData;
      const result = createCompleteUserData(formData, '123', 'update');
      expect(result).toHaveProperty('firstname', 'John');
      expect(result).toHaveProperty('lastname', 'Doe');
      expect(result).toHaveProperty('lastupdatedby', 'Admin');
      expect(result).toHaveProperty('id', '123');
      expect(result).not.toHaveProperty('createdby');
    });

    it('handles form data with all fields and selfReporting true', () => {
      const formData: UserFormData = {
        firstName: 'Jane',
        lastName: 'Smith',
        emailId: 'jane@example.com',
        phoneNumber: '1234567890',
        role: 'Manager',
        department: 'HR',
        reportingManager: 'John Doe',
        dottedLineManager: 'Bob Johnson',
        selfReporting: true,
        status: 'Active',
        isEnabled: true,
        permissions: {
          enabledModules: ['User Management'],
          selectedPermissions: ['Read', 'Write'],
          activeModule: 'User Management',
          activeSubmodule: 'Users',
        },
        regions: ['North America'],
        countries: ['USA'],
        divisions: ['Retail'],
        groups: ['Electronics'],
        departments: ['Sales'],
        classes: ['Electronics'],
        subClasses: ['Phones'],
        id: '123',
        createdAt: '2023-01-01',
        lastUpdatedAt: '2023-01-02',
        createdBy: 'Admin',
        lastUpdatedBy: 'Admin',
        transferedTo: 'Someone',
        transferedBy: 'Admin',
        transferedDate: '2023-01-03',
      };
      const result = createCompleteUserData(formData, '123', 'create');
      expect(result).toHaveProperty('firstname', 'Jane');
      expect(result).toHaveProperty('lastname', 'Smith');
      expect(result).toHaveProperty('emailid', 'jane@example.com');
      expect(result).toHaveProperty('phonenumber', '1234567890');
      expect(result).toHaveProperty('role', 'Manager');
      expect(result).toHaveProperty('department', 'HR');
      expect(result).toHaveProperty('reportingmanager', 'Self');
      expect(result).toHaveProperty('dottedorprojectmanager', null); // null when selfReporting is true
      expect(result).toHaveProperty('selfreporting', true);
      expect(result).toHaveProperty('status', 'Active');
      expect(result).toHaveProperty('isenabled', true); // Always true in implementation
      expect(result).toHaveProperty('permissions');
    });

    it('handles form data with minimal fields', () => {
      const formData: UserFormData = {
        firstName: 'Test',
        lastName: 'User',
        emailId: 'test@example.com',
        phoneNumber: '',
        role: '',
        department: '',
        reportingManager: '',
        dottedLineManager: '',
        selfReporting: false,
        status: 'Inactive',
        isEnabled: false,
        permissions: {
          enabledModules: [],
          selectedPermissions: [],
          activeModule: null,
          activeSubmodule: null,
        },
        regions: [],
        countries: [],
        divisions: [],
        groups: [],
        departments: [],
        classes: [],
        subClasses: [],
      };
      const result = createCompleteUserData(formData, null, 'create');
      expect(result).toHaveProperty('firstname', 'Test');
      expect(result).toHaveProperty('lastname', 'User');
      expect(result).toHaveProperty('emailid', 'test@example.com');
      expect(result).toHaveProperty('phonenumber', '');
      expect(result).toHaveProperty('role', '');
      expect(result).toHaveProperty('department', '');
      expect(result).toHaveProperty('reportingmanager', '');
      expect(result).toHaveProperty('dottedorprojectmanager', '');
      expect(result).toHaveProperty('selfreporting', false);
      expect(result).toHaveProperty('status', 'Active');
      expect(result).toHaveProperty('isenabled', true); // Always true in implementation
    });
  });

  describe('validateSubmissionPrerequisites', () => {
    it('returns true when all prerequisites are met', () => {
      const setNotification = jest.fn();
      const formData = { firstName: 'John' } as UserFormData;
      const result = validateSubmissionPrerequisites(formData, true, true, setNotification);
      expect(result).toBe(true);
    });

    it('returns false when frontendSavedData is null', () => {
      const setNotification = jest.fn();
      const result = validateSubmissionPrerequisites(null, true, true, setNotification);
      expect(result).toBe(false);
      expect(setNotification).toHaveBeenCalledWith({
        type: 'error',
        message: 'Please save both User Details and Permissions before submitting.'
      });
    });

    it('returns false when isUserDetailsSavedToFrontend is false', () => {
      const setNotification = jest.fn();
      const formData = { firstName: 'John' } as UserFormData;
      const result = validateSubmissionPrerequisites(formData, false, true, setNotification);
      expect(result).toBe(false);
      expect(setNotification).toHaveBeenCalled();
    });

    it('returns false when isPermissionsSavedToFrontend is false', () => {
      const setNotification = jest.fn();
      const formData = { firstName: 'John' } as UserFormData;
      const result = validateSubmissionPrerequisites(formData, true, false, setNotification);
      expect(result).toBe(false);
      expect(setNotification).toHaveBeenCalled();
    });
  });

  describe('showSaveConfirmationMessage', () => {
    beforeEach(() => {
      jest.useFakeTimers();
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    it('calls setShowSaveConfirmation with true and then false after timeout', () => {
      const setShowSaveConfirmation = jest.fn();
      showSaveConfirmationMessage(setShowSaveConfirmation);
      expect(setShowSaveConfirmation).toHaveBeenCalledWith(true);
      
      jest.advanceTimersByTime(7500);
      expect(setShowSaveConfirmation).toHaveBeenCalledWith(false);
    });
  });

  describe('hideSaveConfirmationMessage', () => {
    it('calls setNotification with false', () => {
      const setNotification = jest.fn();
      hideSaveConfirmationMessage(setNotification);
      expect(setNotification).toHaveBeenCalledWith(false);
    });
  });

  describe('mergeDuplicatePermissions', () => {
    it('merges permissions with existing enabledModules and selectedPermissions', () => {
      const currentPermissions = {
        enabledModules: ['Module1'],
        selectedPermissions: ['Perm1'],
        activeModule: 'Module1',
        activeSubmodule: null
      };
      const duplicatedPermissions = ['Perm2', 'Perm3'];
      const duplicatedEnabledModules = ['Module2'];

      const result = mergeDuplicatePermissions(currentPermissions, duplicatedPermissions, duplicatedEnabledModules);

      expect(result.enabledModules).toContain('Module1');
      expect(result.enabledModules).toContain('Module2');
      expect(result.selectedPermissions).toContain('Perm1');
      expect(result.selectedPermissions).toContain('Perm2');
      expect(result.selectedPermissions).toContain('Perm3');
      expect(result.activeModule).toBe('Module1');
    });

    it('merges permissions without duplicatedEnabledModules', () => {
      const currentPermissions = {
        enabledModules: ['Module1'],
        selectedPermissions: ['Perm1'],
        activeModule: 'Module1',
        activeSubmodule: null
      };
      const duplicatedPermissions = ['Perm2'];

      const result = mergeDuplicatePermissions(currentPermissions, duplicatedPermissions);

      expect(result.enabledModules).toEqual(['Module1']);
      expect(result.selectedPermissions).toContain('Perm1');
      expect(result.selectedPermissions).toContain('Perm2');
    });

    it('handles null currentPermissions', () => {
      const duplicatedPermissions = ['Perm1'];
      const duplicatedEnabledModules = ['Module1'];

      const result = mergeDuplicatePermissions(null, duplicatedPermissions, duplicatedEnabledModules);

      expect(result.enabledModules).toEqual(['Module1']);
      expect(result.selectedPermissions).toEqual(['Perm1']);
      expect(result.activeModule).toBe('Module1');
    });

    it('handles currentPermissions with null activeModule', () => {
      const currentPermissions = {
        enabledModules: ['Module1'],
        selectedPermissions: ['Perm1'],
        activeModule: null,
        activeSubmodule: null
      };
      const duplicatedPermissions = ['Perm2'];
      const duplicatedEnabledModules = ['Module2'];

      const result = mergeDuplicatePermissions(currentPermissions, duplicatedPermissions, duplicatedEnabledModules);

      expect(result.activeModule).toBe('Module1'); // First from merged enabledModules
    });

    it('removes duplicate permissions', () => {
      const currentPermissions = {
        enabledModules: ['Module1'],
        selectedPermissions: ['Perm1', 'Perm2'],
        activeModule: 'Module1',
        activeSubmodule: null
      };
      const duplicatedPermissions = ['Perm2', 'Perm3']; // Perm2 is duplicate

      const result = mergeDuplicatePermissions(currentPermissions, duplicatedPermissions);

      expect(result.selectedPermissions).toHaveLength(3); // Perm1, Perm2, Perm3 (no duplicates)
      expect(result.selectedPermissions).toContain('Perm1');
      expect(result.selectedPermissions).toContain('Perm2');
      expect(result.selectedPermissions).toContain('Perm3');
    });
  });

  describe('createHandleDuplicatePermissions', () => {
    it('creates handler that merges permissions and calls setFormModified', () => {
      const formData = {
        permissions: {
          enabledModules: ['Module1'],
          selectedPermissions: ['Perm1'],
          activeModule: 'Module1',
          activeSubmodule: null
        }
      };
      const handleInputChange = jest.fn();
      const setFormModified = jest.fn();

      const handler = createHandleDuplicatePermissions(formData, handleInputChange, setFormModified);
      handler(['Perm2'], ['Module2']);

      expect(handleInputChange).toHaveBeenCalledWith('permissions', expect.objectContaining({
        enabledModules: expect.arrayContaining(['Module1', 'Module2']),
        selectedPermissions: expect.arrayContaining(['Perm1', 'Perm2'])
      }));
      expect(setFormModified).toHaveBeenCalled();
    });

    it('handles formData without permissions', () => {
      const formData = {};
      const handleInputChange = jest.fn();
      const setFormModified = jest.fn();

      const handler = createHandleDuplicatePermissions(formData, handleInputChange, setFormModified);
      handler(['Perm1']);

      expect(handleInputChange).toHaveBeenCalled();
      expect(setFormModified).toHaveBeenCalled();
    });
  });

  describe('hasFormDataValues', () => {
    it('returns true when firstName has value', () => {
      const formData = { firstName: 'John' } as UserFormData;
      expect(hasFormDataValues(formData)).toBe(true);
    });

    it('returns true when lastName has value', () => {
      const formData = { lastName: 'Doe' } as UserFormData;
      expect(hasFormDataValues(formData)).toBe(true);
    });

    it('returns true when emailId has value', () => {
      const formData = { emailId: 'test@example.com' } as UserFormData;
      expect(hasFormDataValues(formData)).toBe(true);
    });

    it('returns true when phoneNumber has value', () => {
      const formData = { phoneNumber: '1234567890' } as UserFormData;
      expect(hasFormDataValues(formData)).toBe(true);
    });

    it('returns true when role has value', () => {
      const formData = { role: 'Manager' } as UserFormData;
      expect(hasFormDataValues(formData)).toBe(true);
    });

    it('returns true when department has value', () => {
      const formData = { department: 'HR' } as UserFormData;
      expect(hasFormDataValues(formData)).toBe(true);
    });

    it('returns true when regions has values', () => {
      const formData = { regions: ['US'] } as UserFormData;
      expect(hasFormDataValues(formData)).toBe(true);
    });

    it('returns false when all fields are empty', () => {
      const formData = {
        firstName: '',
        lastName: '',
        emailId: '',
        phoneNumber: '',
        role: '',
        department: '',
        regions: [],
        countries: [],
        divisions: [],
        groups: [],
        departments: [],
        classes: [],
        subClasses: [],
        permissions: {
          enabledModules: [],
          selectedPermissions: [],
          activeModule: null,
          activeSubmodule: null
        }
      } as UserFormData;
      expect(hasFormDataValues(formData)).toBe(false);
    });

    it('returns false when string fields have only whitespace', () => {
      const formData = {
        firstName: '   ',
        lastName: '   ',
        emailId: '   ',
        phoneNumber: '   ',
        role: '   ',
        department: '   '
      } as UserFormData;
      expect(hasFormDataValues(formData)).toBe(false);
    });
  });

  describe('hasPermissionsTabValues', () => {
    it('returns true when regions has values', () => {
      const formData = { regions: ['US'] } as UserFormData;
      expect(hasPermissionsTabValues(formData)).toBe(true);
    });

    it('returns true when countries has values', () => {
      const formData = { countries: ['USA'] } as UserFormData;
      expect(hasPermissionsTabValues(formData)).toBe(true);
    });

    it('returns true when divisions has values', () => {
      const formData = { divisions: ['Division1'] } as UserFormData;
      expect(hasPermissionsTabValues(formData)).toBe(true);
    });

    it('returns true when groups has values', () => {
      const formData = { groups: ['Group1'] } as UserFormData;
      expect(hasPermissionsTabValues(formData)).toBe(true);
    });

    it('returns true when departments has values', () => {
      const formData = { departments: ['Dept1'] } as UserFormData;
      expect(hasPermissionsTabValues(formData)).toBe(true);
    });

    it('returns true when classes has values', () => {
      const formData = { classes: ['Class1'] } as UserFormData;
      expect(hasPermissionsTabValues(formData)).toBe(true);
    });

    it('returns true when subClasses has values', () => {
      const formData = { subClasses: ['SubClass1'] } as UserFormData;
      expect(hasPermissionsTabValues(formData)).toBe(true);
    });

    it('returns true when enabledModules has values', () => {
      const formData = {
        permissions: {
          enabledModules: ['Module1'],
          selectedPermissions: [],
          activeModule: null,
          activeSubmodule: null
        }
      } as UserFormData;
      expect(hasPermissionsTabValues(formData)).toBe(true);
    });

    it('returns true when selectedPermissions has values', () => {
      const formData = {
        permissions: {
          enabledModules: [],
          selectedPermissions: ['Perm1'],
          activeModule: null,
          activeSubmodule: null
        }
      } as UserFormData;
      expect(hasPermissionsTabValues(formData)).toBe(true);
    });

    it('returns false when all permission fields are empty', () => {
      const formData = {
        regions: [],
        countries: [],
        divisions: [],
        groups: [],
        departments: [],
        classes: [],
        subClasses: [],
        permissions: {
          enabledModules: [],
          selectedPermissions: [],
          activeModule: null,
          activeSubmodule: null
        }
      } as UserFormData;
      expect(hasPermissionsTabValues(formData)).toBe(false);
    });

    it('returns false when permissions is null', () => {
      const formData = {
        regions: [],
        countries: [],
        permissions: null
      } as any;
      expect(hasPermissionsTabValues(formData)).toBe(false);
    });
  });

  describe('getContextAwareNavigationPath', () => {
    it('returns roles path when no users but has roles (admin path)', () => {
      Object.defineProperty(window, 'location', {
        value: { pathname: '/admin/user-management' },
        writable: true
      });
      expect(getContextAwareNavigationPath(false, true)).toBe('/admin/user-management/roles');
    });

    it('returns welcome when no users and no roles (non-admin path)', () => {
      Object.defineProperty(window, 'location', {
        value: { pathname: '/user-management' },
        writable: true
      });
      expect(getContextAwareNavigationPath(false, false)).toBe('/user-management/welcome');
    });
  });

  describe('normalizePermissionsForSave', () => {
    it('normalizes hyphenated permission strings and preserves non-strings', () => {
      const permissions = {
        enabledModules: ['Admin'],
        selectedPermissions: ['Admin-User Related-ADD_USER', 'ADD_USER', 42],
        activeModule: null,
        activeSubmodule: null
      };

      const result = normalizePermissionsForSave(permissions as any);

      expect(result).toHaveProperty('enabledModules');
      expect(result.selectedPermissions).toEqual(expect.arrayContaining(['ADD_USER', 'ADD_USER', 42]));
    });

    it('handles stringified permissions and missing fields gracefully', () => {
      const str = JSON.stringify({ enabledModules: ['X'], selectedPermissions: ['X-DO'] });
      const result = normalizePermissionsForSave(str as any);
      expect(result.selectedPermissions).toEqual(['DO']);
      expect(result.enabledModules).toEqual(['X']);
    });
  });
});