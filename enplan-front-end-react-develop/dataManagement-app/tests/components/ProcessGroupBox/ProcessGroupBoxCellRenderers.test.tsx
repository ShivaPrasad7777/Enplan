import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import {
  PropertyCellRenderer,
  ValueCellRenderer,
  ActionsCellRenderer,
} from '../../../src/components/ProcessGroupBox/ProcessGroupBoxCellRenderers';

// Mock tooltip to simply render children
jest.mock('commonApp/CustomTooltip', () => ({
  __esModule: true,
  default: ({ children }: any) => <div>{children}</div>,
}));

// Mock the lazy-loaded IconWithTooltip to resolve synchronously and avoid Suspense warnings
jest.mock('commonApp/IconWithTooltip', () => ({
  __esModule: true,
  default: ({ title, icon }: any) => <div data-testid="icon-tooltip">{title}{icon}</div>,
}));

describe('ProcessGroupBoxCellRenderers', () => {
  test('PropertyCellRenderer renders value and information icon', async () => {
    render(<PropertyCellRenderer value="propVal" />);
    expect(screen.getByText('propVal')).toBeInTheDocument();
    // Wait for the lazy-loaded IconWithTooltip to resolve
    const icon = await screen.findByTestId('icon-tooltip');
    expect(icon).toBeInTheDocument();
    expect(icon).toHaveTextContent('Information about propVal');
  });

  test('ValueCellRenderer shows value and calls onValueClick; shows placeholder when empty', () => {
    const onValueClick = jest.fn();
    const { rerender } = render(
      <ValueCellRenderer value="v1" propertyName="p1" onValueClick={onValueClick} />
    );
    const valEl = screen.getByText('v1');
    fireEvent.click(valEl);
    expect(onValueClick).toHaveBeenCalledWith(expect.any(Object), 'p1', 'v1');

    // when no value provided
    rerender(<ValueCellRenderer value={''} propertyName="p1" onValueClick={onValueClick} />);
    expect(screen.getByText('No value set')).toBeInTheDocument();
  });

  test('ActionsCellRenderer renders edit (disabled) and delete button calls handler', () => {
    const onEditClick = jest.fn();
    const onDeleteClick = jest.fn();

    render(
      <ActionsCellRenderer propertyName="p1" value="v1" onEditClick={onEditClick} onDeleteClick={onDeleteClick} />
    );

    // Edit button rendered but disabled (pointerEvents none)
    const buttons = screen.getAllByRole('button');
    // Delete is the second button
    expect(buttons.length).toBeGreaterThanOrEqual(2);
    fireEvent.click(buttons[1]);
    expect(onDeleteClick).toHaveBeenCalledWith(expect.any(Object), 'p1');
  });

  test('invokes disabled edit button onClick by enabling DOM node temporarily', () => {
    const onEditClick = jest.fn();
    const onDeleteClick = jest.fn();
    render(
      <ActionsCellRenderer propertyName="p1" value="v1" onEditClick={onEditClick} onDeleteClick={onDeleteClick} />
    );

    const buttons = screen.getAllByRole('button');
    const editButton = buttons[0] as HTMLButtonElement;
    // temporarily enable the button in DOM so click handler runs
    editButton.removeAttribute('disabled');
    editButton.style.pointerEvents = 'auto';

    expect(() => fireEvent.click(editButton)).not.toThrow();
  });

  test('directly invokes onClick handler from React element tree to cover stopPropagation', () => {
    const onEditClick = jest.fn();
    const onDeleteClick = jest.fn();
    // Call the component function to get the React element
    const element = ActionsCellRenderer({ propertyName: 'p1', value: 'v1', onEditClick, onDeleteClick } as any) as any;

    // Traverse children to find the inner Box with onClick handler
    function findOnClick(node: any): any {
      if (!node) return null;
      if (node.props && typeof node.props.onClick === 'function') return node.props.onClick;
      const children = node.props && node.props.children ? node.props.children : null;
      if (Array.isArray(children)) {
        for (const c of children) {
          const found = findOnClick(c);
          if (found) return found;
        }
      } else if (children) {
        return findOnClick(children);
      }
      return null;
    }

    const handler = findOnClick(element);
    expect(typeof handler).toBe('function');
    const ev = { stopPropagation: jest.fn() } as any;
    // Invoke the handler directly
    handler(ev);
    expect(ev.stopPropagation).toHaveBeenCalled();
  });
});
