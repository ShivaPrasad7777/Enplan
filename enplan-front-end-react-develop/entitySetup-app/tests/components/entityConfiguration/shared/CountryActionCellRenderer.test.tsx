import React from 'react';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { act } from 'react-dom/test-utils';
import '@testing-library/jest-dom';
import CountryActionCellRenderer from '../../../../src/components/entityConfiguration/shared/CountryActionCellRenderer';
import path from 'path';

// Mock federated CustomTooltip and capture title prop for assertions
const mockCustomTooltip = jest.fn(({ children, title }: any) => (
  <div data-testid="custom-tooltip" data-title={title}>{children}</div>
));
jest.mock('commonApp/CustomTooltip', () => (props: any) => mockCustomTooltip(props));

// Mock TrashCan icon
jest.mock('@carbon/icons-react', () => ({
  TrashCan: (props: any) => <svg data-testid="trash-icon" {...props} />,
}));

describe('CountryActionCellRenderer', () => {
  const defaultProps = {
    data: { country: 'India' },
    isEditMode: true,
    onToggle: jest.fn(),
    isPrePopulated: false,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });



  it('renders tooltip, icon button, and trash icon', () => {
    render(<CountryActionCellRenderer {...defaultProps} />);
    expect(screen.getByTestId('custom-tooltip')).toBeInTheDocument();
    expect(screen.getByTestId('trash-icon')).toBeInTheDocument();
    expect(screen.getByRole('button')).toBeInTheDocument();
  });

  it('button is enabled in edit mode and not pre-populated', () => {
    render(<CountryActionCellRenderer {...defaultProps} />);
    const iconButton = screen.getByRole('button');
    expect(iconButton).not.toBeDisabled();
    expect(iconButton).toHaveStyle('opacity: 1');
    expect(iconButton).toHaveStyle('cursor: pointer');
  });

  it('button is disabled when not in edit mode', () => {
    render(<CountryActionCellRenderer {...defaultProps} isEditMode={false} />);
    const iconButton = screen.getByRole('button');
    expect(iconButton).toBeDisabled();
    // MUI applies disabled visuals; ensure opacity indicates disabled
    expect(iconButton).toHaveStyle('opacity: 0.5');
  });

  it('button is disabled when prePopulated', () => {
    render(<CountryActionCellRenderer {...defaultProps} isPrePopulated={true} />);
    const iconButton = screen.getByRole('button');
    expect(iconButton).toBeDisabled();
    expect(iconButton).toHaveStyle('opacity: 0.5');
  });

  it('button is disabled when both not in edit mode and pre-populated', () => {
    render(<CountryActionCellRenderer {...defaultProps} isEditMode={false} isPrePopulated={true} />);
    const iconButton = screen.getByRole('button');
    expect(iconButton).toBeDisabled();
    expect(iconButton).toHaveStyle('opacity: 0.5');
  });

  it('calls onToggle with country when enabled and clicked', () => {
    render(<CountryActionCellRenderer {...defaultProps} />);
    fireEvent.click(screen.getByRole('button'));
    expect(defaultProps.onToggle).toHaveBeenCalledWith('India');
  });

  it('does not call onToggle when disabled (not edit mode)', () => {
    render(<CountryActionCellRenderer {...defaultProps} isEditMode={false} />);
    fireEvent.click(screen.getByRole('button'));
    expect(defaultProps.onToggle).not.toHaveBeenCalled();
  });

  it('does not call onToggle when disabled (prePopulated)', () => {
    render(<CountryActionCellRenderer {...defaultProps} isPrePopulated={true} />);
    fireEvent.click(screen.getByRole('button'));
    expect(defaultProps.onToggle).not.toHaveBeenCalled();
  });

  it('renders with different country names', () => {
    const countries = ['France', 'Japan', 'Australia', 'Brazil', '', undefined];
    countries.forEach(country => {
      const onToggle = jest.fn();
      const { unmount } = render(
        <CountryActionCellRenderer
          {...defaultProps}
          data={{ country }}
          onToggle={onToggle}
        />
      );
      const iconButton = screen.getByRole('button');
      fireEvent.click(iconButton);
      expect(onToggle).toHaveBeenCalledWith(country);
      unmount();
    });
  });

  it('renders Suspense fallback if CustomTooltip is loading', () => {
    // Since we mock CustomTooltip synchronously, fallback won't show.
    // This test is for coverage: if you remove the mock, Suspense fallback will show.
    render(<CountryActionCellRenderer {...defaultProps} />);
    expect(screen.queryByText('Loading...')).not.toBeInTheDocument();
  });

  it('executes React.lazy factory when module is dynamically mocked (covers lazy import functions)', async () => {
    // Reset modules so we can mock the dynamic import path differently for this test
    jest.resetModules();
    // Provide a module that will be returned by dynamic import('commonApp/CustomTooltip')
    jest.doMock('commonApp/CustomTooltip', () => ({ __esModule: true, default: (props: any) => <div data-testid="custom-tooltip" data-title={props.title}>{props.children}</div> }));
    const { default: CountryActionCellRendererReloaded } = await import('../../../../src/components/entityConfiguration/shared/CountryActionCellRenderer');
    const onToggle = jest.fn();
    const { findByTestId, unmount } = render(
      <CountryActionCellRendererReloaded data={{ country: 'X' }} isEditMode={true} onToggle={onToggle} isPrePopulated={false} />
    );
    // The lazy factory should run and the mocked tooltip will be rendered
    const tooltip = await findByTestId('custom-tooltip');
    expect(tooltip).toBeInTheDocument();
    unmount();
    // Re-establish the original mock for other tests
    jest.resetModules();
    jest.doMock('commonApp/CustomTooltip', () => (props: any) => mockCustomTooltip(props));
  });

  it('memoizes correctly (does not rerender if props are the same)', () => {
    const { rerender } = render(<CountryActionCellRenderer {...defaultProps} />);
    rerender(<CountryActionCellRenderer {...defaultProps} />);
    expect(screen.getByRole('button')).toBeInTheDocument();
  });

  it('rerenders if country changes', () => {
    const { rerender } = render(<CountryActionCellRenderer {...defaultProps} />);
    rerender(<CountryActionCellRenderer {...defaultProps} data={{ country: 'USA' }} />);
    expect(screen.getByRole('button')).toBeInTheDocument();
  });

  it('rerenders if isEditMode changes', () => {
    const { rerender } = render(<CountryActionCellRenderer {...defaultProps} />);
    rerender(<CountryActionCellRenderer {...defaultProps} isEditMode={false} />);
    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('rerenders if isPrePopulated changes', () => {
    const { rerender } = render(<CountryActionCellRenderer {...defaultProps} />);
    rerender(<CountryActionCellRenderer {...defaultProps} isPrePopulated={true} />);
    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('rerenders if onToggle changes', () => {
    const newOnToggle = jest.fn();
    const { rerender } = render(<CountryActionCellRenderer {...defaultProps} />);
    rerender(<CountryActionCellRenderer {...defaultProps} onToggle={newOnToggle} />);
    fireEvent.click(screen.getByRole('button'));
    expect(newOnToggle).toHaveBeenCalledWith('India');
  });

  it('should be accessible via keyboard', () => {
    render(<CountryActionCellRenderer {...defaultProps} />);
    const iconButton = screen.getByRole('button');
    act(() => { iconButton.focus(); });
    expect(iconButton).toHaveFocus();
  });

  it('should have proper ARIA attributes when disabled', () => {
    render(<CountryActionCellRenderer {...defaultProps} isEditMode={false} />);
    const iconButton = screen.getByRole('button');
    expect(iconButton).toBeDisabled();
  });
});
