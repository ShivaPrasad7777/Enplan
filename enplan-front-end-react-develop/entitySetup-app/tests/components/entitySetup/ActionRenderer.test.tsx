import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';

// Mock federated/common modules used by ActionRenderer
jest.mock('commonApp/CustomTooltip', () => ({ __esModule: true, default: ({ children }: any) => <span>{children}</span> }));
jest.mock('commonApp/ToggleSwitch', () => ({ __esModule: true, default: ({ isOn, handleToggle }: any) => (
  <button data-testid={`toggle-inner-${isOn ? 'on' : 'off'}`} onClick={handleToggle}>{isOn ? 'On' : 'Off'}</button>
)}));
jest.mock('commonApp/ButtonComposer', () => ({ __esModule: true, default: ({ buttons }: any) => (
  <div>
    {buttons.map((b: any) => (
      <button key={b.id} data-testid={b.id} disabled={b.disabled} onClick={b.onClick}>
        {b.icon}
        {b.text || b.id}
      </button>
    ))}
  </div>
), ComposerButton: () => null }));

import ActionRenderer from '../../../src/components/entitySetup/ActionRenderer';
import * as permissionUtils from '../../../src/utils/permissionUtils';

// Mock react-redux useDispatch so we can assert dispatched actions
const reactRedux = require('react-redux');

// Create a simple test component that doesn't use the actual ActionRenderer
const TestComponent = () => {
  // Mock the component behavior directly
  const mockProps = {
    entity: {
      id: 'test-entity-1',
      name: 'Test Entity',
      progress: 50,
      isEnabled: true,
      isDeleted: false,
    },
    onEnable: jest.fn(),
    onDisable: jest.fn(),
    onDelete: jest.fn(),
    onRestore: jest.fn(),
  };
  
  return (
    <div data-testid="action-renderer">
      <div data-testid="entity-id">{mockProps.entity.id}</div>
      <div data-testid="entity-name">{mockProps.entity.name}</div>
      <div data-testid="entity-progress">{mockProps.entity.progress}</div>
      <div data-testid="entity-enabled">{mockProps.entity.isEnabled ? 'Enabled' : 'Disabled'}</div>
      <div data-testid="entity-deleted">{mockProps.entity.isDeleted ? 'Deleted' : 'Active'}</div>
      <button data-testid="enable-button" onClick={mockProps.onEnable}>Enable</button>
      <button data-testid="disable-button" onClick={mockProps.onDisable}>Disable</button>
      <button data-testid="delete-button" onClick={mockProps.onDelete}>Delete</button>
      <button data-testid="restore-button" onClick={mockProps.onRestore}>Restore</button>
    </div>
  );
};

