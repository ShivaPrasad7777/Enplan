import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import '@testing-library/jest-dom';
import CopyableField from '../../../src/components/common/CopyableField';

// Mock MUI components
jest.mock('@mui/material', () => ({
  Box: ({ children, className, sx, ...props }: any) => (
    <div className={className} style={sx} {...props}>
      {children}
    </div>
  ),
  Typography: ({ children, variant, className, sx, ...props }: any) => (
    <div data-variant={variant} className={className} style={sx} {...props}>
      {children}
    </div>
  ),
  IconButton: ({ children, onClick, size, 'aria-label': ariaLabel, ...props }: any) => (
    <button onClick={onClick} data-size={size} aria-label={ariaLabel} {...props}>
      {children}
    </button>
  ),
  Tooltip: ({ children, title }: any) => (
    <div title={title}>
      {children}
    </div>
  ),
}));

// Mock Carbon icons
jest.mock('@carbon/icons-react', () => ({
  Checkmark: ({ size, style }: any) => (
    <svg data-testid="checkmark-icon" width={size} height={size} style={style} />
  ),
  Copy: ({ size }: any) => (
    <svg data-testid="copy-icon" width={size} height={size} />
  ),
}));

// Mock clipboard API
const mockWriteText = jest.fn();
Object.defineProperty(navigator, 'clipboard', {
  value: {
    writeText: mockWriteText,
  },
  writable: true,
  configurable: true,
});

