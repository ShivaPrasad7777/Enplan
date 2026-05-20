/**
 * Tests for PermissionTableComponents
 */
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import {
  CustomSortIcon,
  DisabledIconButton,
  getEmptyCellStyles,
  EmptyCell,
  getResetButtonStyles,
  ResetButton,
  DuplicateButton
} from '../../../src/components/shared/PermissionTableComponents';

// Mock dependencies
jest.mock('commonApp/CustomTooltip', () => {
  return function MockCustomTooltip({ children, title }: any) {
    return <div data-testid="tooltip" title={title}>{children}</div>;
  };
});

jest.mock('@carbon/icons-react', () => ({
  ResetAlt: ({ size }: any) => <div data-testid="reset-icon">Reset Icon {size}</div>,
  Replicate: ({ size, color, style }: any) => <div data-testid="replicate-icon">Replicate Icon</div>,
  Search: ({ size }: any) => <div data-testid="search-icon">Search Icon {size}</div>,
  Filter: ({ size }: any) => <div data-testid="filter-icon">Filter Icon {size}</div>
}));

jest.mock('../../../src/components/userManagement/PermissionTableConstants', () => ({
  getButtonStyles: () => ({ padding: '4px' }),
  getFlexContainerStyles: () => ({ display: 'flex', gap: '4px' }),
  getDividerStyles: () => ({ width: '1px', height: '24px', backgroundColor: '#e0e0e0' })
}));

jest.mock('../../../src/components/userManagement/CommonButton', () => {
  return function MockCommonButton({ children, onClick, disabled, backgroundColor }: any) {
    return (
      <button onClick={onClick} disabled={disabled} data-testid="common-button" style={{ backgroundColor }}>
        {children}
      </button>
    );
  };
});

jest.mock('../../../src/components/userManagement/CommonTextSpan', () => {
  return function MockCommonTextSpan({ children, color }: any) {
    return <span data-testid="common-text-span" style={{ color }}>{children}</span>;
  };
});

// Mock ActionButton to render a DOM button and forward ref so tests can access it
jest.mock('commonApp/ActionButton', () => {
  const React = require('react');
  return React.forwardRef(({ icon, onClick, disabled, sx }: any, ref: any) => (
    <button ref={ref} data-testid="composer-button-reset" onClick={onClick} disabled={disabled} style={sx}>
      {icon || <span data-testid="icon-mock">icon</span>}
    </button>
  ));
});

// Mock ButtonComposer to expose the composed buttons so tests can assert
jest.mock('commonApp/ButtonComposer', () => {
  return function MockButtonComposer({ buttons }: any) {
    return (
      <div>
        {Array.isArray(buttons) && buttons.map((b: any) => (
          <button
            key={b.id}
            data-testid={`composer-button-${b.id}`}
            onClick={() => { if (!b.disabled && b.onClick) b.onClick(); }}
            disabled={b.disabled}
            style={b.sx}
          >
            {b.icon}
            {b.text}
          </button>
        ))}
      </div>
    );
  };
});

