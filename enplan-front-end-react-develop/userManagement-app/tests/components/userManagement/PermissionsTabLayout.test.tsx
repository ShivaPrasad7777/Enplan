import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';

// Mock react-redux useSelector to provide a minimal roles slice so component doesn't require Provider
// dynamic mock state holders so tests can mutate returned data per-case
let rolesMock: any[] = [];
jest.mock('react-redux', () => {
  const actual = jest.requireActual('react-redux');
  return {
    ...actual,
    useSelector: (selector: any) => selector({ roles: rolesMock }),
    useDispatch: () => jest.fn()
  };
});

// Mock hooks that make API calls or load external data
// Mutable hook mocks so individual tests can change the hook returns
let regionCountryMockReturn: any = {
  dropdownOptions: { regions: [], countries: [], divisions: [], groups: [], departments: [], classes: [], subClasses: [] },
  loading: false,
  error: null,
  rawData: [],
  loadRegionCountry: jest.fn()
};
jest.mock('../../../src/hooks/useRegionCountry', () => ({
  useRegionCountry: () => regionCountryMockReturn
}));

let modulePermissionsMockReturn: any = { modulesData: { ModuleA: { submodules: { Sub1: ['p1'] } } }, loading: false, error: null };
jest.mock('../../../src/hooks/useModulePermissions', () => ({ useModulePermissions: () => modulePermissionsMockReturn }));

// Mock common UI components used by the layout
jest.mock('commonApp/MultiSelectField', () => ({ __esModule: true, default: ({ onChange }: any) => <button data-testid="multi" onClick={() => onChange && onChange(['R1'])}>multi</button> }));
jest.mock('commonApp/FormSection', () => ({ __esModule: true, default: ({ children }: any) => <div>{children}</div> }));

// Mock Modules/Submodules/Permissions tables to provide simple trigger buttons
jest.mock('../../../src/components/roleManagement/ModulesTable', () => ({ __esModule: true, default: ({ modules, onModuleClick, onModuleToggle }: any) => (
  <div>
    <button data-testid="module-toggle" onClick={() => onModuleToggle && onModuleToggle(modules?.[0]?.name)}>toggle</button>
    <button data-testid="module-click" onClick={() => onModuleClick && onModuleClick(modules?.[0]?.name)}>click</button>
  </div>
)}));
jest.mock('../../../src/components/roleManagement/SubmodulesTable', () => ({ __esModule: true, default: ({ submodules, onSubmoduleClick }: any) => (
  <div>
    <button data-testid="submodule-click" onClick={() => onSubmoduleClick && onSubmoduleClick(null, submodules?.[0]?.name)}>subclick</button>
  </div>
)}));
jest.mock('../../../src/components/roleManagement/PermissionsTable', () => ({ __esModule: true, default: ({ permissions, onPermissionToggle, onSelectAllToggle }: any) => (
  <div>
    <button data-testid="perm-toggle" onClick={() => onPermissionToggle && onPermissionToggle(permissions?.[0]?.key ?? '')}>ptoggle</button>
    <button data-testid="perm-selectall" onClick={() => onSelectAllToggle && onSelectAllToggle()}>pall</button>
  </div>
)}));

// Mock permission utilities hook and functions (stateful so effects cause re-render)
jest.mock('../../../src/utils/permissionUtils', () => {
  const React = require('react');
  return {
    usePermissionState: () => {
      const [enabledModules, setEnabledModules] = React.useState(new Set<string>());
      const [selectedPermissions, setSelectedPermissions] = React.useState(new Set<string>());
      const [activeModule, setActiveModule] = React.useState<string | null>(null);
      const [activeSubmodule, setActiveSubmodule] = React.useState<string | null>(null);
      const [initialPermissionState, setInitialPermissionState] = React.useState<any>(null);
      const [hasPermissionChanges, setHasPermissionChanges] = React.useState(false);
      return {
        enabledModules,
        setEnabledModules,
        selectedPermissions,
        setSelectedPermissions,
        activeModule,
        setActiveModule,
        activeSubmodule,
        setActiveSubmodule,
        initialPermissionState,
        setInitialPermissionState,
        hasPermissionChanges,
        setHasPermissionChanges
      };
    },
    resetPermissionState: jest.fn(),
    checkPermissionChanges: jest.fn(() => false)
  };
});

import PermissionsTabLayout from '../../../src/components/userManagement/PermissionsTabLayout';

