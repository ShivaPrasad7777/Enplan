import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';

// Mock the lazy-loaded commonApp/IconWithTooltip module so React.lazy resolves
jest.mock('commonApp/IconWithTooltip', () => ({
  __esModule: true,
  default: ({ title, description, placement, enterDelay, leaveDelay, icon }: any) => (
    <div data-testid="mock-icon-tooltip" data-title={typeof title === 'string' ? title : ''}>
      {icon}
    </div>
  ),
}));

// Mock TOOLTIP_CONFIG
jest.mock('../../../src/constants/tooltipStyles', () => ({
  TOOLTIP_CONFIG: {
    slotProps: {
      tooltip: {
        sx: {
          fontSize: '12px'
        }
      }
    }
  }
}));

import FormFieldWithTooltip from '../../../src/components/ProcessGroupBox/FormFieldWithTooltip';

describe('FormFieldWithTooltip', () => {
  const defaultProps = {
    htmlFor: 'test-field',
    label: 'Test Label',
    tooltipTitle: 'Tooltip information',
    children: <input id="test-field" />
  };

  it('should render label with tooltip', () => {
    render(<FormFieldWithTooltip {...defaultProps} />);
    
    expect(screen.getByText('Test Label')).toBeInTheDocument();
    expect(screen.getByLabelText('Test Label')).toBeInTheDocument();
  });

  it('should render children', () => {
    render(<FormFieldWithTooltip {...defaultProps} />);
    
    const input = screen.getByLabelText('Test Label');
    expect(input).toBeInTheDocument();
  });

  it('should have correct htmlFor attribute', () => {
    render(<FormFieldWithTooltip {...defaultProps} />);
    
    const label = screen.getByText('Test Label');
    expect(label).toHaveAttribute('for', 'test-field');
  });

  it('should render tooltip icon', () => {
    const { container } = render(<FormFieldWithTooltip {...defaultProps} />);

    // The IconWithTooltip is mocked to render a wrapper with data-testid
    expect(screen.getByTestId('mock-icon-tooltip')).toBeInTheDocument();
    // Also ensure the inner button exists
    const btn = container.querySelector('button');
    expect(btn).toBeInTheDocument();
  });

  it('should apply correct margin bottom to container', () => {
    const { container } = render(<FormFieldWithTooltip {...defaultProps} />);
    
    const box = container.firstChild as HTMLElement;
    expect(box).toHaveStyle({ marginBottom: '24px' });
  });
});

