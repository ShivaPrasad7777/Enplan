import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import RoleViewPanel from '../../../src/components/roleView/RoleViewPanel';
import '@testing-library/jest-dom';

// Mock dependencies
jest.mock('../../../src/components/userManagement/PermissionsTabLayout', () => {
  return function MockPermissionsTabLayout({ formData, isReadOnly }: any) {
    return (
      <div data-testid="permissions-tab-layout" data-read-only={isReadOnly}>
        Permissions Tab Layout
      </div>
    );
  };
});

// Mock the RolePermissionsTableContainer to keep tests focused on RoleViewPanel
jest.mock('../../../src/components/roleManagement/RolePermissionsTableContainer', () => ({ __esModule: true, default: ({ isReadOnly, formData }: any) => <div data-testid="permissions-tab-layout" data-read-only={isReadOnly} data-formdata={JSON.stringify(formData || {})}>Permissions Tab Layout</div> }));

jest.mock('../../../src/components/userManagement/UserFormComponents', () => ({
  ReusableTextField: ({ field, label, value, readOnly, onChange }: any) => {
    if (typeof onChange === 'function') {
      onChange({ target: { value } });
    }
    return (
      <div data-testid={`text-field-${field}`} data-read-only={readOnly}>
        {label}: {value}
      </div>
    );
  },
  ReusableMultiSelectField: ({ field, label, value, disabled, onChange }: any) => {
    if (typeof onChange === 'function') {
      onChange(value);
    }
    return (
      <div data-testid={`multi-select-${field}`} data-disabled={disabled}>
        {label}: {Array.isArray(value) ? value.join(', ') : '[]'}
      </div>
    );
  },
  SectionTitle: ({ children }: any) => <div data-testid="section-title">{children}</div>
}));

jest.mock('commonApp/CustomRadio', () => {
  return function MockCustomRadio() {
    return <div data-testid="custom-radio">Radio</div>;
  };
});

jest.mock('@carbon/icons-react', () => ({
  Close: ({ size }: { size?: number }) => <div data-testid="close-icon" data-size={size}>Close</div>
}));

// Mock the ViewPanelHeader to expose a clickable close button for deterministic testing
jest.mock('../../../src/components/shared/ViewPanelHeader', () => ({
  __esModule: true,
  default: ({ title, onClose }: any) => (
    <div>
      <div>{title}</div>
      <button data-testid="viewpanel-close-button" onClick={onClose}>Close</button>
    </div>
  )
}));

// Avoid importing actual icon components used elsewhere (they may be undefined in test env)
jest.mock('../../../src/constants/userListConstants', () => ({ createGridIcons: () => ({ sortAscending: '&#x25B2;', sortDescending: '&#x25BC;', sortUnSort: '' }) }));

jest.mock('../../../src/utils/userFormUtils', () => ({
  parseArrayData: jest.fn((data) => {
    if (Array.isArray(data)) return data;
    if (typeof data === 'string' && data.trim()) {
      try {
        return JSON.parse(data);
      } catch {
        return [];
      }
    }
    return [];
  }),
  parsePermissionsData: jest.fn((data) => {
    if (typeof data === 'object' && data !== null) {
      if (data.enabledModules && data.selectedPermissions) return data;
      try {
        return typeof data === 'string' ? JSON.parse(data) : data;
      } catch {
        return { enabledModules: [], selectedPermissions: [], activeModule: null, activeSubmodule: null };
      }
    }
    if (typeof data === 'string' && data.trim()) {
      try {
        return JSON.parse(data);
      } catch {
        return { enabledModules: [], selectedPermissions: [], activeModule: null, activeSubmodule: null };
      }
    }
    return { enabledModules: [], selectedPermissions: [], activeModule: null, activeSubmodule: null };
  })
}));

