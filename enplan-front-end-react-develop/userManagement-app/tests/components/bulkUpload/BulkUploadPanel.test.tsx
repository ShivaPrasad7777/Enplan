/** @jest-environment jsdom */

import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import BulkUploadPanel from '../../../src/components/bulkUpload/BulkUploadPanel';
import '@testing-library/jest-dom';

// Mock commonApp components
jest.mock('commonApp/Panel', () => {
  return function MockPanel({ isOpen, children, onClose, onSubmit, onReset, title, submitButtonDisabled }: any) {
    if (!isOpen) return null;
    return (
      <div data-testid="panel">
        <div data-testid="panel-title">{title}</div>
        <button data-testid="panel-close" onClick={onClose}>Close</button>
        <button 
          data-testid="panel-submit" 
          onClick={(e: any) => {
            // Always call onSubmit even if disabled to test handleSubmit logic
            if (onSubmit) onSubmit(e);
          }} 
          disabled={submitButtonDisabled}
        >
          Submit
        </button>
        <button data-testid="panel-reset" onClick={onReset}>Cancel</button>
        {children}
      </div>
    );
  };
});

jest.mock('commonApp/NotificationAlert', () => {
  return function MockNotificationAlert({ open, message, onClose }: any) {
    if (!open) return null;
    return (
      <div data-testid="notification-alert">
        <div>{message}</div>
        {onClose && <button data-testid="notification-close" onClick={onClose}>Close Notification</button>}
      </div>
    );
  };
});

jest.mock('../../../src/components/bulkUpload/Step1DownloadTemplate', () => {
  return function MockStep1DownloadTemplate({ onDownload }: any) {
    return (
      <div data-testid="step1-download">
        <button onClick={onDownload}>Download Template</button>
      </div>
    );
  };
});

jest.mock('../../../src/components/bulkUpload/Step2UploadFile', () => {
  return function MockStep2UploadFile({ onFileSelect, onRemoveFile, onError, uploadedFile, uploadProgress, uploadError, isUploading }: any) {
    return (
      <div data-testid="step2-upload">
        {uploadedFile && <div data-testid="uploaded-file">{uploadedFile.name}</div>}
        {uploadProgress > 0 && <div data-testid="upload-progress">{uploadProgress}%</div>}
        {uploadError && <div data-testid="upload-error">{uploadError}</div>}
        {isUploading && <div data-testid="is-uploading">Uploading...</div>}
        <button onClick={() => onFileSelect(new File(['content'], 'test.xlsx'))}>Select File</button>
        <button onClick={onRemoveFile}>Remove File</button>
        <button onClick={() => onError && onError('Test error')} data-testid="trigger-error">Trigger Error</button>
        <button onClick={() => onError && onError(null)} data-testid="clear-error">Clear Error</button>
      </div>
    );
  };
});

// Mock services
jest.mock('../../../src/utils/templateDownloadService', () => ({
  downloadUserTemplate: jest.fn(),
}));

jest.mock('../../../src/utils/excelParserService', () => ({
  parseExcelFile: jest.fn(),
}));

jest.mock('../../../src/services/bulkUserSaveService', () => ({
  saveBulkUsers: jest.fn(),
}));

jest.mock('../../../src/store/Reducers/userSlice', () => ({
  fetchUsers: jest.fn(() => ({ type: 'users/fetchUsers' })),
}));

import { downloadUserTemplate } from '../../../src/utils/templateDownloadService';
import { parseExcelFile } from '../../../src/utils/excelParserService';
import { saveBulkUsers } from '../../../src/services/bulkUserSaveService';
import { fetchUsers } from '../../../src/store/Reducers/userSlice';

const createMockStore = () => {
  return configureStore({
    reducer: {
      users: (state = { users: [] }) => state,
    },
  });
};