describe('PermissionsTabLayout', () => {
  const defaultRegion = { dropdownOptions: { regions: [], countries: [], divisions: [], groups: [], departments: [], classes: [], subClasses: [] }, loading: false, error: null, rawData: [], loadRegionCountry: jest.fn() };
  const defaultModules = { modulesData: { ModuleA: { submodules: { Sub1: ['p1'] } } }, loading: false, error: null };

  beforeEach(() => {
    rolesMock = [];
    regionCountryMockReturn = { ...defaultRegion };
    modulePermissionsMockReturn = { ...defaultModules };
    jest.clearAllMocks();
  });
  it('imports the component (smoke)', () => {
    expect(PermissionsTabLayout).toBeDefined();
    expect(typeof PermissionsTabLayout === 'function' || typeof PermissionsTabLayout === 'object').toBe(true);
  });

  it('renders with minimal props', () => {
    render(<PermissionsTabLayout formData={{} as any} onInputChange={jest.fn()} />);
    // The layout renders one or more section headers labelled 'Modules'
    expect(screen.getAllByText(/Modules/i).length).toBeGreaterThan(0);
  });

  it('renders dropdowns and calls onInputChange when multi-select changes', () => {
    const onInputChange = jest.fn();
    render(<PermissionsTabLayout formData={{} as any} onInputChange={onInputChange} />);
    const multi = screen.getAllByTestId('multi')[0];
    expect(multi).toBeDefined();
    fireEvent.click(multi);
    return waitFor(() => expect(onInputChange).toHaveBeenCalled());
  });

  it('shows dropdown error when regionCountry hook returns error', async () => {
    regionCountryMockReturn = { ...regionCountryMockReturn, loading: false, error: 'boom', dropdownOptions: { regions: [], countries: [], divisions: [], groups: [], departments: [], classes: [], subClasses: [] } };
    modulePermissionsMockReturn = { modulesData: { ModuleA: { submodules: { Sub1: ['p1'] } } }, loading: false, error: null };
    const onInputChange = jest.fn();
    render(<PermissionsTabLayout formData={{} as any} onInputChange={onInputChange} />);
    expect(await screen.findByText(/Error loading dropdown data: boom/)).toBeDefined();
  });

  it('returns null when modules loading', () => {
    modulePermissionsMockReturn = { modulesData: {}, loading: true, error: null };
    regionCountryMockReturn = { ...regionCountryMockReturn, loading: false, error: null };
    const { container } = render(<PermissionsTabLayout formData={{} as any} onInputChange={jest.fn()} />);
    expect(container.firstChild).toBeNull();
  });

  it('parses role permissions when role permission is JSON string and emits onInputChange', async () => {
    // prepare roles to include a role with permissions as JSON string
    rolesMock = [{ rolename: 'R1', permissions: JSON.stringify({ enabledModules: ['ModuleA'], selectedPermissions: ['p1'] }) }];
    modulePermissionsMockReturn = { modulesData: { ModuleA: { submodules: { Sub1: ['p1'] }, toggle_switch: true } }, loading: false, error: null };
    regionCountryMockReturn = { ...regionCountryMockReturn, loading: false, error: null };
    const onInputChange = jest.fn();
    render(<PermissionsTabLayout formData={{ role: 'R1', permissions: {} } as any} onInputChange={onInputChange} />);
    await waitFor(() => expect(onInputChange).toHaveBeenCalled());
  });

  it('invokes module/submodule/permission handlers from table mocks', async () => {
    rolesMock = [];
    modulePermissionsMockReturn = { modulesData: { ModuleA: { submodules: { Sub1: ['p1', 'p2'] }, toggle_switch: true }, ModuleB: { submodules: { S2: ['x'] } } }, loading: false, error: null };
    regionCountryMockReturn = { ...regionCountryMockReturn, loading: false, error: null };
    const onInputChange = jest.fn();
    render(<PermissionsTabLayout formData={{} as any} onInputChange={onInputChange} />);

    // toggle a module
    fireEvent.click(await screen.findByTestId('module-toggle'));
    expect(onInputChange).toHaveBeenCalled();

    // click a module
    fireEvent.click(screen.getByTestId('module-click'));

    // click submodule
    fireEvent.click(screen.getByTestId('submodule-click'));

    // permission toggle and select all
    fireEvent.click(screen.getByTestId('perm-toggle'));
    fireEvent.click(screen.getByTestId('perm-selectall'));

    // At least one permissions update should have been emitted to parent
    expect(onInputChange).toHaveBeenCalled();
  });
});