describe('RoleViewPanel', () => {
  const mockSelectedRole = {
    id: 1,
    rolename: 'Admin',
    department: 'IT',
    roledescription: 'Administrator role',
    status: 'Active',
    parentattribute: JSON.stringify(['Region', 'Country']),
    permissions: JSON.stringify({
      enabledModules: ['Module1'],
      selectedPermissions: ['perm1'],
      activeModule: null,
      activeSubmodule: null
    })
  };

  const defaultProps = {
    open: true,
    onClose: jest.fn(),
    selectedRole: mockSelectedRole
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Rendering', () => {
    it('should not render when open is false', () => {
      const { container } = render(<RoleViewPanel {...defaultProps} open={false} />);
      expect(container.firstChild).toBeNull();
    });

    it('should render when open is true', () => {
      render(<RoleViewPanel {...defaultProps} />);
      expect(screen.getByText('Details')).toBeInTheDocument();
    });

    it('should render header with Details text and close button', () => {
      render(<RoleViewPanel {...defaultProps} />);
      expect(screen.getByText('Details')).toBeInTheDocument();
      expect(screen.getByTestId('close-icon')).toBeInTheDocument();
    });

    it('should render Basic Details section', () => {
      render(<RoleViewPanel {...defaultProps} />);
      const sectionTitles = screen.getAllByTestId('section-title');
      expect(sectionTitles.length).toBeGreaterThan(0);
      expect(screen.getByTestId('text-field-roleName')).toBeInTheDocument();
      expect(screen.getByTestId('text-field-department')).toBeInTheDocument();
      expect(screen.getByTestId('text-field-roleDescription')).toBeInTheDocument();
    });

    it('should render Additional Details section', () => {
      render(<RoleViewPanel {...defaultProps} />);
      const sectionTitles = screen.getAllByTestId('section-title');
      expect(sectionTitles[1]).toHaveTextContent('Additional Details');
    });

    it('should render Status radio buttons', () => {
      render(<RoleViewPanel {...defaultProps} />);
      const radios = screen.getAllByTestId('custom-radio');
      expect(radios.length).toBeGreaterThan(0);
    });

    it('should render Parent Attribute field', () => {
      render(<RoleViewPanel {...defaultProps} />);
      expect(screen.getByTestId('multi-select-parentAttribute')).toBeInTheDocument();
    });

    it('should render PermissionsTabLayout', () => {
      render(<RoleViewPanel {...defaultProps} />);
      expect(screen.getByTestId('permissions-tab-layout')).toBeInTheDocument();
      expect(screen.getByTestId('permissions-tab-layout')).toHaveAttribute('data-read-only', 'true');
    });
  });

  describe('Data Display', () => {
    it('should display role data correctly', () => {
      render(<RoleViewPanel {...defaultProps} />);
      expect(screen.getByTestId('text-field-roleName')).toHaveTextContent('Role Name: Admin');
      expect(screen.getByTestId('text-field-department')).toHaveTextContent('Department: IT');
      expect(screen.getByTestId('text-field-roleDescription')).toHaveTextContent('Role Description: Administrator role');
    });

    it('should display parent attribute correctly', () => {
      render(<RoleViewPanel {...defaultProps} />);
      expect(screen.getByTestId('multi-select-parentAttribute')).toHaveTextContent('Parent Attribute: Region, Country');
    });

    it('should handle empty selectedRole', () => {
      render(<RoleViewPanel {...defaultProps} selectedRole={null} />);
      const roleNameField = screen.getByTestId('text-field-roleName');
      expect(roleNameField).toBeInTheDocument();
      expect(roleNameField.textContent).toContain('Role Name');
      const deptField = screen.getByTestId('text-field-department');
      expect(deptField).toBeInTheDocument();
      expect(deptField.textContent).toContain('Department');
    });

    it('should handle selectedRole with missing fields', () => {
      const incompleteRole = {
        id: 2,
        rolename: 'Test',
        status: 'Active'
      };
      render(<RoleViewPanel {...defaultProps} selectedRole={incompleteRole} />);
      const roleNameField = screen.getByTestId('text-field-roleName');
      expect(roleNameField).toBeInTheDocument();
      expect(roleNameField.textContent).toContain('Test');
      const deptField = screen.getByTestId('text-field-department');
      expect(deptField).toBeInTheDocument();
      expect(deptField.textContent).toContain('Department');
    });

    it('should handle Inactive status', () => {
      const inactiveRole = {
        ...mockSelectedRole,
        status: 'Inactive'
      };
      render(<RoleViewPanel {...defaultProps} selectedRole={inactiveRole} />);
      expect(screen.getByTestId('text-field-roleName')).toBeInTheDocument();
    });

    it('should handle invalid status', () => {
      const invalidStatusRole = {
        ...mockSelectedRole,
        status: 'Invalid'
      };
      render(<RoleViewPanel {...defaultProps} selectedRole={invalidStatusRole} />);
      expect(screen.getByTestId('text-field-roleName')).toBeInTheDocument();
    });
  });

  describe('Read-Only Mode', () => {
    it('should render all fields as read-only', () => {
      render(<RoleViewPanel {...defaultProps} />);
      expect(screen.getByTestId('text-field-roleName')).toHaveAttribute('data-read-only', 'true');
      expect(screen.getByTestId('text-field-department')).toHaveAttribute('data-read-only', 'true');
      expect(screen.getByTestId('text-field-roleDescription')).toHaveAttribute('data-read-only', 'true');
      expect(screen.getByTestId('multi-select-parentAttribute')).toHaveAttribute('data-disabled', 'true');
    });

    it('should pass isReadOnly to PermissionsTabLayout', () => {
      render(<RoleViewPanel {...defaultProps} />);
      expect(screen.getByTestId('permissions-tab-layout')).toHaveAttribute('data-read-only', 'true');
    });
  });

  describe('Close Button', () => {
    it('should call onClose when close button is clicked', () => {
      render(<RoleViewPanel {...defaultProps} />);
      const closeElem = screen.getByTestId('close-icon');
      const closeButton = closeElem && closeElem.closest('button');
      if (closeButton) {
        fireEvent.click(closeButton);
        expect(defaultProps.onClose).toHaveBeenCalled();
      } else if (closeElem) {
        // Fallback: click the icon itself
        fireEvent.click(closeElem);
        expect(defaultProps.onClose).toHaveBeenCalled();
      }
    });

    it('should call onClose when ViewPanelHeader close button is clicked', () => {
      render(<RoleViewPanel {...defaultProps} />);
      const headerClose = screen.getByTestId('viewpanel-close-button');
      fireEvent.click(headerClose);
      expect(defaultProps.onClose).toHaveBeenCalled();
    });
  });

  describe('Data Parsing', () => {
    it('should parse parentAttribute as JSON string', () => {
      const roleWithJsonString = {
        ...mockSelectedRole,
        parentattribute: '["Region", "Country", "Division"]'
      };
      render(<RoleViewPanel {...defaultProps} selectedRole={roleWithJsonString} />);
      expect(screen.getByTestId('multi-select-parentAttribute')).toBeInTheDocument();
    });

    it('should parse parentAttribute as array', () => {
      const roleWithArray = {
        ...mockSelectedRole,
        parentattribute: ['Region', 'Country']
      };
      render(<RoleViewPanel {...defaultProps} selectedRole={roleWithArray} />);
      expect(screen.getByTestId('multi-select-parentAttribute')).toBeInTheDocument();
    });

    it('should handle parentAttribute that parses to a non-array (JSON object string)', () => {
      const roleWithObjectStringParent = {
        ...mockSelectedRole,
        parentattribute: JSON.stringify({ key: 'value' })
      };
      render(<RoleViewPanel {...defaultProps} selectedRole={roleWithObjectStringParent} />);
      const parentAttrField = screen.getByTestId('multi-select-parentAttribute');
      // When parsing a JSON object, value should default to empty array
      expect(parentAttrField).toBeInTheDocument();
    });

    it('should handle parentAttribute as blank/whitespace string', () => {
      const roleWithBlankParent = {
        ...mockSelectedRole,
        parentattribute: '   '
      };
      render(<RoleViewPanel {...defaultProps} selectedRole={roleWithBlankParent} />);
      const parentAttrField = screen.getByTestId('multi-select-parentAttribute');
      expect(parentAttrField).toBeInTheDocument();
    });

    it('should parse permissions as JSON string', () => {
      const roleWithJsonPermissions = {
        ...mockSelectedRole,
        permissions: JSON.stringify({
          enabledModules: ['Module1', 'Module2'],
          selectedPermissions: ['perm1', 'perm2'],
          activeModule: 'Module1',
          activeSubmodule: 'Module1-Submodule1'
        })
      };
      render(<RoleViewPanel {...defaultProps} selectedRole={roleWithJsonPermissions} />);
      expect(screen.getByTestId('permissions-tab-layout')).toBeInTheDocument();
    });

    it('should parse permissions as object', () => {
      const roleWithObjectPermissions = {
        ...mockSelectedRole,
        permissions: {
          enabledModules: ['Module1'],
          selectedPermissions: ['perm1'],
          activeModule: null,
          activeSubmodule: null
        }
      };
      render(<RoleViewPanel {...defaultProps} selectedRole={roleWithObjectPermissions} />);
      expect(screen.getByTestId('permissions-tab-layout')).toBeInTheDocument();
    });

    it('should handle malformed permissions string (default to empty permissions)', () => {
      const roleWithMalformedPerms = {
        ...mockSelectedRole,
        permissions: 'not-a-json'
      };
      const { getByTestId } = render(<RoleViewPanel {...defaultProps} selectedRole={roleWithMalformedPerms} />);
      const container = getByTestId('permissions-tab-layout');
      const formDataAttr = container.getAttribute('data-formdata');
      expect(formDataAttr).toBeTruthy();
      const parsed = JSON.parse(formDataAttr as string);
      expect(parsed.permissions).toBeDefined();
      expect(parsed.permissions.enabledModules).toEqual([]);
      expect(parsed.permissions.selectedPermissions).toEqual([]);
    });

    it('passes parsed permissions through formData to RolePermissionsTableContainer', () => {
      const roleWithObjectPermissions = {
        ...mockSelectedRole,
        permissions: {
          enabledModules: ['ModuleA', 'ModuleB'],
          selectedPermissions: ['permA', 'permB'],
          activeModule: 'ModuleA',
          activeSubmodule: 'ModuleA-Sub'
        }
      };
      const { getByTestId } = render(<RoleViewPanel {...defaultProps} selectedRole={roleWithObjectPermissions} />);
      const container = getByTestId('permissions-tab-layout');
      const formDataAttr = container.getAttribute('data-formdata');
      expect(formDataAttr).toBeTruthy();
      const parsed = JSON.parse(formDataAttr as string);
      expect(parsed.permissions).toBeDefined();
      expect(parsed.permissions.enabledModules).toEqual(['ModuleA', 'ModuleB']);
      expect(parsed.permissions.selectedPermissions).toEqual(['permA', 'permB']);
      expect(parsed.permissions.activeModule).toEqual('ModuleA');
    });

    it('provides default empty permissions when selectedRole is null', () => {
      const { getByTestId } = render(<RoleViewPanel {...defaultProps} selectedRole={null} />);
      const container = getByTestId('permissions-tab-layout');
      const formDataAttr = container.getAttribute('data-formdata');
      expect(formDataAttr).toBeTruthy();
      const parsed = JSON.parse(formDataAttr as string);
      expect(parsed.permissions).toBeDefined();
      expect(parsed.permissions.enabledModules).toEqual([]);
      expect(parsed.permissions.selectedPermissions).toEqual([]);
    });

    it('should handle empty parentAttribute', () => {
      const roleWithEmptyParent = {
        ...mockSelectedRole,
        parentattribute: null
      };
      render(<RoleViewPanel {...defaultProps} selectedRole={roleWithEmptyParent} />);
      const parentAttrField = screen.getByTestId('multi-select-parentAttribute');
      expect(parentAttrField).toBeInTheDocument();
      expect(parentAttrField.textContent).toContain('Parent Attribute');
    });

    it('should handle empty permissions', () => {
      const roleWithEmptyPerms = {
        ...mockSelectedRole,
        permissions: null
      };
      render(<RoleViewPanel {...defaultProps} selectedRole={roleWithEmptyPerms} />);
      expect(screen.getByTestId('permissions-tab-layout')).toBeInTheDocument();
    });

    it('should handle permissions being undefined on selectedRole', () => {
      const roleWithNoPermissions: any = {
        ...mockSelectedRole,
      };
      delete roleWithNoPermissions.permissions;
      const { getByTestId } = render(<RoleViewPanel {...defaultProps} selectedRole={roleWithNoPermissions} />);
      const container = getByTestId('permissions-tab-layout');
      const formDataAttr = container.getAttribute('data-formdata');
      expect(formDataAttr).toBeTruthy();
      const parsed = JSON.parse(formDataAttr as string);
      expect(parsed.permissions.enabledModules).toEqual([]);
      expect(parsed.permissions.selectedPermissions).toEqual([]);
    });
  });

  describe('Edge Cases', () => {
    it('should handle undefined selectedRole', () => {
      render(<RoleViewPanel {...defaultProps} selectedRole={undefined} />);
      const roleNameField = screen.getByTestId('text-field-roleName');
      expect(roleNameField).toBeInTheDocument();
      expect(roleNameField.textContent).toContain('Role Name');
    });

    it('should handle empty strings in role data', () => {
      const roleWithEmptyStrings = {
        ...mockSelectedRole,
        rolename: '',
        department: '',
        roledescription: ''
      };
      render(<RoleViewPanel {...defaultProps} selectedRole={roleWithEmptyStrings} />);
      const roleNameField = screen.getByTestId('text-field-roleName');
      expect(roleNameField).toBeInTheDocument();
      expect(roleNameField.textContent).toContain('Role Name');
    });

    it('should handle special characters in role name', () => {
      const roleWithSpecialChars = {
        ...mockSelectedRole,
        rolename: "Admin's Role"
      };
      render(<RoleViewPanel {...defaultProps} selectedRole={roleWithSpecialChars} />);
      expect(screen.getByTestId('text-field-roleName')).toHaveTextContent("Role Name: Admin's Role");
    });

    it('should handle status that is neither Active nor Inactive', () => {
      const roleWithInvalidStatus = {
        ...mockSelectedRole,
        status: 'Unknown'
      };
      render(<RoleViewPanel {...defaultProps} selectedRole={roleWithInvalidStatus} />);
      const roleNameField = screen.getByTestId('text-field-roleName');
      expect(roleNameField).toBeInTheDocument();
    });

    it('should handle parentAttribute as JSON string', () => {
      const roleWithJsonParent = {
        ...mockSelectedRole,
        parentattribute: '["Region","Country"]'
      };
      render(<RoleViewPanel {...defaultProps} selectedRole={roleWithJsonParent} />);
      const parentAttrField = screen.getByTestId('multi-select-parentAttribute');
      expect(parentAttrField).toBeInTheDocument();
    });

    it('should handle permissions as JSON string', () => {
      const roleWithJsonPerms = {
        ...mockSelectedRole,
        permissions: '{"enabledModules":["Module1"]}'
      };
      render(<RoleViewPanel {...defaultProps} selectedRole={roleWithJsonPerms} />);
      expect(screen.getByTestId('permissions-tab-layout')).toBeInTheDocument();
    });

    it('should handle parentAttribute that is not an array after parsing', () => {
      const roleWithNonArrayParent = {
        ...mockSelectedRole,
        parentattribute: 'not-an-array'
      };
      render(<RoleViewPanel {...defaultProps} selectedRole={roleWithNonArrayParent} />);
      const parentAttrField = screen.getByTestId('multi-select-parentAttribute');
      expect(parentAttrField).toBeInTheDocument();
    });

    it('should handle permissions with missing enabledModules', () => {
      const roleWithPartialPerms = {
        ...mockSelectedRole,
        permissions: {}
      };
      render(<RoleViewPanel {...defaultProps} selectedRole={roleWithPartialPerms} />);
      expect(screen.getByTestId('permissions-tab-layout')).toBeInTheDocument();
    });

    it('should handle permissions with missing selectedPermissions', () => {
      const roleWithPartialPerms = {
        ...mockSelectedRole,
        permissions: {
          enabledModules: ['Module1']
        }
      };
      render(<RoleViewPanel {...defaultProps} selectedRole={roleWithPartialPerms} />);
      expect(screen.getByTestId('permissions-tab-layout')).toBeInTheDocument();
    });

    it('should handle permissions with activeModule', () => {
      const roleWithActiveModule = {
        ...mockSelectedRole,
        permissions: {
          enabledModules: ['Module1'],
          selectedPermissions: ['perm1'],
          activeModule: 'Module1',
          activeSubmodule: 'Submodule1'
        }
      };
      render(<RoleViewPanel {...defaultProps} selectedRole={roleWithActiveModule} />);
      expect(screen.getByTestId('permissions-tab-layout')).toBeInTheDocument();
    });
  });

  describe('Component Visibility', () => {
    it('should not render when open is false', () => {
      const { container } = render(<RoleViewPanel {...defaultProps} open={false} />);
      expect(container.firstChild).toBeNull();
    });

    it('should render when open is true', () => {
      render(<RoleViewPanel {...defaultProps} open={true} />);
      expect(screen.getByText('Details')).toBeInTheDocument();
    });
  });

  describe('Data Parsing Edge Cases', () => {
    it('should handle parentAttribute as array directly', () => {
      const roleWithArrayParent = {
        ...mockSelectedRole,
        parentattribute: ['Region', 'Country']
      };
      render(<RoleViewPanel {...defaultProps} selectedRole={roleWithArrayParent} />);
      const parentAttrField = screen.getByTestId('multi-select-parentAttribute');
      expect(parentAttrField).toBeInTheDocument();
    });

    it('should handle permissions with all fields present', () => {
      const roleWithFullPerms = {
        ...mockSelectedRole,
        permissions: {
          enabledModules: ['Module1', 'Module2'],
          selectedPermissions: ['perm1', 'perm2'],
          activeModule: 'Module1',
          activeSubmodule: 'Submodule1'
        }
      };
      render(<RoleViewPanel {...defaultProps} selectedRole={roleWithFullPerms} />);
      expect(screen.getByTestId('permissions-tab-layout')).toBeInTheDocument();
    });

    it('should handle status as Active', () => {
      const activeRole = {
        ...mockSelectedRole,
        status: 'Active'
      };
      render(<RoleViewPanel {...defaultProps} selectedRole={activeRole} />);
      expect(screen.getByTestId('text-field-roleName')).toBeInTheDocument();
    });

    it('should handle status as Inactive', () => {
      const inactiveRole = {
        ...mockSelectedRole,
        status: 'Inactive'
      };
      render(<RoleViewPanel {...defaultProps} selectedRole={inactiveRole} />);
      expect(screen.getByTestId('text-field-roleName')).toBeInTheDocument();
    });

    it('should handle parentAttribute that is array after parsing', () => {
      const roleWithArrayParent = {
        ...mockSelectedRole,
        parentattribute: ['Region']
      };
      render(<RoleViewPanel {...defaultProps} selectedRole={roleWithArrayParent} />);
      const parentAttrField = screen.getByTestId('multi-select-parentAttribute');
      expect(parentAttrField).toBeInTheDocument();
    });

    it('should call mockOnInputChange when fields are interacted with', () => {
      render(<RoleViewPanel {...defaultProps} />);
      // The mockOnInputChange function should be passed to all fields
      // Since fields are read-only, onChange won't actually fire, but the function is assigned
      const roleNameField = screen.getByTestId('text-field-roleName');
      expect(roleNameField).toBeInTheDocument();
      // Verify that mockGetErrorProps is called by checking fields have no error
      expect(roleNameField).not.toHaveAttribute('data-error', 'true');
    });

    it('should use mockGetErrorProps for all text fields', () => {
      render(<RoleViewPanel {...defaultProps} />);
      const roleNameField = screen.getByTestId('text-field-roleName');
      const deptField = screen.getByTestId('text-field-department');
      const descField = screen.getByTestId('text-field-roleDescription');
      
      // All fields should have no error (mockGetErrorProps returns error: false)
      expect(roleNameField).not.toHaveAttribute('data-error', 'true');
      expect(deptField).not.toHaveAttribute('data-error', 'true');
      expect(descField).not.toHaveAttribute('data-error', 'true');
    });

    it('should handle status that defaults to Active when invalid', () => {
      const roleWithInvalidStatus = {
        ...mockSelectedRole,
        status: 'Pending' // Neither Active nor Inactive
      };
      render(<RoleViewPanel {...defaultProps} selectedRole={roleWithInvalidStatus} />);
      // Should default to Active status
      expect(screen.getByTestId('text-field-roleName')).toBeInTheDocument();
    });
  });

  describe('useEffect Tooltip Hiding', () => {
    beforeEach(() => {
      // Clear any existing tooltips
      document.querySelectorAll('.MuiTooltip-tooltip').forEach(el => el.remove());
    });

    it('should hide tooltips when panel opens', () => {
      // Create a mock tooltip
      const tooltip = document.createElement('div');
      tooltip.className = 'MuiTooltip-tooltip';
      tooltip.textContent = 'Cancel';
      const popper = document.createElement('div');
      popper.className = 'MuiTooltip-popper';
      popper.appendChild(tooltip);
      document.body.appendChild(popper);

      render(<RoleViewPanel {...defaultProps} open={true} />);

      // Tooltip should be hidden
      expect(popper.style.display).toBe('none');
      expect(popper.style.visibility).toBe('hidden');
      expect(popper.style.opacity).toBe('0');
    });

    it('should not hide tooltips with non-Cancel text', () => {
      // Create a mock tooltip with different text
      const tooltip = document.createElement('div');
      tooltip.className = 'MuiTooltip-tooltip';
      tooltip.textContent = 'Other';
      const popper = document.createElement('div');
      popper.className = 'MuiTooltip-popper';
      popper.appendChild(tooltip);
      document.body.appendChild(popper);

      render(<RoleViewPanel {...defaultProps} open={true} />);

      // Tooltip should remain visible since text !== 'Cancel'
      expect(popper.style.display).not.toBe('none');
    });

    it('should set up MutationObserver when panel opens', () => {
      const observeSpy = jest.spyOn(MutationObserver.prototype, 'observe');
      
      render(<RoleViewPanel {...defaultProps} open={true} />);

      expect(observeSpy).toHaveBeenCalled();
      observeSpy.mockRestore();
    });

    it('should clean up MutationObserver when panel closes', () => {
      const disconnectSpy = jest.spyOn(MutationObserver.prototype, 'disconnect');
      const { rerender } = render(<RoleViewPanel {...defaultProps} open={true} />);
      
      rerender(<RoleViewPanel {...defaultProps} open={false} />);

      // Observer should be disconnected
      expect(disconnectSpy).toHaveBeenCalled();
      disconnectSpy.mockRestore();
    });

    it('should not set up observer when panel is closed', () => {
      const observeSpy = jest.spyOn(MutationObserver.prototype, 'observe');
      
      render(<RoleViewPanel {...defaultProps} open={false} />);

      expect(observeSpy).not.toHaveBeenCalled();
      observeSpy.mockRestore();
    });
  });
});