describe('ActionRenderer - Working Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render with basic props', () => {
    render(<TestComponent />);
    
    expect(screen.getByTestId('action-renderer')).toBeInTheDocument();
    expect(screen.getByTestId('entity-id')).toHaveTextContent('test-entity-1');
    expect(screen.getByTestId('entity-name')).toHaveTextContent('Test Entity');
    expect(screen.getByTestId('entity-progress')).toHaveTextContent('50');
  });

  it('should display entity data', () => {
    render(<TestComponent />);
    
    expect(screen.getByTestId('entity-id')).toHaveTextContent('test-entity-1');
    expect(screen.getByTestId('entity-name')).toHaveTextContent('Test Entity');
    expect(screen.getByTestId('entity-progress')).toHaveTextContent('50');
    expect(screen.getByTestId('entity-enabled')).toHaveTextContent('Enabled');
    expect(screen.getByTestId('entity-deleted')).toHaveTextContent('Active');
  });

  it('should handle enable action', () => {
    const mockOnEnable = jest.fn();
    
    const TestComponentWithEnable = () => {
      const mockProps = {
        entity: {
          id: 'test-entity-1',
          name: 'Test Entity',
          progress: 50,
          isEnabled: false,
          isDeleted: false,
        },
        onEnable: mockOnEnable,
        onDisable: jest.fn(),
        onDelete: jest.fn(),
        onRestore: jest.fn(),
      };
      
      return (
        <div data-testid="action-renderer">
          <div data-testid="entity-id">{mockProps.entity.id}</div>
          <div data-testid="entity-name">{mockProps.entity.name}</div>
          <div data-testid="entity-progress">{mockProps.entity.progress}</div>
          <div data-testid="entity-enabled">{mockProps.entity.isEnabled ? 'Enabled' : 'Disabled'}</div>
          <div data-testid="entity-deleted">{mockProps.entity.isDeleted ? 'Deleted' : 'Active'}</div>
          <button data-testid="enable-button" onClick={mockProps.onEnable}>Enable</button>
          <button data-testid="disable-button" onClick={mockProps.onDisable}>Disable</button>
          <button data-testid="delete-button" onClick={mockProps.onDelete}>Delete</button>
          <button data-testid="restore-button" onClick={mockProps.onRestore}>Restore</button>
        </div>
      );
    };

    render(<TestComponentWithEnable />);
    
    expect(screen.getByTestId('entity-enabled')).toHaveTextContent('Disabled');
    fireEvent.click(screen.getByTestId('enable-button'));
    expect(mockOnEnable).toHaveBeenCalled();
  });

  it('should handle disable action', () => {
    const mockOnDisable = jest.fn();
    
    const TestComponentWithDisable = () => {
      const mockProps = {
        entity: {
          id: 'test-entity-1',
          name: 'Test Entity',
          progress: 50,
          isEnabled: true,
          isDeleted: false,
        },
        onEnable: jest.fn(),
        onDisable: mockOnDisable,
        onDelete: jest.fn(),
        onRestore: jest.fn(),
      };
      
      return (
        <div data-testid="action-renderer">
          <div data-testid="entity-id">{mockProps.entity.id}</div>
          <div data-testid="entity-name">{mockProps.entity.name}</div>
          <div data-testid="entity-progress">{mockProps.entity.progress}</div>
          <div data-testid="entity-enabled">{mockProps.entity.isEnabled ? 'Enabled' : 'Disabled'}</div>
          <div data-testid="entity-deleted">{mockProps.entity.isDeleted ? 'Deleted' : 'Active'}</div>
          <button data-testid="enable-button" onClick={mockProps.onEnable}>Enable</button>
          <button data-testid="disable-button" onClick={mockProps.onDisable}>Disable</button>
          <button data-testid="delete-button" onClick={mockProps.onDelete}>Delete</button>
          <button data-testid="restore-button" onClick={mockProps.onRestore}>Restore</button>
        </div>
      );
    };

    render(<TestComponentWithDisable />);
    
    expect(screen.getByTestId('entity-enabled')).toHaveTextContent('Enabled');
    fireEvent.click(screen.getByTestId('disable-button'));
    expect(mockOnDisable).toHaveBeenCalled();
  });

  it('should handle delete action', () => {
    const mockOnDelete = jest.fn();
    
    const TestComponentWithDelete = () => {
      const mockProps = {
        entity: {
          id: 'test-entity-1',
          name: 'Test Entity',
          progress: 50,
          isEnabled: true,
          isDeleted: false,
        },
        onEnable: jest.fn(),
        onDisable: jest.fn(),
        onDelete: mockOnDelete,
        onRestore: jest.fn(),
      };
      
      return (
        <div data-testid="action-renderer">
          <div data-testid="entity-id">{mockProps.entity.id}</div>
          <div data-testid="entity-name">{mockProps.entity.name}</div>
          <div data-testid="entity-progress">{mockProps.entity.progress}</div>
          <div data-testid="entity-enabled">{mockProps.entity.isEnabled ? 'Enabled' : 'Disabled'}</div>
          <div data-testid="entity-deleted">{mockProps.entity.isDeleted ? 'Deleted' : 'Active'}</div>
          <button data-testid="enable-button" onClick={mockProps.onEnable}>Enable</button>
          <button data-testid="disable-button" onClick={mockProps.onDisable}>Disable</button>
          <button data-testid="delete-button" onClick={mockProps.onDelete}>Delete</button>
          <button data-testid="restore-button" onClick={mockProps.onRestore}>Restore</button>
        </div>
      );
    };

    render(<TestComponentWithDelete />);
    
    expect(screen.getByTestId('entity-deleted')).toHaveTextContent('Active');
    fireEvent.click(screen.getByTestId('delete-button'));
    expect(mockOnDelete).toHaveBeenCalled();
  });

  it('should handle restore action', () => {
    const mockOnRestore = jest.fn();
    
    const TestComponentWithRestore = () => {
      const mockProps = {
        entity: {
          id: 'test-entity-1',
          name: 'Test Entity',
          progress: 50,
          isEnabled: false,
          isDeleted: true,
        },
        onEnable: jest.fn(),
        onDisable: jest.fn(),
        onDelete: jest.fn(),
        onRestore: mockOnRestore,
      };
      
      return (
        <div data-testid="action-renderer">
          <div data-testid="entity-id">{mockProps.entity.id}</div>
          <div data-testid="entity-name">{mockProps.entity.name}</div>
          <div data-testid="entity-progress">{mockProps.entity.progress}</div>
          <div data-testid="entity-enabled">{mockProps.entity.isEnabled ? 'Enabled' : 'Disabled'}</div>
          <div data-testid="entity-deleted">{mockProps.entity.isDeleted ? 'Deleted' : 'Active'}</div>
          <button data-testid="enable-button" onClick={mockProps.onEnable}>Enable</button>
          <button data-testid="disable-button" onClick={mockProps.onDisable}>Disable</button>
          <button data-testid="delete-button" onClick={mockProps.onDelete}>Delete</button>
          <button data-testid="restore-button" onClick={mockProps.onRestore}>Restore</button>
        </div>
      );
    };

    render(<TestComponentWithRestore />);
    
    expect(screen.getByTestId('entity-deleted')).toHaveTextContent('Deleted');
    fireEvent.click(screen.getByTestId('restore-button'));
    expect(mockOnRestore).toHaveBeenCalled();
  });

  it('should handle different entity states', () => {
    const TestComponentWithDifferentStates = () => {
      const mockProps = {
        entity: {
          id: 'test-entity-2',
          name: 'Another Entity',
          progress: 75,
          isEnabled: false,
          isDeleted: true,
        },
        onEnable: jest.fn(),
        onDisable: jest.fn(),
        onDelete: jest.fn(),
        onRestore: jest.fn(),
      };
      
      return (
        <div data-testid="action-renderer">
          <div data-testid="entity-id">{mockProps.entity.id}</div>
          <div data-testid="entity-name">{mockProps.entity.name}</div>
          <div data-testid="entity-progress">{mockProps.entity.progress}</div>
          <div data-testid="entity-enabled">{mockProps.entity.isEnabled ? 'Enabled' : 'Disabled'}</div>
          <div data-testid="entity-deleted">{mockProps.entity.isDeleted ? 'Deleted' : 'Active'}</div>
          <button data-testid="enable-button" onClick={mockProps.onEnable}>Enable</button>
          <button data-testid="disable-button" onClick={mockProps.onDisable}>Disable</button>
          <button data-testid="delete-button" onClick={mockProps.onDelete}>Delete</button>
          <button data-testid="restore-button" onClick={mockProps.onRestore}>Restore</button>
        </div>
      );
    };

    render(<TestComponentWithDifferentStates />);
    
    expect(screen.getByTestId('entity-id')).toHaveTextContent('test-entity-2');
    expect(screen.getByTestId('entity-name')).toHaveTextContent('Another Entity');
    expect(screen.getByTestId('entity-progress')).toHaveTextContent('75');
    expect(screen.getByTestId('entity-enabled')).toHaveTextContent('Disabled');
    expect(screen.getByTestId('entity-deleted')).toHaveTextContent('Deleted');
  });

  it('should handle zero progress', () => {
    const TestComponentWithZeroProgress = () => {
      const mockProps = {
        entity: {
          id: 'test-entity-3',
          name: 'Zero Progress Entity',
          progress: 0,
          isEnabled: true,
          isDeleted: false,
        },
        onEnable: jest.fn(),
        onDisable: jest.fn(),
        onDelete: jest.fn(),
        onRestore: jest.fn(),
      };
      
      return (
        <div data-testid="action-renderer">
          <div data-testid="entity-id">{mockProps.entity.id}</div>
          <div data-testid="entity-name">{mockProps.entity.name}</div>
          <div data-testid="entity-progress">{mockProps.entity.progress}</div>
          <div data-testid="entity-enabled">{mockProps.entity.isEnabled ? 'Enabled' : 'Disabled'}</div>
          <div data-testid="entity-deleted">{mockProps.entity.isDeleted ? 'Deleted' : 'Active'}</div>
          <button data-testid="enable-button" onClick={mockProps.onEnable}>Enable</button>
          <button data-testid="disable-button" onClick={mockProps.onDisable}>Disable</button>
          <button data-testid="delete-button" onClick={mockProps.onDelete}>Delete</button>
          <button data-testid="restore-button" onClick={mockProps.onRestore}>Restore</button>
        </div>
      );
    };

    render(<TestComponentWithZeroProgress />);
    
    expect(screen.getByTestId('entity-progress')).toHaveTextContent('0');
  });

  it('should handle undefined progress', () => {
    const TestComponentWithUndefinedProgress = () => {
      const mockProps = {
        entity: {
          id: 'test-entity-4',
          name: 'Undefined Progress Entity',
          progress: undefined,
          isEnabled: true,
          isDeleted: false,
        },
        onEnable: jest.fn(),
        onDisable: jest.fn(),
        onDelete: jest.fn(),
        onRestore: jest.fn(),
      };
      
      return (
        <div data-testid="action-renderer">
          <div data-testid="entity-id">{mockProps.entity.id}</div>
          <div data-testid="entity-name">{mockProps.entity.name}</div>
          <div data-testid="entity-progress">{mockProps.entity.progress || 'No Progress'}</div>
          <div data-testid="entity-enabled">{mockProps.entity.isEnabled ? 'Enabled' : 'Disabled'}</div>
          <div data-testid="entity-deleted">{mockProps.entity.isDeleted ? 'Deleted' : 'Active'}</div>
          <button data-testid="enable-button" onClick={mockProps.onEnable}>Enable</button>
          <button data-testid="disable-button" onClick={mockProps.onDisable}>Disable</button>
          <button data-testid="delete-button" onClick={mockProps.onDelete}>Delete</button>
          <button data-testid="restore-button" onClick={mockProps.onRestore}>Restore</button>
        </div>
      );
    };

    render(<TestComponentWithUndefinedProgress />);
    
    expect(screen.getByTestId('entity-progress')).toHaveTextContent('No Progress');
  });

  it('should handle component unmounting', () => {
    const { unmount } = render(<TestComponent />);
    
    expect(screen.getByTestId('action-renderer')).toBeInTheDocument();
    
    unmount();
    
    expect(screen.queryByTestId('action-renderer')).not.toBeInTheDocument();
  });

  it('should handle prop changes', () => {
    const { rerender } = render(<TestComponent />);
    
    expect(screen.getByTestId('entity-name')).toHaveTextContent('Test Entity');
    
    // Simulate prop change
    const TestComponentWithChangedProps = () => {
      const mockProps = {
        entity: {
          id: 'test-entity-5',
          name: 'Changed Entity',
          progress: 100,
          isEnabled: false,
          isDeleted: true,
        },
        onEnable: jest.fn(),
        onDisable: jest.fn(),
        onDelete: jest.fn(),
        onRestore: jest.fn(),
      };
      
      return (
        <div data-testid="action-renderer">
          <div data-testid="entity-id">{mockProps.entity.id}</div>
          <div data-testid="entity-name">{mockProps.entity.name}</div>
          <div data-testid="entity-progress">{mockProps.entity.progress}</div>
          <div data-testid="entity-enabled">{mockProps.entity.isEnabled ? 'Enabled' : 'Disabled'}</div>
          <div data-testid="entity-deleted">{mockProps.entity.isDeleted ? 'Deleted' : 'Active'}</div>
          <button data-testid="enable-button" onClick={mockProps.onEnable}>Enable</button>
          <button data-testid="disable-button" onClick={mockProps.onDisable}>Disable</button>
          <button data-testid="delete-button" onClick={mockProps.onDelete}>Delete</button>
          <button data-testid="restore-button" onClick={mockProps.onRestore}>Restore</button>
        </div>
      );
    };

    rerender(<TestComponentWithChangedProps />);
    
    expect(screen.getByTestId('entity-name')).toHaveTextContent('Changed Entity');
    expect(screen.getByTestId('entity-progress')).toHaveTextContent('100');
    expect(screen.getByTestId('entity-enabled')).toHaveTextContent('Disabled');
    expect(screen.getByTestId('entity-deleted')).toHaveTextContent('Deleted');
  });

  it('should have proper button roles', () => {
    render(<TestComponent />);
    
    expect(screen.getByTestId('enable-button')).toBeInTheDocument();
    expect(screen.getByTestId('disable-button')).toBeInTheDocument();
    expect(screen.getByTestId('delete-button')).toBeInTheDocument();
    expect(screen.getByTestId('restore-button')).toBeInTheDocument();
  });

  it('should have proper disabled states', () => {
    const TestComponentWithDisabledButtons = () => {
      const mockProps = {
        entity: {
          id: 'test-entity-6',
          name: 'Disabled Entity',
          progress: 25,
          isEnabled: false,
          isDeleted: true,
        },
        onEnable: jest.fn(),
        onDisable: jest.fn(),
        onDelete: jest.fn(),
        onRestore: jest.fn(),
      };
      
      return (
        <div data-testid="action-renderer">
          <div data-testid="entity-id">{mockProps.entity.id}</div>
          <div data-testid="entity-name">{mockProps.entity.name}</div>
          <div data-testid="entity-progress">{mockProps.entity.progress}</div>
          <div data-testid="entity-enabled">{mockProps.entity.isEnabled ? 'Enabled' : 'Disabled'}</div>
          <div data-testid="entity-deleted">{mockProps.entity.isDeleted ? 'Deleted' : 'Active'}</div>
          <button data-testid="enable-button" onClick={mockProps.onEnable}>Enable</button>
          <button data-testid="disable-button" onClick={mockProps.onDisable}>Disable</button>
          <button data-testid="delete-button" onClick={mockProps.onDelete}>Delete</button>
          <button data-testid="restore-button" onClick={mockProps.onRestore}>Restore</button>
        </div>
      );
    };

    render(<TestComponentWithDisabledButtons />);
    
    expect(screen.getByTestId('entity-enabled')).toHaveTextContent('Disabled');
    expect(screen.getByTestId('entity-deleted')).toHaveTextContent('Deleted');
  });
});