describe('CopyableField', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
    mockWriteText.mockResolvedValue(undefined);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  describe('Rendering', () => {
    it('should render label and value', () => {
      render(<CopyableField label="Test Label" value="Test Value" />);
      expect(screen.getByText('Test Label')).toBeInTheDocument();
      expect(screen.getByText('Test Value')).toBeInTheDocument();
    });

    it('should render with default width', () => {
      const { container } = render(<CopyableField label="Test Label" value="Test Value" />);
      const field = container.querySelector('.read-only-field');
      expect(field).toBeInTheDocument();
    });

    it('should render with custom width', () => {
      const { container } = render(<CopyableField label="Test Label" value="Test Value" width="200px" />);
      const field = container.querySelector('.read-only-field');
      expect(field).toHaveStyle({ width: '200px' });
    });

    it('should display "-" when value is empty', () => {
      render(<CopyableField label="Test Label" value="" />);
      expect(screen.getByText('-')).toBeInTheDocument();
    });

    it('should display copy icon initially', () => {
      render(<CopyableField label="Test Label" value="Test Value" />);
      expect(screen.getByTestId('copy-icon')).toBeInTheDocument();
      expect(screen.queryByTestId('checkmark-icon')).not.toBeInTheDocument();
    });
  });

  describe('Copy functionality with Clipboard API', () => {
    it('should copy value to clipboard when copy button is clicked', async () => {
      render(<CopyableField label="Test Label" value="Test Value" />);
      const copyButton = screen.getByLabelText('Copy Test Label');
      
      fireEvent.click(copyButton);

      await waitFor(() => {
        expect(mockWriteText).toHaveBeenCalledWith('Test Value');
      });
    });

    it('should show checkmark icon after copying', async () => {
      render(<CopyableField label="Test Label" value="Test Value" />);
      const copyButton = screen.getByLabelText('Copy Test Label');
      
      fireEvent.click(copyButton);

      await waitFor(() => {
        expect(screen.getByTestId('checkmark-icon')).toBeInTheDocument();
        expect(screen.queryByTestId('copy-icon')).not.toBeInTheDocument();
      });
    });

    it('should revert to copy icon after timeout', async () => {
      render(<CopyableField label="Test Label" value="Test Value" copyTimeoutMs={1000} />);
      const copyButton = screen.getByLabelText('Copy Test Label');
      
      fireEvent.click(copyButton);

      await waitFor(() => {
        expect(screen.getByTestId('checkmark-icon')).toBeInTheDocument();
      });

      act(() => {
        jest.advanceTimersByTime(1000);
      });

      await waitFor(() => {
        expect(screen.getByTestId('copy-icon')).toBeInTheDocument();
        expect(screen.queryByTestId('checkmark-icon')).not.toBeInTheDocument();
      });
    });

    it('should use default timeout of 2000ms', async () => {
      render(<CopyableField label="Test Label" value="Test Value" />);
      const copyButton = screen.getByLabelText('Copy Test Label');
      
      fireEvent.click(copyButton);

      await waitFor(() => {
        expect(screen.getByTestId('checkmark-icon')).toBeInTheDocument();
      });

      act(() => {
        jest.advanceTimersByTime(2000);
      });

      await waitFor(() => {
        expect(screen.getByTestId('copy-icon')).toBeInTheDocument();
      });
    });

    it('should not copy when value is empty', async () => {
      render(<CopyableField label="Test Label" value="" />);
      const copyButton = screen.getByLabelText('Copy Test Label');
      
      fireEvent.click(copyButton);

      await waitFor(() => {
        expect(mockWriteText).not.toHaveBeenCalled();
      });
    });
  });

  describe('Copy functionality with fallback (execCommand)', () => {
    beforeEach(() => {
      // Mock navigator.clipboard to be undefined
      Object.defineProperty(navigator, 'clipboard', {
        value: undefined,
        writable: true,
        configurable: true,
      });

      // Mock document.execCommand
      document.execCommand = jest.fn().mockReturnValue(true);
      
      // Mock createElement and DOM methods
      const mockTextarea = {
        value: '',
        style: {},
        select: jest.fn(),
      };
      
      document.createElement = jest.fn().mockReturnValue(mockTextarea);
      document.body.appendChild = jest.fn();
      document.body.removeChild = jest.fn();
    });

    it('should use execCommand fallback when clipboard API is not available', async () => {
      render(<CopyableField label="Test Label" value="Test Value" />);
      const copyButton = screen.getByLabelText('Copy Test Label');
      
      fireEvent.click(copyButton);

      await waitFor(() => {
        expect(document.createElement).toHaveBeenCalledWith('textarea');
        expect(document.execCommand).toHaveBeenCalledWith('copy');
      });
    });

    it('should show checkmark after fallback copy', async () => {
      render(<CopyableField label="Test Label" value="Test Value" />);
      const copyButton = screen.getByLabelText('Copy Test Label');
      
      fireEvent.click(copyButton);

      await waitFor(() => {
        expect(screen.getByTestId('checkmark-icon')).toBeInTheDocument();
      });
    });

    it('should handle execCommand error gracefully', async () => {
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
      document.execCommand = jest.fn().mockReturnValue(false);
      
      render(<CopyableField label="Test Label" value="Test Value" />);
      const copyButton = screen.getByLabelText('Copy Test Label');
      
      fireEvent.click(copyButton);

      await waitFor(() => {
        // Should not show checkmark on error
        expect(screen.queryByTestId('checkmark-icon')).not.toBeInTheDocument();
      });

      consoleErrorSpy.mockRestore();
    });
  });

  describe('Error handling', () => {
    it('should handle clipboard API error and use fallback', async () => {
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
      
      // Mock clipboard to throw error
      mockWriteText.mockRejectedValue(new Error('Clipboard error'));
      
      // Mock execCommand fallback
      document.execCommand = jest.fn().mockReturnValue(true);
      const mockTextarea = {
        value: '',
        style: {},
        select: jest.fn(),
      };
      document.createElement = jest.fn().mockReturnValue(mockTextarea);
      document.body.appendChild = jest.fn();
      document.body.removeChild = jest.fn();

      render(<CopyableField label="Test Label" value="Test Value" />);
      const copyButton = screen.getByLabelText('Copy Test Label');
      
      fireEvent.click(copyButton);

      await waitFor(() => {
        expect(document.execCommand).toHaveBeenCalledWith('copy');
      });

      consoleErrorSpy.mockRestore();
    });
  });

  describe('Tooltip', () => {
    it('should show "Copy" tooltip initially', () => {
      render(<CopyableField label="Test Label" value="Test Value" />);
      const tooltip = screen.getByTitle('Copy');
      expect(tooltip).toBeInTheDocument();
    });

    it('should show "Copied" tooltip after copying', async () => {
      render(<CopyableField label="Test Label" value="Test Value" />);
      const copyButton = screen.getByLabelText('Copy Test Label');
      
      fireEvent.click(copyButton);

      await waitFor(() => {
        const tooltip = screen.getByTitle('Copied');
        expect(tooltip).toBeInTheDocument();
      });
    });
  });
});