describe('PermissionTableComponents', () => {
  describe('CustomSortIcon', () => {
    it('should render with default size and color', () => {
      const { container } = render(<CustomSortIcon />);
      const svg = container.querySelector('svg');
      expect(svg).toBeInTheDocument();
      expect(svg).toHaveAttribute('height', '16px');
      expect(svg).toHaveAttribute('width', '16px');
      expect(svg).toHaveAttribute('fill', '#1f1f1f');
    });

    it('should render with custom size and color', () => {
      const { container } = render(<CustomSortIcon size={20} color="#ff0000" />);
      const svg = container.querySelector('svg');
      expect(svg).toHaveAttribute('height', '20px');
      expect(svg).toHaveAttribute('width', '20px');
      expect(svg).toHaveAttribute('fill', '#ff0000');
    });
  });

  describe('PermissionsActionButtons', () => {
    const PermissionsActionButtons = require('../../../src/components/shared/PermissionsActionButtons').default;

    it('renders search and filter and hides sort when showSortButton is false', () => {
      const { queryByTestId, getByTestId } = render(<PermissionsActionButtons isReadOnly={false} />);
      expect(getByTestId('composer-button-search')).toBeInTheDocument();
      expect(getByTestId('composer-button-filter')).toBeInTheDocument();
      expect(queryByTestId('composer-button-sort')).toBeNull();
    });

    it('shows sort when showSortButton and SortIcon are provided', () => {
      const MockSort = ({ size }: any) => <div data-testid="mock-sort">S{size}</div>;
      const { getByTestId } = render(<PermissionsActionButtons showSortButton={true} SortIcon={MockSort} />);
      expect(getByTestId('composer-button-sort')).toBeInTheDocument();
    });

    it('reset button enabled when hasPermissionChanges=true and calls onReset', () => {
      const onReset = jest.fn();
      const { getByTestId } = render(<PermissionsActionButtons hasPermissionChanges={true} onReset={onReset} isReadOnly={false} />);
      const resetBtn = getByTestId('composer-button-reset');
      expect(resetBtn).not.toBeDisabled();
      // style.color should reflect enabled state
      expect(resetBtn).toHaveStyle({ color: '#6c757d' });
      fireEvent.click(resetBtn);
      expect(onReset).toHaveBeenCalled();
    });

    it('reset button disabled when hasPermissionChanges=false and does not call onReset', () => {
      const onReset = jest.fn();
      const { getByTestId } = render(<PermissionsActionButtons hasPermissionChanges={false} onReset={onReset} isReadOnly={false} />);
      const resetBtn = getByTestId('composer-button-reset');
      expect(resetBtn).toBeDisabled();
      expect(resetBtn).toHaveStyle({ color: '#ccc' });
      fireEvent.click(resetBtn);
      expect(onReset).not.toHaveBeenCalled();
    });

    it('duplicate button calls onDuplicate when not read-only', () => {
      const onDuplicate = jest.fn();
      const { getByTestId } = render(<PermissionsActionButtons isReadOnly={false} onDuplicate={onDuplicate} />);
      const dup = getByTestId('composer-button-duplicate');
      expect(dup).not.toBeDisabled();
      fireEvent.click(dup);
      expect(onDuplicate).toHaveBeenCalled();
    });

    it('duplicate button disabled when read-only', () => {
      const onDuplicate = jest.fn();
      const { getByTestId } = render(<PermissionsActionButtons isReadOnly={true} onDuplicate={onDuplicate} />);
      const dup = getByTestId('composer-button-duplicate');
      expect(dup).toBeDisabled();
      // background color should reflect read-only style
      expect(dup).toHaveStyle({ backgroundColor: '#E3F2FD' });
      fireEvent.click(dup);
      expect(onDuplicate).not.toHaveBeenCalled();
    });
  });

  describe('DisabledIconButton', () => {
    it('should render disabled button when isReadOnly is true', () => {
      render(
        <DisabledIconButton
          title="Test Button"
          icon={<div>Icon</div>}
          isReadOnly={true}
        />
      );
      
      const button = screen.getByRole('button');
      expect(button).toBeDisabled();
    });

    it('should render enabled button when isReadOnly is false', () => {
      render(
        <DisabledIconButton
          title="Test Button"
          icon={<div>Icon</div>}
          isReadOnly={false}
        />
      );
      
      const button = screen.getByRole('button');
      expect(button).not.toBeDisabled();
    });

    it('should call onClick when clicked and not read-only', () => {
      const onClick = jest.fn();
      render(
        <DisabledIconButton
          title="Test Button"
          icon={<div>Icon</div>}
          onClick={onClick}
          isReadOnly={false}
        />
      );
      
      const button = screen.getByRole('button');
      fireEvent.click(button);
      expect(onClick).toHaveBeenCalled();
    });

    it('should not call onClick when read-only', () => {
      const onClick = jest.fn();
      render(
        <DisabledIconButton
          title="Test Button"
          icon={<div>Icon</div>}
          onClick={onClick}
          isReadOnly={true}
        />
      );
      
      const button = screen.getByRole('button');
      fireEvent.click(button);
      expect(onClick).not.toHaveBeenCalled();
    });
  });

  describe('getEmptyCellStyles', () => {
    it('should return correct styles', () => {
      const styles = getEmptyCellStyles();
      expect(styles).toHaveProperty('position', 'absolute');
      expect(styles).toHaveProperty('display', 'flex');
      expect(styles).toHaveProperty('backgroundColor', '#ffffff');
    });
  });

  describe('EmptyCell', () => {
    it('should render with children', () => {
      render(
        <EmptyCell>
          <div>Test Content</div>
        </EmptyCell>
      );
      
      expect(screen.getByText('Test Content')).toBeInTheDocument();
    });

    it('should render without children', () => {
      const { container } = render(<EmptyCell />);
      const box = container.querySelector('div');
      expect(box).toBeInTheDocument();
    });
  });

  describe('getResetButtonStyles', () => {
    it('should return styles for enabled state', () => {
      const styles = getResetButtonStyles(true);
      expect(styles.color).toBe('#6c757d');
      expect(styles.cursor).toBe('pointer');
    });

    it('should return styles for disabled state', () => {
      const styles = getResetButtonStyles(false);
      expect(styles.color).toBe('#ccc');
      expect(styles.cursor).toBe('not-allowed');
    });
  });

  describe('ResetButton', () => {
    it('should render disabled button when isReadOnly is true', () => {
      render(
        <ResetButton
          hasPermissionChanges={true}
          onReset={jest.fn()}
          isReadOnly={true}
        />
      );
      
      expect(screen.getByTestId('reset-icon')).toBeInTheDocument();
    });

    it('should render enabled button when hasPermissionChanges is true and not read-only', () => {
      const onReset = jest.fn();
      render(
        <ResetButton
          hasPermissionChanges={true}
          onReset={onReset}
          isReadOnly={false}
        />
      );
      
      const button = screen.getByRole('button');
      expect(button).not.toBeDisabled();
      
      fireEvent.click(button);
      expect(onReset).toHaveBeenCalled();
    });

    it('should render disabled button when hasPermissionChanges is false', () => {
      render(
        <ResetButton
          hasPermissionChanges={false}
          onReset={jest.fn()}
          isReadOnly={false}
        />
      );
      
      const button = screen.getByRole('button');
      expect(button).toBeDisabled();
    });

    it('should not call onReset when disabled', () => {
      const onReset = jest.fn();
      render(
        <ResetButton
          hasPermissionChanges={false}
          onReset={onReset}
          isReadOnly={false}
        />
      );
      
      const button = screen.getByRole('button');
      fireEvent.click(button);
      expect(onReset).not.toHaveBeenCalled();
    });
  });

  describe('DuplicateButton', () => {
    it('should render enabled button when not read-only', () => {
      const onDuplicateClick = jest.fn();
      render(
        <DuplicateButton
          isReadOnly={false}
          onDuplicateClick={onDuplicateClick}
        />
      );
      
      const button = screen.getByTestId('common-button');
      expect(button).not.toBeDisabled();
      
      fireEvent.click(button);
      expect(onDuplicateClick).toHaveBeenCalled();
    });

    it('should render disabled button when read-only', () => {
      render(
        <DuplicateButton
          isReadOnly={true}
          onDuplicateClick={jest.fn()}
        />
      );
      
      const button = screen.getByTestId('common-button');
      expect(button).toBeDisabled();
    });

    it('should log to console when onDuplicateClick is not provided', () => {
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
      render(
        <DuplicateButton
          isReadOnly={false}
        />
      );
      
      const button = screen.getByTestId('common-button');
      fireEvent.click(button);
      
      expect(consoleSpy).toHaveBeenCalledWith('Duplicate permissions - handler not provided');
      consoleSpy.mockRestore();
    });

    it('should render with correct background colors', () => {
      const { rerender } = render(
        <DuplicateButton
          isReadOnly={false}
          onDuplicateClick={jest.fn()}
        />
      );
      
      let button = screen.getByTestId('common-button');
      expect(button).toHaveStyle({ backgroundColor: 'rgba(0, 111, 230, 1)' });
      
      rerender(
        <DuplicateButton
          isReadOnly={true}
          onDuplicateClick={jest.fn()}
        />
      );
      
      button = screen.getByTestId('common-button');
      expect(button).toHaveStyle({ backgroundColor: '#E3F2FD' });
    });

    it('exposes resetApiRef.clickIgnoreDisabled and calls onReset even when hasPermissionChanges is false', () => {
      const PermissionsActionButtons = require('../../../src/components/shared/PermissionsActionButtons').default;
      const onReset = jest.fn();
      const resetApiRef = React.createRef<any>();
      render(<PermissionsActionButtons hasPermissionChanges={false} onReset={onReset} isReadOnly={false} resetApiRef={resetApiRef} />);
      // api should be exposed
      expect(resetApiRef.current).toBeDefined();
      // should call onReset with preserveOpen argument
      resetApiRef.current.clickIgnoreDisabled(true);
      expect(onReset).toHaveBeenCalledWith(true);
    });

    it('imperative API triggers DOM click via forwarded ref', () => {
      const PermissionsActionButtons = require('../../../src/components/shared/PermissionsActionButtons').default;
      const onReset = jest.fn();
      const resetApiRef = React.createRef<any>();
      render(<PermissionsActionButtons hasPermissionChanges={false} onReset={onReset} isReadOnly={false} resetApiRef={resetApiRef} />);

      // api should be exposed and DOM button should exist (mocked ActionButton)
      expect(resetApiRef.current).toBeDefined();
      const btn = screen.getByTestId('composer-button-reset');
      expect(btn).toBeDisabled();

      // calling the imperative API should call onReset with preserveOpen
      resetApiRef.current.clickIgnoreDisabled(true);
      expect(onReset).toHaveBeenCalledWith(true);
    });
  });
});

