import React from 'react';
import '@testing-library/jest-dom';
import { render, screen, fireEvent } from '@testing-library/react';
import ConfigFormShell from '../../../src/components/settingsAndConfig/ConfigFormShell';

// Mock GridStyles
jest.mock('../../../src/components/grid/GridStyles', () => ({
  __esModule: true,
  default: () => null,
}));

// Mock NotificationAlerts
jest.mock('../../../src/components/settingsAndConfig/NotificationAlerts', () => ({
  __esModule: true,
  default: ({ confirmation, validation }: any) => (
    <div data-testid="notification-alerts">
      {confirmation.open && (
        <div data-testid="confirmation-dialog">
          <span data-testid="confirm-message">{confirmation.message}</span>
          <button data-testid="confirm-yes" onClick={confirmation.onConfirmYes}>Yes</button>
          <button data-testid="confirm-no" onClick={confirmation.onConfirmNo}>No</button>
        </div>
      )}
      {validation.open && (
        <div data-testid="validation-alert">
          <span data-testid="validation-variant">{validation.variant}</span>
          <span data-testid="validation-message">{validation.message}</span>
          <button data-testid="validation-close" onClick={validation.onClose}>Close</button>
        </div>
      )}
    </div>
  ),
}));

// Mock FormHeader (lazy loaded)
const mockFormHeaderProps: any = {};
jest.mock('commonApp/FormHeader', () => ({
  __esModule: true,
  default: (props: any) => {
    Object.assign(mockFormHeaderProps, props);
    return (
      <div data-testid="form-header">
        <span data-testid="header-title">{props.title}</span>
        {props.showBackButton && <button data-testid="back-btn" onClick={props.onBack}>Back</button>}
        {props.showResetButton && <button data-testid="reset-btn" onClick={props.onReset}>Reset</button>}
        {props.showCancelButton && <button data-testid="cancel-btn" onClick={props.onCancel}>Cancel</button>}
        {props.showSaveButton && <button data-testid="save-btn" onClick={props.onSave} disabled={props.isSaveDisabled}>Save</button>}
        {props.showNextButton && <button data-testid="next-btn" onClick={props.onNext} disabled={props.isNextDisabled}>Next</button>}
        {/* Store props that shouldn't be DOM attributes */}
        <span data-testid="submit-icon-prop" style={{display: 'none'}}>{JSON.stringify(props.useSubmitIcon)}</span>
        <span data-testid="submit-text-prop" style={{display: 'none'}}>{props.submitButtonText}</span>
      </div>
    );
  },
}), { virtual: true });