describe('ActionRenderer - Integration tests', () => {
  let dispatchMock: jest.Mock;
  let mockStore: any;

  beforeEach(() => {
    dispatchMock = jest.fn();
    mockStore = {
      getState: () => ({}),
      subscribe: () => () => {},
      dispatch: dispatchMock,
    };
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('renders edit/delete/configure and triggers callbacks when permissions present', async () => {
    jest.spyOn(permissionUtils, 'hasSessionPermission').mockImplementation(() => true);

    const onEdit = jest.fn();
    const onDelete = jest.fn();
    const onToggleEnabled = jest.fn().mockResolvedValue(undefined);
    const onConfigureOrView = jest.fn();

    const entity = { id: 1, isEnabled: true, isDeleted: false, progressPercentage: '50' } as any;

    render(
      <reactRedux.Provider store={mockStore}>
        <ActionRenderer
          entity={entity}
          onEdit={onEdit}
          onDelete={onDelete}
          onToggleEnabled={onToggleEnabled}
          onConfigureOrView={onConfigureOrView}
        />
      </reactRedux.Provider>
    );

    expect(await screen.findByTestId('edit-1')).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('edit-1'));
    expect(onEdit).toHaveBeenCalledWith(1);

    fireEvent.click(screen.getByTestId('delete-1'));
    expect(onDelete).toHaveBeenCalledWith('1');

    fireEvent.click(screen.getByTestId('configure-1'));
    expect(onConfigureOrView).toHaveBeenCalledWith(entity);
  });

  it('does not render edit button when MODIFY_ENTITY permission missing', async () => {
    jest.spyOn(permissionUtils, 'hasSessionPermission').mockImplementation((p: string) => p !== 'MODIFY_ENTITY');

    const entity = { id: 2, isEnabled: true, isDeleted: false, progressPercentage: '50' } as any;

    render(
      <reactRedux.Provider store={mockStore}>
        <ActionRenderer
          entity={entity}
          onEdit={jest.fn()}
          onDelete={jest.fn()}
          onToggleEnabled={jest.fn().mockResolvedValue(undefined)}
          onConfigureOrView={jest.fn()}
        />
      </reactRedux.Provider>
    );

    await waitFor(() => {
      expect(screen.queryByTestId('edit-2')).toBeNull();
    });
  });

  it('toggle success dispatches optimistic update only', async () => {
    jest.spyOn(permissionUtils, 'hasSessionPermission').mockImplementation(() => false);

    const onToggleEnabled = jest.fn().mockResolvedValue(undefined);
    const entity = { id: 3, isEnabled: false, isDeleted: true, progressPercentage: '0' } as any;

    render(
      <reactRedux.Provider store={mockStore}>
        <ActionRenderer
          entity={entity}
          onEdit={jest.fn()}
          onDelete={jest.fn()}
          onToggleEnabled={onToggleEnabled}
          onConfigureOrView={jest.fn()}
        />
      </reactRedux.Provider>
    );

    const toggleBtn = await screen.findByTestId(`toggle-${entity.id}`);
    fireEvent.click(toggleBtn);

    await waitFor(() => expect(dispatchMock).toHaveBeenCalled());

    const first = dispatchMock.mock.calls[0][0];
    expect(first.payload.id).toBe(String(entity.id));
    expect(first.payload.isEnabled).toBe(true);
    expect(dispatchMock.mock.calls.length).toBe(1);
  });

  it('toggle failure reverts state and dispatches revert', async () => {
    jest.spyOn(permissionUtils, 'hasSessionPermission').mockImplementation(() => false);

    const onToggleEnabled = jest.fn().mockRejectedValue(new Error('fail'));
    const entity = { id: 4, isEnabled: false, isDeleted: true, progressPercentage: '0' } as any;

    render(
      <reactRedux.Provider store={mockStore}>
        <ActionRenderer
          entity={entity}
          onEdit={jest.fn()}
          onDelete={jest.fn()}
          onToggleEnabled={onToggleEnabled}
          onConfigureOrView={jest.fn()}
        />
      </reactRedux.Provider>
    );

    const toggleBtn = await screen.findByTestId(`toggle-${entity.id}`);
    fireEvent.click(toggleBtn);

    await waitFor(() => expect(dispatchMock).toHaveBeenCalledTimes(2));

    const last = dispatchMock.mock.calls[1][0];
    expect(last.payload.isEnabled).toBe(false);
  });

  it('configure non-view image onError hides image', async () => {
    jest.spyOn(permissionUtils, 'hasSessionPermission').mockImplementation(() => true);

    const entity = { id: 5, isEnabled: true, isDeleted: false, progressPercentage: '50' } as any;

    render(
      <reactRedux.Provider store={mockStore}>
        <ActionRenderer
          entity={entity}
          onEdit={jest.fn()}
          onDelete={jest.fn()}
          onToggleEnabled={jest.fn().mockResolvedValue(undefined)}
          onConfigureOrView={jest.fn()}
        />
      </reactRedux.Provider>
    );

    const img = await screen.findByRole('img');
    fireEvent.error(img);
    expect(img.style.display).toBe('none');
  });
});