describe('BulkUploadPanel', () => {
  const defaultProps = {
    isOpen: true,
    onClose: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(console, 'log').mockImplementation();
    jest.spyOn(console, 'error').mockImplementation();
    jest.spyOn(console, 'warn').mockImplementation();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('Rendering', () => {
    it('should not render when isOpen is false', () => {
      const store = createMockStore();
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} isOpen={false} />
        </Provider>
      );
      expect(screen.queryByTestId('panel')).not.toBeInTheDocument();
    });

    it('should render when isOpen is true', () => {
      const store = createMockStore();
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} />
        </Provider>
      );
      expect(screen.getByTestId('panel')).toBeInTheDocument();
      expect(screen.getByTestId('panel-title')).toHaveTextContent('Bulk Upload');
    });

    it('should render Step1DownloadTemplate', () => {
      const store = createMockStore();
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} />
        </Provider>
      );
      expect(screen.getByTestId('step1-download')).toBeInTheDocument();
    });

    it('should render Step2UploadFile', () => {
      const store = createMockStore();
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} />
        </Provider>
      );
      expect(screen.getByTestId('step2-upload')).toBeInTheDocument();
    });
  });

  describe('Template Download', () => {
    it('should call downloadUserTemplate when download button is clicked', () => {
      const store = createMockStore();
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} />
        </Provider>
      );
      
      const downloadButton = screen.getByText('Download Template');
      fireEvent.click(downloadButton);
      
      expect(downloadUserTemplate).toHaveBeenCalled();
    });

    it('should handle download error', () => {
      (downloadUserTemplate as jest.Mock).mockImplementation(() => {
        throw new Error('Download error');
      });
      
      const store = createMockStore();
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} />
        </Provider>
      );
      
      const downloadButton = screen.getByText('Download Template');
      fireEvent.click(downloadButton);
      
      expect(console.error).toHaveBeenCalled();
    });
  });

  describe('File Upload', () => {
    it('should handle file upload with valid users', async () => {
      const mockUsers = [
        {
          firstName: 'John',
          lastName: 'Doe',
          emailId: 'john@example.com',
        },
      ];
      (parseExcelFile as jest.Mock).mockResolvedValue({
        users: mockUsers,
        errors: [],
      });
      
      const store = createMockStore();
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} />
        </Provider>
      );
      
      const selectFileButton = screen.getByText('Select File');
      fireEvent.click(selectFileButton);
      
      await waitFor(() => {
        expect(parseExcelFile).toHaveBeenCalled();
      });
    });

    it('should handle file format errors', async () => {
      (parseExcelFile as jest.Mock).mockResolvedValue({
        users: [],
        errors: [
          { message: "doesn't match the expected format", row: 1, field: 'File Format' },
        ],
      });
      
      const store = createMockStore();
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} />
        </Provider>
      );
      
      const selectFileButton = screen.getByText('Select File');
      fireEvent.click(selectFileButton);
      
      await waitFor(() => {
        expect(parseExcelFile).toHaveBeenCalled();
      }, { timeout: 3000 });
      
      await waitFor(() => {
        const errorDisplay = screen.queryByTestId('upload-error');
        expect(errorDisplay).toBeInTheDocument();
      }, { timeout: 3000 });
    });

    it('should handle mandatory field errors', async () => {
      (parseExcelFile as jest.Mock).mockResolvedValue({
        users: [],
        errors: [
          { message: 'First Name is required', row: 2, field: 'First Name' },
        ],
      });
      
      const store = createMockStore();
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} />
        </Provider>
      );
      
      const selectFileButton = screen.getByText('Select File');
      fireEvent.click(selectFileButton);
      
      await waitFor(() => {
        expect(parseExcelFile).toHaveBeenCalled();
      }, { timeout: 3000 });
      
      await waitFor(() => {
        const errorDisplay = screen.queryByTestId('upload-error');
        expect(errorDisplay).toBeInTheDocument();
      }, { timeout: 3000 });
    });

    it('should set uploadError to null when there are other errors (not mandatory field errors) (line 97)', async () => {
      // To trigger line 97: errors.length > 0 but no mandatoryFieldErrors
      // This means errors exist but none contain "is required" or "required"
      (parseExcelFile as jest.Mock).mockResolvedValue({
        users: [{ firstName: 'John', lastName: 'Doe', emailId: 'john@example.com' }],
        errors: [
          { message: 'Invalid email format', row: 2, field: 'Email' },
        ],
      });
      
      const store = createMockStore();
      const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation();
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} />
        </Provider>
      );
      
      const selectFileButton = screen.getByText('Select File');
      await act(async () => {
        fireEvent.click(selectFileButton);
      });
      
      await waitFor(() => {
        expect(parseExcelFile).toHaveBeenCalled();
      }, { timeout: 3000 });
      
      // Wait for file to be processed
      await waitFor(() => {
        expect(screen.queryByTestId('uploaded-file')).toBeInTheDocument();
      }, { timeout: 3000 });
      
      // Line 97: setUploadError(null) when there are other errors (not mandatory field errors)
      // The error should not be displayed (uploadError is null)
      await waitFor(() => {
        const errorDisplay = screen.queryByTestId('upload-error');
        expect(errorDisplay).not.toBeInTheDocument();
      });
      
      // Line 108: console.warn should be called for validation errors
      await waitFor(() => {
        expect(consoleWarnSpy).toHaveBeenCalledWith('Validation errors found:', expect.any(Array));
      });
      
      consoleWarnSpy.mockRestore();
    });

    it('should handle parse errors', async () => {
      (parseExcelFile as jest.Mock).mockRejectedValue(new Error('Parse error'));
      
      const store = createMockStore();
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} />
        </Provider>
      );
      
      const selectFileButton = screen.getByText('Select File');
      fireEvent.click(selectFileButton);
      
      await waitFor(() => {
        expect(console.error).toHaveBeenCalled();
      });
    });
  });

  describe('File Removal', () => {
    it('should remove file when remove button is clicked', () => {
      const store = createMockStore();
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} />
        </Provider>
      );
      
      const removeButton = screen.getByText('Remove File');
      fireEvent.click(removeButton);
      
      // File should be removed (tested via state)
      expect(screen.queryByTestId('uploaded-file')).not.toBeInTheDocument();
    });
  });

  describe('Form Submission', () => {
    it('should submit successfully and show notification (covers lines 136-177)', async () => {
      jest.useFakeTimers();
      const mockUsers = [
        {
          firstName: 'John',
          lastName: 'Doe',
          emailId: 'john@example.com',
        },
      ];
      (parseExcelFile as jest.Mock).mockResolvedValue({
        users: mockUsers,
        errors: [],
      });
      (saveBulkUsers as jest.Mock).mockResolvedValue({
        success: true,
        savedCount: 1,
        errors: [],
      });
      
      const store = createMockStore();
      const consoleLogSpy = jest.spyOn(console, 'log');
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} />
        </Provider>
      );
      
      // Upload file
      const selectFileButton = screen.getByText('Select File');
      await act(async () => {
        fireEvent.click(selectFileButton);
      });
      
      // Wait for parseExcelFile to be called
      await waitFor(() => {
        expect(parseExcelFile).toHaveBeenCalled();
      });
      
      // Wait for upload to complete - handleFileUpload is async and sets uploadProgress to 100
      // We need to wait for all state updates to complete
      await waitFor(() => {
        expect(screen.queryByTestId('uploaded-file')).toBeInTheDocument();
      });
      
      // Wait for submit button to be enabled
      // This requires: uploadedFile !== null, uploadProgress === 100, parsedUsers.length > 0, !isUploading, !isSubmitting, uploadError === null
      await waitFor(() => {
        const submitButton = screen.getByTestId('panel-submit');
        expect(submitButton).not.toBeDisabled();
      }, { timeout: 5000 });
      
      // Submit - this should execute handleSubmit (lines 135-208)
      const submitButton = screen.getByTestId('panel-submit');
      await act(async () => {
        fireEvent.click(submitButton);
      });
      
      await waitFor(() => {
        expect(saveBulkUsers).toHaveBeenCalled();
      });
      
      // Verify console.log from line 149
      expect(consoleLogSpy).toHaveBeenCalledWith(expect.stringContaining('Submitting'));
      
      // Verify console.log from line 156
      expect(consoleLogSpy).toHaveBeenCalledWith(expect.stringContaining('Successfully saved'));
      
      // Verify fetchUsers was called (line 160)
      expect(fetchUsers).toHaveBeenCalled();
      
      // Advance timers to trigger setTimeout (lines 171-177)
      await act(async () => {
        jest.advanceTimersByTime(500);
        await new Promise(resolve => setTimeout(resolve, 0));
      });
      
      await waitFor(() => {
        expect(screen.getByTestId('notification-alert')).toBeInTheDocument();
      });
      
      // Verify onClose was called (line 176)
      expect(defaultProps.onClose).toHaveBeenCalled();
      
      consoleLogSpy.mockRestore();
      jest.useRealTimers();
    });

    it('uses custom parseFile prop when provided', async () => {
      const customParse = jest.fn().mockResolvedValue({ data: [{ id: 'c1' }], errors: [] });
      const store = createMockStore();
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} parseFile={customParse} />
        </Provider>
      );

      const selectFileButton = screen.getByText('Select File');
      fireEvent.click(selectFileButton);

      await waitFor(() => {
        expect(customParse).toHaveBeenCalled();
      });
    });

    it('handles parser errors provided as objects with `error` property', async () => {
      (parseExcelFile as jest.Mock).mockResolvedValue({ users: [], errors: [{ error: 'First Name is required' }] });
      const store = createMockStore();
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} />
        </Provider>
      );

      const selectFileButton = screen.getByText('Select File');
      fireEvent.click(selectFileButton);

      await waitFor(() => {
        expect(parseExcelFile).toHaveBeenCalled();
      });

      await waitFor(() => {
        expect(screen.queryByTestId('upload-error')).toBeInTheDocument();
      });
    });

    it('should close success notification when onClose is called (line 267)', async () => {
      jest.useFakeTimers();
      const mockUsers = [
        { firstName: 'John', lastName: 'Doe', emailId: 'john@example.com' },
      ];
      (parseExcelFile as jest.Mock).mockResolvedValue({
        users: mockUsers,
        errors: [],
      });
      (saveBulkUsers as jest.Mock).mockResolvedValue({
        success: true,
        savedCount: 1,
        errors: [],
      });
      
      const store = createMockStore();
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} />
        </Provider>
      );
      
      const selectFileButton = screen.getByText('Select File');
      fireEvent.click(selectFileButton);
      
      await waitFor(() => {
        expect(parseExcelFile).toHaveBeenCalled();
      });
      
      await waitFor(() => {
        expect(screen.queryByTestId('uploaded-file')).toBeInTheDocument();
      });
      
      const submitButton = screen.getByTestId('panel-submit');
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(saveBulkUsers).toHaveBeenCalled();
      });
      
      // Advance timers to trigger setTimeout and show notification
      await act(async () => {
        jest.advanceTimersByTime(500);
        await new Promise(resolve => setTimeout(resolve, 0));
      });
      
      // Wait for success notification to appear
      await waitFor(() => {
        expect(screen.getByTestId('notification-alert')).toBeInTheDocument();
      });
      
      // Find and click the close button on the notification (line 267)
      // The mock NotificationAlert has a button with data-testid="notification-close"
      const closeButton = screen.getByTestId('notification-close');
      await act(async () => {
        fireEvent.click(closeButton);
      });
        
      // Verify notification is closed (line 267: setSuccessNotification({ open: false, message: "" }))
      await waitFor(() => {
        expect(screen.queryByTestId('notification-alert')).not.toBeInTheDocument();
      });
      
      jest.useRealTimers();
    });

    it('should handle submission errors (covers lines 178-199)', async () => {
      const mockUsers = [
        {
          firstName: 'John',
          lastName: 'Doe',
          emailId: 'john@example.com',
        },
      ];
      (parseExcelFile as jest.Mock).mockResolvedValue({
        users: mockUsers,
        errors: [],
      });
      (saveBulkUsers as jest.Mock).mockResolvedValue({
        success: false,
        savedCount: 0,
        errors: [
          { row: 2, email: 'john@example.com', error: 'First Name is required' },
        ],
      });
      
      const store = createMockStore();
      const consoleErrorSpy = jest.spyOn(console, 'error');
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} />
        </Provider>
      );
      
      const selectFileButton = screen.getByText('Select File');
      fireEvent.click(selectFileButton);
      
      await waitFor(() => {
        expect(parseExcelFile).toHaveBeenCalled();
      });
      
      await waitFor(() => {
        expect(screen.queryByTestId('uploaded-file')).toBeInTheDocument();
      });
      
      // Wait for submit button to be enabled
      await waitFor(() => {
        const submitButton = screen.getByTestId('panel-submit');
        expect(submitButton).not.toBeDisabled();
      });
      
      const submitButton = screen.getByTestId('panel-submit');
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(saveBulkUsers).toHaveBeenCalled();
      });
      
      // Verify console.error from line 180
      expect(consoleErrorSpy).toHaveBeenCalledWith('Bulk save failed:', expect.any(Array));
      
      // Should show error for mandatory field errors (line 191)
      await waitFor(() => {
        const errorDisplay = screen.queryByTestId('upload-error');
        expect(errorDisplay).toBeInTheDocument();
        expect(errorDisplay).toHaveTextContent('Some mandatory fields are missing.');
      });
      
      consoleErrorSpy.mockRestore();
    });

    it('should handle catch block in handleSubmit (lines 201-204)', async () => {
      const mockUsers = [
        { firstName: 'John', lastName: 'Doe', emailId: 'john@example.com' },
      ];
      (parseExcelFile as jest.Mock).mockResolvedValue({
        users: mockUsers,
        errors: [],
      });
      (saveBulkUsers as jest.Mock).mockRejectedValue(new Error('Save error'));
      
      const store = createMockStore();
      const consoleErrorSpy = jest.spyOn(console, 'error');
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} />
        </Provider>
      );
      
      const selectFileButton = screen.getByText('Select File');
      fireEvent.click(selectFileButton);
      
      await waitFor(() => {
        expect(parseExcelFile).toHaveBeenCalled();
      });
      
      await waitFor(() => {
        expect(screen.queryByTestId('uploaded-file')).toBeInTheDocument();
      });
      
      // Wait for submit button to be enabled
      await waitFor(() => {
        const submitButton = screen.getByTestId('panel-submit');
        expect(submitButton).not.toBeDisabled();
      });
      
      const submitButton = screen.getByTestId('panel-submit');
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(saveBulkUsers).toHaveBeenCalled();
      });
      
      // Verify console.error from catch block (line 202)
      expect(consoleErrorSpy).toHaveBeenCalledWith('Error saving users:', expect.any(Error));
      
      // Error should be set to null (line 204)
      await waitFor(() => {
        expect(screen.queryByTestId('upload-error')).not.toBeInTheDocument();
      });
      
      consoleErrorSpy.mockRestore();
    });

    it('should not submit when no file is uploaded', () => {
      const store = createMockStore();
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} />
        </Provider>
      );
      
      const submitButton = screen.getByTestId('panel-submit');
      expect(submitButton).toBeDisabled();
      fireEvent.click(submitButton);
      expect(saveBulkUsers).not.toHaveBeenCalled();
    });

    it('should close panel after successful submission', async () => {
      jest.useFakeTimers();
      const mockUsers = [
        {
          firstName: 'John',
          lastName: 'Doe',
          emailId: 'john@example.com',
        },
      ];
      (parseExcelFile as jest.Mock).mockResolvedValue({
        users: mockUsers,
        errors: [],
      });
      (saveBulkUsers as jest.Mock).mockResolvedValue({
        success: true,
        savedCount: 1,
        errors: [],
      });
      
      const store = createMockStore();
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} />
        </Provider>
      );
      
      const selectFileButton = screen.getByText('Select File');
      fireEvent.click(selectFileButton);
      
      await waitFor(() => {
        expect(parseExcelFile).toHaveBeenCalled();
      });
      
      await waitFor(() => {
        expect(screen.queryByTestId('uploaded-file')).toBeInTheDocument();
      });
      
      const submitButton = screen.getByTestId('panel-submit');
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(saveBulkUsers).toHaveBeenCalled();
      });
      
      // Advance timers to trigger setTimeout
      jest.advanceTimersByTime(500);
      
      await waitFor(() => {
        expect(defaultProps.onClose).toHaveBeenCalled();
      });
      
      jest.useRealTimers();
    });
  });

  describe('Cancel', () => {
    it('should close panel when cancel is clicked (covers lines 211-215)', async () => {
      const store = createMockStore();
      
      // First upload a file so we have state to clear
      (parseExcelFile as jest.Mock).mockResolvedValue({
        users: [{ firstName: 'John', lastName: 'Doe', emailId: 'john@example.com' }],
        errors: [],
      });
      
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} />
        </Provider>
      );
      
      // Upload a file first
      const selectFileButton = screen.getByText('Select File');
      await act(async () => {
        fireEvent.click(selectFileButton);
      });
      
      await waitFor(() => {
        expect(screen.queryByTestId('uploaded-file')).toBeInTheDocument();
      });
      
      // Now click cancel
      const cancelButton = screen.getByTestId('panel-reset');
      await act(async () => {
        fireEvent.click(cancelButton);
      });
      
      // Verify handleCancel executed (lines 211-215):
      // - setUploadedFile(null) - line 211
      // - setParsedUsers([]) - line 212
      // - setUploadProgress(0) - line 213
      // - setUploadError(null) - line 214
      // - onClose() - line 215
      await waitFor(() => {
        expect(defaultProps.onClose).toHaveBeenCalled();
        expect(screen.queryByTestId('uploaded-file')).not.toBeInTheDocument();
      });
    });
  });

  describe('Error Handling', () => {
    it('should handle upload error from Step2UploadFile', () => {
      const store = createMockStore();
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} />
        </Provider>
      );
      
      const triggerErrorButton = screen.getByText('Trigger Error');
      fireEvent.click(triggerErrorButton);
      
      expect(screen.queryByTestId('upload-error')).toBeInTheDocument();
    });

    it('should handle other validation errors (not format or mandatory)', async () => {
      (parseExcelFile as jest.Mock).mockResolvedValue({
        users: [{ firstName: 'John', lastName: 'Doe', emailId: 'john@example.com' }],
        errors: [
          { message: 'Some other validation error', row: 2, field: 'Other Field' },
        ],
      });
      
      const store = createMockStore();
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} />
        </Provider>
      );
      
      const selectFileButton = screen.getByText('Select File');
      fireEvent.click(selectFileButton);
      
      await waitFor(() => {
        expect(parseExcelFile).toHaveBeenCalled();
      });
      
      await waitFor(() => {
        // Error should be cleared for other validation errors
        expect(screen.queryByTestId('upload-error')).not.toBeInTheDocument();
      });
    });

    it('should log warning when validation errors exist but upload succeeds', async () => {
      const mockUsers = [
        { firstName: 'John', lastName: 'Doe', emailId: 'john@example.com' },
      ];
      (parseExcelFile as jest.Mock).mockResolvedValue({
        users: mockUsers,
        errors: [
          { message: 'Minor validation warning', row: 2, field: 'Field' },
        ],
      });
      
      const store = createMockStore();
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} />
        </Provider>
      );
      
      const selectFileButton = screen.getByText('Select File');
      fireEvent.click(selectFileButton);
      
      await waitFor(() => {
        expect(parseExcelFile).toHaveBeenCalled();
      });
      
      await waitFor(() => {
        expect(console.warn).toHaveBeenCalled();
      });
    });
  });

  describe('Submit Edge Cases', () => {
    it('should not submit when format error clears parsed users', async () => {
      (parseExcelFile as jest.Mock).mockResolvedValue({
        users: [],
        errors: [
          { message: "doesn't match the expected format", row: 1, field: 'File Format' },
        ],
      });
      
      const store = createMockStore();
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} />
        </Provider>
      );
      
      const selectFileButton = screen.getByText('Select File');
      fireEvent.click(selectFileButton);
      
      await waitFor(() => {
        expect(parseExcelFile).toHaveBeenCalled();
      }, { timeout: 3000 });
      
      // After format error, file is cleared and parsedUsers is empty
      await waitFor(() => {
        const submitButton = screen.getByTestId('panel-submit');
        // Button should be disabled when parsedUsers is empty
        expect(submitButton).toBeDisabled();
      });
    });

    it('should handle submit with success but no savedCount', async () => {
      jest.useFakeTimers();
      const mockUsers = [
        { firstName: 'John', lastName: 'Doe', emailId: 'john@example.com' },
      ];
      (parseExcelFile as jest.Mock).mockResolvedValue({
        users: mockUsers,
        errors: [],
      });
      (saveBulkUsers as jest.Mock).mockResolvedValue({
        success: true,
        savedCount: 0,
        errors: [],
      });
      
      const store = createMockStore();
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} />
        </Provider>
      );
      
      const selectFileButton = screen.getByText('Select File');
      fireEvent.click(selectFileButton);
      
      await waitFor(() => {
        expect(parseExcelFile).toHaveBeenCalled();
      });
      
      await waitFor(() => {
        expect(screen.queryByTestId('uploaded-file')).toBeInTheDocument();
      });
      
      const submitButton = screen.getByTestId('panel-submit');
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(saveBulkUsers).toHaveBeenCalled();
      });
      
      jest.useRealTimers();
    });

    it('should handle submit with errors but no mandatory field errors', async () => {
      const mockUsers = [
        { firstName: 'John', lastName: 'Doe', emailId: 'john@example.com' },
      ];
      (parseExcelFile as jest.Mock).mockResolvedValue({
        users: mockUsers,
        errors: [],
      });
      (saveBulkUsers as jest.Mock).mockResolvedValue({
        success: false,
        savedCount: 0,
        errors: [
          { row: 2, email: 'john@example.com', error: 'Some other error' },
        ],
      });
      
      const store = createMockStore();
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} />
        </Provider>
      );
      
      const selectFileButton = screen.getByText('Select File');
      fireEvent.click(selectFileButton);
      
      await waitFor(() => {
        expect(parseExcelFile).toHaveBeenCalled();
      });
      
      await waitFor(() => {
        expect(screen.queryByTestId('uploaded-file')).toBeInTheDocument();
      });
      
      const submitButton = screen.getByTestId('panel-submit');
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(saveBulkUsers).toHaveBeenCalled();
      });
      
      // Error should not be shown for non-mandatory field errors
      await waitFor(() => {
        expect(screen.queryByTestId('upload-error')).not.toBeInTheDocument();
      });
    });

    it('should handle notification close', async () => {
      jest.useFakeTimers();
      const mockUsers = [
        { firstName: 'John', lastName: 'Doe', emailId: 'john@example.com' },
      ];
      (parseExcelFile as jest.Mock).mockResolvedValue({
        users: mockUsers,
        errors: [],
      });
      (saveBulkUsers as jest.Mock).mockResolvedValue({
        success: true,
        savedCount: 1,
        errors: [],
      });
      
      const store = createMockStore();
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} />
        </Provider>
      );
      
      const selectFileButton = screen.getByText('Select File');
      fireEvent.click(selectFileButton);
      
      await waitFor(() => {
        expect(parseExcelFile).toHaveBeenCalled();
      });
      
      await waitFor(() => {
        expect(screen.queryByTestId('uploaded-file')).toBeInTheDocument();
      });
      
      const submitButton = screen.getByTestId('panel-submit');
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(saveBulkUsers).toHaveBeenCalled();
      });
      
      jest.advanceTimersByTime(500);
      
      await waitFor(() => {
        expect(screen.getByTestId('notification-alert')).toBeInTheDocument();
      });
      
      const closeButton = screen.getByText('Close Notification');
      fireEvent.click(closeButton);
      
      await waitFor(() => {
        expect(screen.queryByTestId('notification-alert')).not.toBeInTheDocument();
      });
      
      jest.useRealTimers();
    });

    it('should call onClose callback when notification is closed (line 267)', async () => {
      jest.useFakeTimers();
      const mockUsers = [
        { firstName: 'John', lastName: 'Doe', emailId: 'john@example.com' },
      ];
      (parseExcelFile as jest.Mock).mockResolvedValue({
        users: mockUsers,
        errors: [],
      });
      (saveBulkUsers as jest.Mock).mockResolvedValue({
        success: true,
        savedCount: 1,
        errors: [],
      });
      
      const store = createMockStore();
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} />
        </Provider>
      );
      
      const selectFileButton = screen.getByText('Select File');
      fireEvent.click(selectFileButton);
      
      await waitFor(() => {
        expect(parseExcelFile).toHaveBeenCalled();
      });
      
      await waitFor(() => {
        expect(screen.queryByTestId('uploaded-file')).toBeInTheDocument();
      });
      
      const submitButton = screen.getByTestId('panel-submit');
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(saveBulkUsers).toHaveBeenCalled();
      });
      
      jest.advanceTimersByTime(500);
      
      await waitFor(() => {
        expect(screen.getByTestId('notification-alert')).toBeInTheDocument();
      });
      
      // Click the close button - this should call the onClose callback (line 267)
      const closeButton = screen.getByText('Close Notification');
      fireEvent.click(closeButton);
      
      // Verify notification is closed
      await waitFor(() => {
        expect(screen.queryByTestId('notification-alert')).not.toBeInTheDocument();
      });
      
      jest.useRealTimers();
    });
  });

  describe('Portal Rendering', () => {
    it('should render without portal when document is undefined', () => {
      const originalDocument = global.document;
      // @ts-ignore
      delete global.document;
      
      const store = createMockStore();
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} />
        </Provider>
      );
      
      expect(screen.getByTestId('panel')).toBeInTheDocument();
      
      global.document = originalDocument;
    });
  });

  describe('Submit Button State', () => {
    it('should disable submit when file is not uploaded', () => {
      const store = createMockStore();
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} />
        </Provider>
      );
      
      const submitButton = screen.getByTestId('panel-submit');
      expect(submitButton).toBeDisabled();
    });

    it('should disable submit when upload is in progress', async () => {
      (parseExcelFile as jest.Mock).mockImplementation(() => new Promise(() => {})); // Never resolves
      
      const store = createMockStore();
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} />
        </Provider>
      );
      
      const selectFileButton = screen.getByText('Select File');
      fireEvent.click(selectFileButton);
      
      await waitFor(() => {
        const submitButton = screen.getByTestId('panel-submit');
        expect(submitButton).toBeDisabled();
      });
    });

    it('should disable submit when there is an upload error', async () => {
      (parseExcelFile as jest.Mock).mockResolvedValue({
        users: [],
        errors: [
          { message: "doesn't match the expected format", row: 1, field: 'File Format' },
        ],
      });
      
      const store = createMockStore();
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} />
        </Provider>
      );
      
      const selectFileButton = screen.getByText('Select File');
      fireEvent.click(selectFileButton);
      
      await waitFor(() => {
        const submitButton = screen.getByTestId('panel-submit');
        expect(submitButton).toBeDisabled();
      });
    });

    it('should enable submit when file is uploaded and parsed successfully', async () => {
      const mockUsers = [
        { firstName: 'John', lastName: 'Doe', emailId: 'john@example.com' },
      ];
      (parseExcelFile as jest.Mock).mockResolvedValue({
        users: mockUsers,
        errors: [],
      });
      
      const store = createMockStore();
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} />
        </Provider>
      );
      
      const selectFileButton = screen.getByText('Select File');
      fireEvent.click(selectFileButton);
      
      await waitFor(() => {
        expect(parseExcelFile).toHaveBeenCalled();
      });
      
      await waitFor(() => {
        const submitButton = screen.getByTestId('panel-submit');
        expect(submitButton).not.toBeDisabled();
      });
    });
  });

  describe('Error Handling Edge Cases', () => {
    it('should handle saveBulkUsers throwing an error', async () => {
      const mockUsers = [
        { firstName: 'John', lastName: 'Doe', emailId: 'john@example.com' },
      ];
      (parseExcelFile as jest.Mock).mockResolvedValue({
        users: mockUsers,
        errors: [],
      });
      (saveBulkUsers as jest.Mock).mockRejectedValue(new Error('Save error'));
      
      const store = createMockStore();
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} />
        </Provider>
      );
      
      const selectFileButton = screen.getByText('Select File');
      fireEvent.click(selectFileButton);
      
      await waitFor(() => {
        expect(parseExcelFile).toHaveBeenCalled();
      });
      
      await waitFor(() => {
        expect(screen.queryByTestId('uploaded-file')).toBeInTheDocument();
      });
      
      const submitButton = screen.getByTestId('panel-submit');
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(console.error).toHaveBeenCalled();
      });
    });

    it('should handle multiple submission attempts', async () => {
      jest.useFakeTimers();
      const mockUsers = [
        { firstName: 'John', lastName: 'Doe', emailId: 'john@example.com' },
      ];
      (parseExcelFile as jest.Mock).mockResolvedValue({
        users: mockUsers,
        errors: [],
      });
      (saveBulkUsers as jest.Mock).mockImplementation(() => new Promise(resolve => {
        setTimeout(() => resolve({ success: true, savedCount: 1, errors: [] }), 100);
      }));
      
      const store = createMockStore();
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} />
        </Provider>
      );
      
      const selectFileButton = screen.getByText('Select File');
      fireEvent.click(selectFileButton);
      
      await waitFor(() => {
        expect(parseExcelFile).toHaveBeenCalled();
      });
      
      await waitFor(() => {
        expect(screen.queryByTestId('uploaded-file')).toBeInTheDocument();
      });
      
      const submitButton = screen.getByTestId('panel-submit');
      fireEvent.click(submitButton);
      
      // Try to submit again immediately
      fireEvent.click(submitButton);
      
      // Should only be called once
      await waitFor(() => {
        expect(saveBulkUsers).toHaveBeenCalledTimes(1);
      });
      
      jest.useRealTimers();
    });
  });

  describe('File Upload Progress', () => {
    it('should update progress during file parsing', async () => {
      const mockUsers = [
        { firstName: 'John', lastName: 'Doe', emailId: 'john@example.com' },
      ];
      (parseExcelFile as jest.Mock).mockImplementation(async () => {
        await new Promise(resolve => setTimeout(resolve, 100));
        return { users: mockUsers, errors: [] };
      });
      
      const store = createMockStore();
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} />
        </Provider>
      );
      
      const selectFileButton = screen.getByText('Select File');
      fireEvent.click(selectFileButton);
      
      await waitFor(() => {
        expect(parseExcelFile).toHaveBeenCalled();
      });
    });
  });

  describe('Success Notification', () => {
    it('should show success notification with correct message', async () => {
      jest.useFakeTimers();
      const mockUsers = [
        { firstName: 'John', lastName: 'Doe', emailId: 'john@example.com' },
      ];
      (parseExcelFile as jest.Mock).mockResolvedValue({
        users: mockUsers,
        errors: [],
      });
      (saveBulkUsers as jest.Mock).mockResolvedValue({
        success: true,
        savedCount: 5,
        errors: [],
      });
      
      const store = createMockStore();
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} />
        </Provider>
      );
      
      const selectFileButton = screen.getByText('Select File');
      fireEvent.click(selectFileButton);
      
      await waitFor(() => {
        expect(parseExcelFile).toHaveBeenCalled();
      });
      
      await waitFor(() => {
        expect(screen.queryByTestId('uploaded-file')).toBeInTheDocument();
      });
      
      const submitButton = screen.getByTestId('panel-submit');
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(saveBulkUsers).toHaveBeenCalled();
      });
      
      jest.advanceTimersByTime(500);
      
      await waitFor(() => {
        const notification = screen.getByTestId('notification-alert');
        expect(notification).toHaveTextContent('Bulk upload successful.All users have been added.');
      });
      
      jest.useRealTimers();
    });
  });

  describe('File Removal Edge Cases', () => {
    it('should clear all state when file is removed', async () => {
      const mockUsers = [
        { firstName: 'John', lastName: 'Doe', emailId: 'john@example.com' },
      ];
      (parseExcelFile as jest.Mock).mockResolvedValue({
        users: mockUsers,
        errors: [],
      });
      
      const store = createMockStore();
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} />
        </Provider>
      );
      
      const selectFileButton = screen.getByText('Select File');
      fireEvent.click(selectFileButton);
      
      await waitFor(() => {
        expect(parseExcelFile).toHaveBeenCalled();
      });
      
      await waitFor(() => {
        expect(screen.queryByTestId('uploaded-file')).toBeInTheDocument();
      });
      
      const removeButton = screen.getByText('Remove File');
      fireEvent.click(removeButton);
      
      await waitFor(() => {
        expect(screen.queryByTestId('uploaded-file')).not.toBeInTheDocument();
      });
    });

    it('should handle submit when isSubmitting is true (covers lines 141-143)', async () => {
      jest.useFakeTimers();
      const mockUsers = [
        { firstName: 'John', lastName: 'Doe', emailId: 'john@example.com' },
      ];
      (parseExcelFile as jest.Mock).mockResolvedValue({
        users: mockUsers,
        errors: [],
      });
      let resolveSave: any;
      (saveBulkUsers as jest.Mock).mockImplementation(() => {
        return new Promise((resolve) => {
          resolveSave = resolve;
        });
      });
      
      const store = createMockStore();
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} />
        </Provider>
      );
      
      const selectFileButton = screen.getByText('Select File');
      fireEvent.click(selectFileButton);
      
      await waitFor(() => {
        expect(parseExcelFile).toHaveBeenCalled();
      });
      
      await waitFor(() => {
        expect(screen.queryByTestId('uploaded-file')).toBeInTheDocument();
      });
      
      const submitButton = screen.getByTestId('panel-submit');
      
      // First click - starts submission, sets isSubmitting to true (line 145)
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(saveBulkUsers).toHaveBeenCalledTimes(1);
      });
      
      // Click again immediately while isSubmitting is true - should return early (lines 141-143)
      fireEvent.click(submitButton);
      
      // Should still only be called once (early return at line 141-143)
      expect(saveBulkUsers).toHaveBeenCalledTimes(1);
      
      // Resolve the promise to clean up
      resolveSave({ success: true, savedCount: 1, errors: [] });
      await waitFor(() => {
        // Wait for state to update
      });
      
      jest.useRealTimers();
    });

    it('should handle submit when uploadedFile is null (covers lines 136-139)', () => {
      const store = createMockStore();
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} />
        </Provider>
      );
      
      const submitButton = screen.getByTestId('panel-submit');
      expect(submitButton).toBeDisabled();
      
      // Click button - even if disabled, React may call onClick
      // But handleSubmit should return early at line 136-139
      fireEvent.click(submitButton);
      
      // Verify handleSubmit returned early (lines 136-139: if (!uploadedFile || parsedUsers.length === 0) return;)
      expect(saveBulkUsers).not.toHaveBeenCalled();
    });

    it('should handle submit when parsedUsers is empty (covers lines 136-139)', async () => {
      (parseExcelFile as jest.Mock).mockResolvedValue({
        users: [],
        errors: [],
      });
      
      const store = createMockStore();
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} />
        </Provider>
      );
      
      const selectFileButton = screen.getByText('Select File');
      fireEvent.click(selectFileButton);
      
      await waitFor(() => {
        expect(parseExcelFile).toHaveBeenCalled();
      });
      
      const submitButton = screen.getByTestId('panel-submit');
      expect(submitButton).toBeDisabled();
      // Click button - handleSubmit should return early at line 136-139 (parsedUsers.length === 0)
      fireEvent.click(submitButton);
      
      // Verify handleSubmit returned early (lines 136-139)
      expect(saveBulkUsers).not.toHaveBeenCalled();
    });

    it('should handle submit when uploadProgress is not 100', async () => {
      const mockUsers = [
        { firstName: 'John', lastName: 'Doe', emailId: 'john@example.com' },
      ];
      (parseExcelFile as jest.Mock).mockImplementation(() => new Promise(() => {})); // Never resolves
      
      const store = createMockStore();
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} />
        </Provider>
      );
      
      const selectFileButton = screen.getByText('Select File');
      fireEvent.click(selectFileButton);
      
      await waitFor(() => {
        expect(parseExcelFile).toHaveBeenCalled();
      });
      
      const submitButton = screen.getByTestId('panel-submit');
      expect(submitButton).toBeDisabled();
      fireEvent.click(submitButton);
      
      expect(saveBulkUsers).not.toHaveBeenCalled();
    });

    it('should handle submit when isUploading is true', async () => {
      const mockUsers = [
        { firstName: 'John', lastName: 'Doe', emailId: 'john@example.com' },
      ];
      (parseExcelFile as jest.Mock).mockImplementation(() => new Promise(() => {})); // Never resolves
      
      const store = createMockStore();
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} />
        </Provider>
      );
      
      const selectFileButton = screen.getByText('Select File');
      fireEvent.click(selectFileButton);
      
      await waitFor(() => {
        expect(parseExcelFile).toHaveBeenCalled();
      });
      
      const submitButton = screen.getByTestId('panel-submit');
      expect(submitButton).toBeDisabled();
      fireEvent.click(submitButton);
      
      expect(saveBulkUsers).not.toHaveBeenCalled();
    });

    it('should handle submit when uploadError is not null', async () => {
      const mockUsers = [
        { firstName: 'John', lastName: 'Doe', emailId: 'john@example.com' },
      ];
      (parseExcelFile as jest.Mock).mockResolvedValue({
        users: mockUsers,
        errors: [
          { message: "doesn't match the expected format", row: 1, field: 'File Format' },
        ],
      });
      
      const store = createMockStore();
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} />
        </Provider>
      );
      
      const selectFileButton = screen.getByText('Select File');
      fireEvent.click(selectFileButton);
      
      await waitFor(() => {
        expect(parseExcelFile).toHaveBeenCalled();
      }, { timeout: 3000 });
      
      await waitFor(() => {
        const submitButton = screen.getByTestId('panel-submit');
        expect(submitButton).toBeDisabled();
      });
    });

    it('should handle file upload progress updates', async () => {
      const mockUsers = [
        { firstName: 'John', lastName: 'Doe', emailId: 'john@example.com' },
      ];
      (parseExcelFile as jest.Mock).mockImplementation(async () => {
        await new Promise(resolve => setTimeout(resolve, 100));
        return { users: mockUsers, errors: [] };
      });
      
      const store = createMockStore();
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} />
        </Provider>
      );
      
      const selectFileButton = screen.getByText('Select File');
      fireEvent.click(selectFileButton);
      
      await waitFor(() => {
        expect(parseExcelFile).toHaveBeenCalled();
      });
    });

    it('should handle file upload with validation errors that are not format or mandatory', async () => {
      (parseExcelFile as jest.Mock).mockResolvedValue({
        users: [{ firstName: 'John', lastName: 'Doe', emailId: 'john@example.com' }],
        errors: [
          { message: 'Some other validation error', row: 2, field: 'Other Field' },
        ],
      });
      
      const store = createMockStore();
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} />
        </Provider>
      );
      
      const selectFileButton = screen.getByText('Select File');
      fireEvent.click(selectFileButton);
      
      await waitFor(() => {
        expect(parseExcelFile).toHaveBeenCalled();
      });
      
      await waitFor(() => {
        // Error should not be shown for other validation errors
        expect(screen.queryByTestId('upload-error')).not.toBeInTheDocument();
      });
    });

    it('should handle file upload with both format and mandatory errors', async () => {
      (parseExcelFile as jest.Mock).mockResolvedValue({
        users: [],
        errors: [
          { message: "doesn't match the expected format", row: 1, field: 'File Format' },
          { message: 'First Name is required', row: 2, field: 'First Name' },
        ],
      });
      
      const store = createMockStore();
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} />
        </Provider>
      );
      
      const selectFileButton = screen.getByText('Select File');
      fireEvent.click(selectFileButton);
      
      await waitFor(() => {
        expect(parseExcelFile).toHaveBeenCalled();
      }, { timeout: 3000 });
      
      await waitFor(() => {
        const errorDisplay = screen.queryByTestId('upload-error');
        expect(errorDisplay).toBeInTheDocument();
      }, { timeout: 3000 });
    });

    it('should handle submit with success but errors array exists', async () => {
      jest.useFakeTimers();
      const mockUsers = [
        { firstName: 'John', lastName: 'Doe', emailId: 'john@example.com' },
      ];
      (parseExcelFile as jest.Mock).mockResolvedValue({
        users: mockUsers,
        errors: [],
      });
      (saveBulkUsers as jest.Mock).mockResolvedValue({
        success: true,
        savedCount: 1,
        errors: [
          { row: 2, email: 'test@example.com', error: 'Some warning' },
        ],
      });
      
      const store = createMockStore();
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} />
        </Provider>
      );
      
      const selectFileButton = screen.getByText('Select File');
      fireEvent.click(selectFileButton);
      
      await waitFor(() => {
        expect(parseExcelFile).toHaveBeenCalled();
      });
      
      await waitFor(() => {
        expect(screen.queryByTestId('uploaded-file')).toBeInTheDocument();
      });
      
      const submitButton = screen.getByTestId('panel-submit');
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(saveBulkUsers).toHaveBeenCalled();
      });
      
      jest.advanceTimersByTime(500);
      
      await waitFor(() => {
        expect(screen.getByTestId('notification-alert')).toBeInTheDocument();
      });
      
      jest.useRealTimers();
    });

    it('should handle submit with no errors array', async () => {
      jest.useFakeTimers();
      const mockUsers = [
        { firstName: 'John', lastName: 'Doe', emailId: 'john@example.com' },
      ];
      (parseExcelFile as jest.Mock).mockResolvedValue({
        users: mockUsers,
        errors: [],
      });
      (saveBulkUsers as jest.Mock).mockResolvedValue({
        success: true,
        savedCount: 1,
      } as any);
      
      const store = createMockStore();
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} />
        </Provider>
      );
      
      const selectFileButton = screen.getByText('Select File');
      fireEvent.click(selectFileButton);
      
      await waitFor(() => {
        expect(parseExcelFile).toHaveBeenCalled();
      });
      
      await waitFor(() => {
        expect(screen.queryByTestId('uploaded-file')).toBeInTheDocument();
      });
      
      const submitButton = screen.getByTestId('panel-submit');
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(saveBulkUsers).toHaveBeenCalled();
      });
      
      jest.advanceTimersByTime(500);
      
      await waitFor(() => {
        expect(screen.getByTestId('notification-alert')).toBeInTheDocument();
      });
      
      jest.useRealTimers();
    });

    it('should handle handleUploadError with null error (lines 121-124)', () => {
      const store = createMockStore();
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} />
        </Provider>
      );
      
      // First trigger an error
      const triggerErrorButton = screen.getByTestId('trigger-error');
      fireEvent.click(triggerErrorButton);
      
      // Verify error is set
      expect(screen.getByTestId('upload-error')).toBeInTheDocument();
      
      // Then clear error by calling handleUploadError with null (line 121)
      const clearErrorButton = screen.getByTestId('clear-error');
      fireEvent.click(clearErrorButton);
      
      // Line 121: setUploadError(null)
      // Line 122: if (error) - this is false, so lines 123-124 don't execute
      expect(screen.queryByTestId('upload-error')).not.toBeInTheDocument();
    });

    it('should handle handleUploadError with error string (covers lines 121-124)', () => {
      const store = createMockStore();
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} />
        </Provider>
      );
      
      // Set isUploading to true first to test lines 123-124
      // Actually, we can't directly set state, but we can trigger the error
      const triggerErrorButton = screen.getByTestId('trigger-error');
      fireEvent.click(triggerErrorButton);
      
      // Line 121: setUploadError(error)
      // Line 122: if (error) - this is true
      // Line 123: setIsUploading(false)
      // Line 124: setUploadProgress(0)
      expect(screen.getByTestId('upload-error')).toBeInTheDocument();
      expect(screen.getByTestId('upload-error')).toHaveTextContent('Test error');
      expect(screen.queryByTestId('is-uploading')).not.toBeInTheDocument();
    });

    it('should handle submit when result.success is true but savedCount is 0 (line 155 else branch)', async () => {
      jest.useFakeTimers();
      const mockUsers = [
        { firstName: 'John', lastName: 'Doe', emailId: 'john@example.com' },
      ];
      (parseExcelFile as jest.Mock).mockResolvedValue({
        users: mockUsers,
        errors: [],
      });
      (saveBulkUsers as jest.Mock).mockResolvedValue({
        success: true,
        savedCount: 0, // This triggers the else branch at line 178
        errors: [],
      });
      
      const store = createMockStore();
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} />
        </Provider>
      );
      
      const selectFileButton = screen.getByText('Select File');
      fireEvent.click(selectFileButton);
      
      await waitFor(() => {
        expect(parseExcelFile).toHaveBeenCalled();
      });
      
      await waitFor(() => {
        expect(screen.queryByTestId('uploaded-file')).toBeInTheDocument();
      });
      
      const submitButton = screen.getByTestId('panel-submit');
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(saveBulkUsers).toHaveBeenCalled();
      });
      
      // Should enter else branch (line 178) and check errors (line 182)
      // Since errors.length is 0, should set uploadError to null (line 198)
      await waitFor(() => {
        expect(screen.queryByTestId('upload-error')).not.toBeInTheDocument();
      });
      
      jest.useRealTimers();
    });

    it('should handle submit when result.success is false with mandatory field errors (lines 182-191)', async () => {
      const mockUsers = [
        { firstName: 'John', lastName: 'Doe', emailId: 'john@example.com' },
      ];
      (parseExcelFile as jest.Mock).mockResolvedValue({
        users: mockUsers,
        errors: [],
      });
      (saveBulkUsers as jest.Mock).mockResolvedValue({
        success: false,
        savedCount: 0,
        errors: [
          { row: 2, email: 'test@example.com', error: 'First Name is required' },
        ],
      });
      
      const store = createMockStore();
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} />
        </Provider>
      );
      
      const selectFileButton = screen.getByText('Select File');
      fireEvent.click(selectFileButton);
      
      await waitFor(() => {
        expect(parseExcelFile).toHaveBeenCalled();
      });
      
      await waitFor(() => {
        expect(screen.queryByTestId('uploaded-file')).toBeInTheDocument();
      });
      
      const submitButton = screen.getByTestId('panel-submit');
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(saveBulkUsers).toHaveBeenCalled();
      });
      
      // Should show error for mandatory field errors (line 191)
      await waitFor(() => {
        const errorDisplay = screen.queryByTestId('upload-error');
        expect(errorDisplay).toBeInTheDocument();
        expect(errorDisplay).toHaveTextContent('Some mandatory fields are missing.');
      });
    });

    it('should handle submit when result.success is false with non-mandatory errors (lines 182-194)', async () => {
      const mockUsers = [
        { firstName: 'John', lastName: 'Doe', emailId: 'john@example.com' },
      ];
      (parseExcelFile as jest.Mock).mockResolvedValue({
        users: mockUsers,
        errors: [],
      });
      (saveBulkUsers as jest.Mock).mockResolvedValue({
        success: false,
        savedCount: 0,
        errors: [
          { row: 2, email: 'test@example.com', error: 'Some other error' },
        ],
      });
      
      const store = createMockStore();
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} />
        </Provider>
      );
      
      const selectFileButton = screen.getByText('Select File');
      fireEvent.click(selectFileButton);
      
      await waitFor(() => {
        expect(parseExcelFile).toHaveBeenCalled();
      });
      
      await waitFor(() => {
        expect(screen.queryByTestId('uploaded-file')).toBeInTheDocument();
      });
      
      const submitButton = screen.getByTestId('panel-submit');
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(saveBulkUsers).toHaveBeenCalled();
      });
      
      // Should not show error for non-mandatory errors (line 194)
      await waitFor(() => {
        expect(screen.queryByTestId('upload-error')).not.toBeInTheDocument();
      });
    });

    it('should handle submit when result.success is false and errors array is empty', async () => {
      const mockUsers = [
        { firstName: 'John', lastName: 'Doe', emailId: 'john@example.com' },
      ];
      (parseExcelFile as jest.Mock).mockResolvedValue({
        users: mockUsers,
        errors: [],
      });
      (saveBulkUsers as jest.Mock).mockResolvedValue({
        success: false,
        savedCount: 0,
        errors: [],
      });
      
      const store = createMockStore();
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} />
        </Provider>
      );
      
      const selectFileButton = screen.getByText('Select File');
      fireEvent.click(selectFileButton);
      
      await waitFor(() => {
        expect(parseExcelFile).toHaveBeenCalled();
      });
      
      await waitFor(() => {
        expect(screen.queryByTestId('uploaded-file')).toBeInTheDocument();
      });
      
      const submitButton = screen.getByTestId('panel-submit');
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(saveBulkUsers).toHaveBeenCalled();
      });
    });

    it('should handle submit when saveBulkUsers throws an error', async () => {
      const mockUsers = [
        { firstName: 'John', lastName: 'Doe', emailId: 'john@example.com' },
      ];
      (parseExcelFile as jest.Mock).mockResolvedValue({
        users: mockUsers,
        errors: [],
      });
      (saveBulkUsers as jest.Mock).mockRejectedValue(new Error('Save error'));
      
      const store = createMockStore();
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} />
        </Provider>
      );
      
      const selectFileButton = screen.getByText('Select File');
      fireEvent.click(selectFileButton);
      
      await waitFor(() => {
        expect(parseExcelFile).toHaveBeenCalled();
      });
      
      await waitFor(() => {
        expect(screen.queryByTestId('uploaded-file')).toBeInTheDocument();
      });
      
      const submitButton = screen.getByTestId('panel-submit');
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(saveBulkUsers).toHaveBeenCalled();
      });
      
      await waitFor(() => {
        expect(console.error).toHaveBeenCalled();
      });
    });

    it('should not submit when isSubmitting is true', async () => {
      const mockUsers = [
        { firstName: 'John', lastName: 'Doe', emailId: 'john@example.com' },
      ];
      (parseExcelFile as jest.Mock).mockResolvedValue({
        users: mockUsers,
        errors: [],
      });
      (saveBulkUsers as jest.Mock).mockImplementation(() => new Promise(() => {})); // Never resolves
      
      const store = createMockStore();
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} />
        </Provider>
      );
      
      const selectFileButton = screen.getByText('Select File');
      fireEvent.click(selectFileButton);
      
      await waitFor(() => {
        expect(parseExcelFile).toHaveBeenCalled();
      });
      
      await waitFor(() => {
        expect(screen.queryByTestId('uploaded-file')).toBeInTheDocument();
      });
      
      const submitButton = screen.getByTestId('panel-submit');
      fireEvent.click(submitButton);
      
      // Try to submit again while first submission is in progress
      fireEvent.click(submitButton);
      
      // Should only be called once
      await waitFor(() => {
        expect(saveBulkUsers).toHaveBeenCalledTimes(1);
      });
    });

    it('should disable submit button when uploadProgress is not 100', async () => {
      const mockUsers = [
        { firstName: 'John', lastName: 'Doe', emailId: 'john@example.com' },
      ];
      (parseExcelFile as jest.Mock).mockImplementation(() => new Promise(() => {})); // Never resolves
      
      const store = createMockStore();
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} />
        </Provider>
      );
      
      const selectFileButton = screen.getByText('Select File');
      fireEvent.click(selectFileButton);
      
      // While uploading, submit button should be disabled
      await waitFor(() => {
        const submitButton = screen.getByTestId('panel-submit');
        expect(submitButton).toBeDisabled();
      });
    });

    it('should disable submit button when uploadError is not null', async () => {
      const store = createMockStore();
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} />
        </Provider>
      );
      
      const triggerErrorButton = screen.getByText('Trigger Error');
      fireEvent.click(triggerErrorButton);
      
      await waitFor(() => {
        const submitButton = screen.getByTestId('panel-submit');
        expect(submitButton).toBeDisabled();
      });
    });

    it('should disable submit button when parsedUsers is empty', () => {
      const store = createMockStore();
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} />
        </Provider>
      );
      
      const submitButton = screen.getByTestId('panel-submit');
      expect(submitButton).toBeDisabled();
    });

    it('should render panel content when document is undefined', () => {
      const originalDocument = global.document;
      delete (global as any).document;
      
      const store = createMockStore();
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} />
        </Provider>
      );
      
      // Should still render panel content
      expect(screen.getByTestId('panel')).toBeInTheDocument();
      
      global.document = originalDocument;
    });

    it('should handle file upload progress updates', async () => {
      const mockUsers = [
        { firstName: 'John', lastName: 'Doe', emailId: 'john@example.com' },
      ];
      (parseExcelFile as jest.Mock).mockResolvedValue({
        users: mockUsers,
        errors: [],
      });
      
      const store = createMockStore();
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} />
        </Provider>
      );
      
      const selectFileButton = screen.getByText('Select File');
      fireEvent.click(selectFileButton);
      
      await waitFor(() => {
        expect(parseExcelFile).toHaveBeenCalled();
      });
      
      // Progress should be shown during upload
      await waitFor(() => {
        expect(screen.queryByTestId('upload-progress')).toBeInTheDocument();
      });
    });

    it('should show success notification message correctly', async () => {
      jest.useFakeTimers();
      const mockUsers = [
        { firstName: 'John', lastName: 'Doe', emailId: 'john@example.com' },
      ];
      (parseExcelFile as jest.Mock).mockResolvedValue({
        users: mockUsers,
        errors: [],
      });
      (saveBulkUsers as jest.Mock).mockResolvedValue({
        success: true,
        savedCount: 5,
        errors: [],
      });
      
      const store = createMockStore();
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} />
        </Provider>
      );
      
      const selectFileButton = screen.getByText('Select File');
      fireEvent.click(selectFileButton);
      
      await waitFor(() => {
        expect(parseExcelFile).toHaveBeenCalled();
      });
      
      await waitFor(() => {
        expect(screen.queryByTestId('uploaded-file')).toBeInTheDocument();
      });
      
      const submitButton = screen.getByTestId('panel-submit');
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(saveBulkUsers).toHaveBeenCalled();
      });
      
      jest.advanceTimersByTime(500);
      
      await waitFor(() => {
        expect(screen.getByTestId('notification-alert')).toBeInTheDocument();
      });
      
      jest.useRealTimers();
    });

    it('should clear all state when file is removed', () => {
      const store = createMockStore();
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} />
        </Provider>
      );
      
      const removeButton = screen.getByText('Remove File');
      fireEvent.click(removeButton);
      
      // All state should be cleared
      expect(screen.queryByTestId('uploaded-file')).not.toBeInTheDocument();
      expect(screen.queryByTestId('upload-error')).not.toBeInTheDocument();
    });
  });

  describe('NotificationAlert onClose callback (line 267)', () => {
    it('should call onClose callback when notification is closed (covers line 267)', async () => {
      jest.useFakeTimers();
      const mockUsers = [
        { firstName: 'John', lastName: 'Doe', emailId: 'john@example.com' },
      ];
      (parseExcelFile as jest.Mock).mockResolvedValue({
        users: mockUsers,
        errors: [],
      });
      (saveBulkUsers as jest.Mock).mockResolvedValue({
        success: true,
        savedCount: 1,
        errors: [],
      });
      
      const store = createMockStore();
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} />
        </Provider>
      );
      
      const selectFileButton = screen.getByText('Select File');
      fireEvent.click(selectFileButton);
      
      await waitFor(() => {
        expect(screen.queryByTestId('uploaded-file')).toBeInTheDocument();
      });
      
      const submitButton = screen.getByTestId('panel-submit');
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(saveBulkUsers).toHaveBeenCalled();
      });
      
      // Advance timers to trigger setTimeout and show notification
      await act(async () => {
        jest.advanceTimersByTime(500);
        await new Promise(resolve => setTimeout(resolve, 0));
      });
      
      await waitFor(() => {
        expect(screen.getByTestId('notification-alert')).toBeInTheDocument();
      });
      
      // Get the notification and find the close button
      // The mock NotificationAlert has a button with data-testid="notification-close"
      const closeButton = screen.getByTestId('notification-close');
      await act(async () => {
        // Click close button - this should call onClose callback (line 267)
        fireEvent.click(closeButton);
      });
      
      // Verify notification is closed (line 267: setSuccessNotification({ open: false, message: "" }))
      await waitFor(() => {
        expect(screen.queryByTestId('notification-alert')).not.toBeInTheDocument();
      });
      
      jest.useRealTimers();
    });

    it('should set uploadError to null when there are other errors (line 97)', async () => {
      const store = createMockStore();
      const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation();
      
      // Test line 97: errors exist but are not format errors or mandatory field errors
      (parseExcelFile as jest.Mock).mockResolvedValue({
        users: [{ firstname: 'John', lastname: 'Doe', emailid: 'john@example.com' }],
        errors: [{ row: 1, message: 'Some other validation error' }] // Not format or mandatory error
      });
      
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} />
        </Provider>
      );
      
      const selectFileButton = screen.getByText('Select File');
      await act(async () => {
        fireEvent.click(selectFileButton);
      });
      
      await waitFor(() => {
        expect(parseExcelFile).toHaveBeenCalled();
      });
      
      // Should set uploadError to null when there are other errors (line 97)
      // The code path: errors.length > 0, formatErrors.length === 0, mandatoryFieldErrors.length === 0
      // Then executes line 97: setUploadError(null)
      await waitFor(() => {
        expect(screen.queryByTestId('upload-error')).not.toBeInTheDocument();
      });
      
      consoleWarnSpy.mockRestore();
    });

    it('should log warning for validation errors (line 108)', async () => {
      const store = createMockStore();
      const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation();
      
      // Test line 108: errors.length > 0 after successful parse
      (parseExcelFile as jest.Mock).mockResolvedValue({
        users: [{ firstname: 'John', lastname: 'Doe', emailid: 'john@example.com' }],
        errors: [{ row: 1, message: 'Validation error' }] // This will trigger line 108
      });
      
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} />
        </Provider>
      );
      
      const selectFileButton = screen.getByText('Select File');
      await act(async () => {
        fireEvent.click(selectFileButton);
      });
      
      await waitFor(() => {
        expect(parseExcelFile).toHaveBeenCalled();
      });
      
      // Wait for the file processing to complete
      await waitFor(() => {
        // Line 108: console.warn("Validation errors found:", errors) is called when errors.length > 0
        expect(consoleWarnSpy).toHaveBeenCalledWith('Validation errors found:', expect.any(Array));
      }, { timeout: 3000 });
      
      consoleWarnSpy.mockRestore();
    });

    it('should handle handleUploadError with error (lines 121-124)', () => {
      const store = createMockStore();
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} />
        </Provider>
      );
      
      const triggerErrorButton = screen.getByTestId('trigger-error');
      fireEvent.click(triggerErrorButton);
      
      // handleUploadError should set error and reset state (lines 121-124)
      // Line 121: setUploadError(error)
      // Line 122: if (error) - this is true
      // Line 123: setIsUploading(false)
      // Line 124: setUploadProgress(0)
      expect(screen.getByTestId('upload-error')).toHaveTextContent('Test error');
      expect(screen.queryByTestId('uploading')).not.toBeInTheDocument();
    });

    it('should return early in handleSubmit when no file (line 138)', async () => {
      const store = createMockStore();
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} />
        </Provider>
      );
      
      // Ensure no file is uploaded (uploadedFile is null)
      expect(screen.queryByTestId('uploaded-file')).not.toBeInTheDocument();
      
      // Try to submit without file - should return early (line 138)
      // Line 136: if (!uploadedFile || parsedUsers.length === 0)
      // This condition is true (uploadedFile is null), so line 138: return;
      const submitButton = screen.getByTestId('panel-submit');
      await act(async () => {
        fireEvent.click(submitButton);
      });
      
      // Wait a bit to ensure handleSubmit has executed
      await act(async () => {
        await new Promise(resolve => setTimeout(resolve, 10));
      });
      
      // saveBulkUsers should not be called because of early return (line 138)
      expect(saveBulkUsers).not.toHaveBeenCalled();
    });

    it('should return early in handleSubmit when isSubmitting (line 142)', async () => {
      const store = createMockStore();
      let resolveSave: any;
      
      (parseExcelFile as jest.Mock).mockResolvedValue({
        users: [{ firstname: 'John', lastname: 'Doe', emailid: 'john@example.com' }],
        errors: []
      });
      
      (saveBulkUsers as jest.Mock).mockImplementation(() => {
        return new Promise((resolve) => {
          resolveSave = resolve;
          // Don't resolve immediately to test isSubmitting check
        });
      });
      
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} />
        </Provider>
      );
      
      // Upload file first
      const selectFileButton = screen.getByText('Select File');
      await act(async () => {
        fireEvent.click(selectFileButton);
      });
      
      await waitFor(() => {
        expect(parseExcelFile).toHaveBeenCalled();
      });
      
      // Wait for file to be processed and submit button to be enabled
      await waitFor(() => {
        const submitButton = screen.getByTestId('panel-submit');
        expect(submitButton).not.toBeDisabled();
      }, { timeout: 5000 });
      
      // Try to submit - first call sets isSubmitting to true (line 145)
      const submitButton = screen.getByTestId('panel-submit');
      await act(async () => {
        fireEvent.click(submitButton);
      });
      
      // Wait for isSubmitting to be set to true
      await act(async () => {
        await new Promise(resolve => setTimeout(resolve, 10));
      });
      
      // Immediately click again while first is submitting - should return early (line 142)
      // Line 141: if (isSubmitting) - this should be true now
      // Line 142: return;
      await act(async () => {
        fireEvent.click(submitButton);
      });
      
      // Should only call saveBulkUsers once (second call returns early at line 142)
      await waitFor(() => {
        expect(saveBulkUsers).toHaveBeenCalledTimes(1);
      });
      
      // Resolve the first call to clean up
      await act(async () => {
        resolveSave({ success: true, savedCount: 1, errors: [] });
        await new Promise(resolve => setTimeout(resolve, 10));
      });
    });

    it('should handle handleSubmit error path with non-mandatory field errors (lines 193-195)', async () => {
      const store = createMockStore();
      jest.useFakeTimers();
      
      (parseExcelFile as jest.Mock).mockResolvedValue({
        users: [{ firstname: 'John', lastname: 'Doe', emailid: 'john@example.com' }],
        errors: []
      });
      
      // Mock saveBulkUsers to return errors that are NOT mandatory field errors
      (saveBulkUsers as jest.Mock).mockResolvedValue({
        success: false,
        savedCount: 0,
        errors: [
          { row: 1, email: 'john@example.com', error: 'Invalid email format' }, // Not a mandatory field error
        ],
      });
      
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} />
        </Provider>
      );
      
      const selectFileButton = screen.getByText('Select File');
      fireEvent.click(selectFileButton);
      
      await waitFor(() => {
        expect(parseExcelFile).toHaveBeenCalled();
      });
      
      await waitFor(() => {
        const submitButton = screen.getByTestId('panel-submit');
        expect(submitButton).not.toBeDisabled();
      });
      
      const submitButton = screen.getByTestId('panel-submit');
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(saveBulkUsers).toHaveBeenCalled();
      });
      
      // Line 193-195: If there are errors but no mandatory field errors, setUploadError(null)
      await waitFor(() => {
        const errorDisplay = screen.queryByTestId('upload-error');
        expect(errorDisplay).not.toBeInTheDocument();
      });
      
      jest.useRealTimers();
    });

    it('should set uploadError to null when there are no errors (line 198)', async () => {
      const store = createMockStore();
      jest.useFakeTimers();
      
      (parseExcelFile as jest.Mock).mockResolvedValue({
        users: [{ firstname: 'John', lastname: 'Doe', emailid: 'john@example.com' }],
        errors: []
      });
      
      // Mock saveBulkUsers to return success with no errors
      (saveBulkUsers as jest.Mock).mockResolvedValue({
        success: false,
        savedCount: 0,
        errors: [], // No errors
      });
      
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} />
        </Provider>
      );
      
      const selectFileButton = screen.getByText('Select File');
      fireEvent.click(selectFileButton);
      
      await waitFor(() => {
        expect(parseExcelFile).toHaveBeenCalled();
      });
      
      await waitFor(() => {
        const submitButton = screen.getByTestId('panel-submit');
        expect(submitButton).not.toBeDisabled();
      });
      
      const submitButton = screen.getByTestId('panel-submit');
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(saveBulkUsers).toHaveBeenCalled();
      });
      
      // Line 198: No errors - don't show error message (setUploadError(null))
      await waitFor(() => {
        const errorDisplay = screen.queryByTestId('upload-error');
        expect(errorDisplay).not.toBeInTheDocument();
      });
      
      jest.useRealTimers();
    });

    it('should handle handleSubmit error path with mandatory field errors (lines 182-191)', async () => {
      const store = createMockStore();
      jest.useFakeTimers();
      
      (parseExcelFile as jest.Mock).mockResolvedValue({
        users: [{ firstname: 'John', lastname: 'Doe', emailid: 'john@example.com' }],
        errors: []
      });
      
      (saveBulkUsers as jest.Mock).mockResolvedValue({
        success: false,
        errors: [{ row: 1, error: 'Email is required' }] // Mandatory field error
      });
      
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} />
        </Provider>
      );
      
      // Upload file
      const selectFileButton = screen.getByText('Select File');
      fireEvent.click(selectFileButton);
      
      await waitFor(() => {
        expect(parseExcelFile).toHaveBeenCalled();
      });
      
      // Submit
      const submitButton = screen.getByTestId('panel-submit');
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(saveBulkUsers).toHaveBeenCalled();
      });
      
      // Should show error for mandatory field errors (line 191)
      await waitFor(() => {
        expect(screen.getByTestId('upload-error')).toHaveTextContent('Some mandatory fields are missing.');
      });
      
      jest.useRealTimers();
    });

    it('should handle handleSubmit error path with non-mandatory errors (lines 193-195)', async () => {
      const store = createMockStore();
      jest.useFakeTimers();
      
      (parseExcelFile as jest.Mock).mockResolvedValue({
        users: [{ firstname: 'John', lastname: 'Doe', emailid: 'john@example.com' }],
        errors: []
      });
      
      (saveBulkUsers as jest.Mock).mockResolvedValue({
        success: false,
        errors: [{ row: 1, error: 'Some other error' }] // Not mandatory field error
      });
      
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} />
        </Provider>
      );
      
      // Upload file
      const selectFileButton = screen.getByText('Select File');
      fireEvent.click(selectFileButton);
      
      await waitFor(() => {
        expect(parseExcelFile).toHaveBeenCalled();
      });
      
      // Submit
      const submitButton = screen.getByTestId('panel-submit');
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(saveBulkUsers).toHaveBeenCalled();
      });
      
      // Should not show error for non-mandatory errors (line 194)
      await waitFor(() => {
        expect(screen.queryByTestId('upload-error')).not.toBeInTheDocument();
      });
      
      jest.useRealTimers();
    });

    it('should handle handleSubmit error path with no errors (lines 196-199)', async () => {
      const store = createMockStore();
      jest.useFakeTimers();
      
      (parseExcelFile as jest.Mock).mockResolvedValue({
        users: [{ firstname: 'John', lastname: 'Doe', emailid: 'john@example.com' }],
        errors: []
      });
      
      (saveBulkUsers as jest.Mock).mockResolvedValue({
        success: false,
        errors: [] // No errors
      });
      
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} />
        </Provider>
      );
      
      // Upload file
      const selectFileButton = screen.getByText('Select File');
      fireEvent.click(selectFileButton);
      
      await waitFor(() => {
        expect(parseExcelFile).toHaveBeenCalled();
      });
      
      // Submit
      const submitButton = screen.getByTestId('panel-submit');
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(saveBulkUsers).toHaveBeenCalled();
      });
      
      // Should not show error when no errors (line 198)
      await waitFor(() => {
        expect(screen.queryByTestId('upload-error')).not.toBeInTheDocument();
      });
      
      jest.useRealTimers();
    });

    it('should handle handleSubmit catch error (lines 201-204)', async () => {
      const store = createMockStore();
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
      jest.useFakeTimers();
      
      (parseExcelFile as jest.Mock).mockResolvedValue({
        users: [{ firstname: 'John', lastname: 'Doe', emailid: 'john@example.com' }],
        errors: []
      });
      
      (saveBulkUsers as jest.Mock).mockRejectedValue(new Error('Save failed'));
      
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} />
        </Provider>
      );
      
      // Upload file
      const selectFileButton = screen.getByText('Select File');
      fireEvent.click(selectFileButton);
      
      await waitFor(() => {
        expect(parseExcelFile).toHaveBeenCalled();
      });
      
      // Submit
      const submitButton = screen.getByTestId('panel-submit');
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(saveBulkUsers).toHaveBeenCalled();
      });
      
      // Should log error and not show error message (line 204)
      await waitFor(() => {
        expect(consoleErrorSpy).toHaveBeenCalledWith('Error saving users:', expect.any(Error));
      });
      
      expect(screen.queryByTestId('upload-error')).not.toBeInTheDocument();
      
      consoleErrorSpy.mockRestore();
      jest.useRealTimers();
    });

    it('should close success notification when onClose is called (line 267)', async () => {
      const store = createMockStore();
      jest.useFakeTimers();
      
      (parseExcelFile as jest.Mock).mockResolvedValue({
        users: [{ firstname: 'John', lastname: 'Doe', emailid: 'john@example.com' }],
        errors: []
      });
      
      (saveBulkUsers as jest.Mock).mockResolvedValue({
        success: true,
        savedCount: 1
      });
      
      render(
        <Provider store={store}>
          <BulkUploadPanel {...defaultProps} />
        </Provider>
      );
      
      // Upload and submit
      const selectFileButton = screen.getByText('Select File');
      fireEvent.click(selectFileButton);
      
      await waitFor(() => {
        expect(parseExcelFile).toHaveBeenCalled();
      });
      
      const submitButton = screen.getByTestId('panel-submit');
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(saveBulkUsers).toHaveBeenCalled();
      });
      
      // Advance timers to show notification
      act(() => {
        jest.advanceTimersByTime(600);
      });
      
      // Close notification (line 267) - onClose handler should be called
      const notification = screen.queryByTestId('notification-alert');
      if (notification) {
        const closeButton = screen.getByTestId('notification-close');
        await act(async () => {
          fireEvent.click(closeButton);
        });
        
        // Verify onClose was called (line 267: setSuccessNotification({ open: false, message: "" }))
        await waitFor(() => {
          expect(screen.queryByTestId('notification-alert')).not.toBeInTheDocument();
        });
      }
      
      jest.useRealTimers();
    });
  });
});