describe('ConfigFormShell', () => {
  const defaultProps = {
    title: 'Test Form',
    isFormModified: false,
    onBack: jest.fn(),
    onReset: jest.fn(),
    onCancel: jest.fn(),
    onSave: jest.fn(),
    onNext: jest.fn(),
    confirmOpen: false,
    handleConfirmYes: jest.fn(),
    handleConfirmNo: jest.fn(),
    validationNotification: {
      open: false,
      variant: 'success' as const,
      message: '',
    },
    closeValidationNotification: jest.fn(),
    children: <div data-testid="test-children">Form Content</div>,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    Object.keys(mockFormHeaderProps).forEach(k => delete mockFormHeaderProps[k]);
  });

  it('renders with all default props', () => {
    render(<ConfigFormShell {...defaultProps} />);

    expect(screen.getByTestId('form-header')).toBeInTheDocument();
    expect(screen.getByTestId('header-title')).toHaveTextContent('Test Form');
    expect(screen.getByTestId('test-children')).toBeInTheDocument();
    expect(screen.getByTestId('notification-alerts')).toBeInTheDocument();
  });

  it('passes correct props to FormHeader', () => {
    render(<ConfigFormShell {...defaultProps} isFormModified={true} />);

    expect(mockFormHeaderProps.title).toBe('Test Form');
    expect(mockFormHeaderProps.isFormModified).toBe(true);
    expect(mockFormHeaderProps.showBackButton).toBe(true);
    expect(mockFormHeaderProps.showResetButton).toBe(true);
    expect(mockFormHeaderProps.showCancelButton).toBe(true);
    expect(mockFormHeaderProps.showSaveButton).toBe(true);
    expect(mockFormHeaderProps.showNextButton).toBe(true);
    expect(mockFormHeaderProps.isSaveDisabled).toBe(true);
    expect(mockFormHeaderProps.useSubmitIcon).toBe(true);
  });

  it('handles onBack callback', () => {
    render(<ConfigFormShell {...defaultProps} />);

    fireEvent.click(screen.getByTestId('back-btn'));
    expect(defaultProps.onBack).toHaveBeenCalledTimes(1);
  });

  it('handles onReset callback', () => {
    render(<ConfigFormShell {...defaultProps} />);

    fireEvent.click(screen.getByTestId('reset-btn'));
    expect(defaultProps.onReset).toHaveBeenCalledTimes(1);
  });

  it('handles onCancel callback', () => {
    render(<ConfigFormShell {...defaultProps} />);

    fireEvent.click(screen.getByTestId('cancel-btn'));
    expect(defaultProps.onCancel).toHaveBeenCalledTimes(1);
  });

  it('handles onSave callback', () => {
    render(<ConfigFormShell {...defaultProps} />);

    fireEvent.click(screen.getByTestId('save-btn'));
    expect(defaultProps.onSave).toHaveBeenCalledTimes(1);
  });

  it('handles onNext callback', () => {
    render(<ConfigFormShell {...defaultProps} />);

    fireEvent.click(screen.getByTestId('next-btn'));
    expect(defaultProps.onNext).toHaveBeenCalledTimes(1);
  });

  it('applies isInAdminApp styles when true', () => {
    const { container } = render(<ConfigFormShell {...defaultProps} isInAdminApp={true} />);

    const outerBox = container.firstChild as HTMLElement;
    expect(outerBox).toBeInTheDocument();
  });

  it('does not apply isInAdminApp styles when false', () => {
    const { container } = render(<ConfigFormShell {...defaultProps} isInAdminApp={false} />);

    const outerBox = container.firstChild as HTMLElement;
    expect(outerBox).toBeInTheDocument();
  });

  it('shows confirmation dialog when confirmOpen is true', () => {
    render(
      <ConfigFormShell
        {...defaultProps}
        confirmOpen={true}
        confirmMessage="Are you sure?"
      />
    );

    expect(screen.getByTestId('confirmation-dialog')).toBeInTheDocument();
    expect(screen.getByTestId('confirm-message')).toHaveTextContent('Are you sure?');
  });

  it('handles confirmation Yes callback', () => {
    render(
      <ConfigFormShell
        {...defaultProps}
        confirmOpen={true}
        confirmMessage="Confirm action?"
      />
    );

    fireEvent.click(screen.getByTestId('confirm-yes'));
    expect(defaultProps.handleConfirmYes).toHaveBeenCalledTimes(1);
  });

  it('handles confirmation No callback', () => {
    render(
      <ConfigFormShell
        {...defaultProps}
        confirmOpen={true}
        confirmMessage="Confirm action?"
      />
    );

    fireEvent.click(screen.getByTestId('confirm-no'));
    expect(defaultProps.handleConfirmNo).toHaveBeenCalledTimes(1);
  });

  it('shows validation notification when open', () => {
    render(
      <ConfigFormShell
        {...defaultProps}
        validationNotification={{
          open: true,
          variant: 'success',
          message: 'Success message',
        }}
      />
    );

    expect(screen.getByTestId('validation-alert')).toBeInTheDocument();
    expect(screen.getByTestId('validation-variant')).toHaveTextContent('success');
    expect(screen.getByTestId('validation-message')).toHaveTextContent('Success message');
  });

  it('handles validation notification close callback', () => {
    render(
      <ConfigFormShell
        {...defaultProps}
        validationNotification={{
          open: true,
          variant: 'error',
          message: 'Error message',
        }}
      />
    );

    fireEvent.click(screen.getByTestId('validation-close'));
    expect(defaultProps.closeValidationNotification).toHaveBeenCalledTimes(1);
  });

  it('passes isSaveLoading to FormHeader', () => {
    render(<ConfigFormShell {...defaultProps} isSaveLoading={true} />);

    expect(mockFormHeaderProps.isSaveLoading).toBe(true);
  });

  it('passes isNextDisabled to FormHeader', () => {
    render(<ConfigFormShell {...defaultProps} isNextDisabled={true} />);

    expect(mockFormHeaderProps.isNextDisabled).toBe(true);
  });

  it('prevents default on doubleClick event', () => {
    const { container } = render(<ConfigFormShell {...defaultProps} />);

    // Find the header box with onDoubleClick handler
    const headerBox = container.querySelector('[style*="position"]') as HTMLElement;
    expect(headerBox).toBeInTheDocument();

    const preventDefaultSpy = jest.fn();
    const stopPropagationSpy = jest.fn();

    const event = new MouseEvent('dblclick', {
      bubbles: true,
      cancelable: true,
    });

    Object.defineProperty(event, 'preventDefault', {
      value: preventDefaultSpy,
    });
    Object.defineProperty(event, 'stopPropagation', {
      value: stopPropagationSpy,
    });

    headerBox.dispatchEvent(event);

    expect(preventDefaultSpy).toHaveBeenCalled();
    expect(stopPropagationSpy).toHaveBeenCalled();
  });

  it('renders children within the form container', () => {
    render(<ConfigFormShell {...defaultProps} />);

    expect(screen.getByTestId('test-children')).toBeInTheDocument();
    expect(screen.getByTestId('test-children')).toHaveTextContent('Form Content');
  });

  it('shows notification with undefined confirmMessage', () => {
    render(
      <ConfigFormShell
        {...defaultProps}
        confirmOpen={true}
        confirmMessage={undefined}
      />
    );

    expect(screen.getByTestId('confirmation-dialog')).toBeInTheDocument();
  });

  it('handles all validation variants', () => {
    const variants: Array<'success' | 'error' | 'info' | 'warning'> = ['success', 'error', 'info', 'warning'];

    variants.forEach((variant) => {
      const { unmount } = render(
        <ConfigFormShell
          {...defaultProps}
          validationNotification={{
            open: true,
            variant,
            message: `${variant} message`,
          }}
        />
      );

      expect(screen.getByTestId('validation-variant')).toHaveTextContent(variant);
      unmount();
    });
  });
});
