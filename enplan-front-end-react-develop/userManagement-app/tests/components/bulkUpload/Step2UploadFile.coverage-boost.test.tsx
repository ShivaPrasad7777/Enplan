import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import Step2UploadFile from '../../../src/components/bulkUpload/Step2UploadFile';

// Reuse existing mocks for ErrorDisplay and Carbon icons from other tests via jest auto-mock

describe('Step2UploadFile Coverage Boost', () => {
  const onFileSelect = jest.fn();
  const onRemoveFile = jest.fn();
  const onError = jest.fn();
  const onDisplayComplete = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    // Ensure we are not in test env for animation branch test
    // preserve previous NODE_ENV and set development for this test
    (global as any).__prevNodeEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = 'development';
    jest.useFakeTimers();
    // Provide a mock for requestAnimationFrame/ cancelAnimationFrame / performance.now
    (global as any).requestAnimationFrame = (cb: any) => setTimeout(() => cb(Date.now()), 16) as any;
    (global as any).cancelAnimationFrame = (id: any) => clearTimeout(id);
    (global as any).performance = { now: () => Date.now() } as any;
  });

  afterEach(() => {
    jest.useRealTimers();
    delete (global as any).requestAnimationFrame;
    delete (global as any).cancelAnimationFrame;
    delete (global as any).performance;
    if ((global as any).__prevNodeEnv !== undefined) {
      process.env.NODE_ENV = (global as any).__prevNodeEnv;
      delete (global as any).__prevNodeEnv;
    }
  });

  it('animates display progress and calls onDisplayComplete at 100%', () => {
    render(
      <Step2UploadFile
        onFileSelect={onFileSelect}
        onRemoveFile={onRemoveFile}
        onError={onError}
        uploadedFile={new File(['a'], 'f.xlsx')}
        uploadProgress={0}
        uploadError={null}
        isUploading={false}
        onDisplayComplete={onDisplayComplete}
      />
    );

    // Update prop by re-rendering with higher progress to trigger animation
    render(
      <Step2UploadFile
        onFileSelect={onFileSelect}
        onRemoveFile={onRemoveFile}
        onError={onError}
        uploadedFile={new File(['a'], 'f.xlsx')}
        uploadProgress={100}
        uploadError={null}
        isUploading={false}
        onDisplayComplete={onDisplayComplete}
      />
    );

    // Fast-forward timers to allow requestAnimationFrame-driven animation to run
    act(() => {
      jest.advanceTimersByTime(1000);
    });

    // Expect that onDisplayComplete was called
    expect(onDisplayComplete).toHaveBeenCalled();

    // The UI should show 100%
    expect(screen.getByText('100%')).toBeInTheDocument();
  });

  it('handles click on select when fileInputRef is missing and isUploading true', () => {
    // Simulate uploading state - Select File button should be disabled
    render(
      <Step2UploadFile
        onFileSelect={onFileSelect}
        onRemoveFile={onRemoveFile}
        onError={onError}
        uploadedFile={null}
        uploadProgress={0}
        uploadError={null}
        isUploading={true}
      />
    );

    const selectButton = screen.getByText('Select File');
    expect(selectButton).toBeDisabled();
    // Click should not throw
    fireEvent.click(selectButton);
  });

  it('calls onError when handling drop with oversized file while not uploading', () => {
    render(
      <Step2UploadFile
        onFileSelect={onFileSelect}
        onRemoveFile={onRemoveFile}
        onError={onError}
        uploadedFile={null}
        uploadProgress={0}
        uploadError={null}
        isUploading={false}
      />
    );

    const uploadArea = screen.getByText('Drag and drop the filled file here').closest('div');
    const largeFile = new File([new ArrayBuffer(5 * 1024 * 1024)], 'big.xlsx');

    const dropEvent = new Event('drop', { bubbles: true, cancelable: true }) as any;
    dropEvent.preventDefault = jest.fn();
    dropEvent.stopPropagation = jest.fn();
    dropEvent.dataTransfer = { files: [largeFile] };

    if (uploadArea) {
      fireEvent.drop(uploadArea, dropEvent);
    }

    expect(onError).toHaveBeenCalledWith('The file exceeds the maximum allowed size of 4 MB.');
    expect(onFileSelect).not.toHaveBeenCalled();
  });
});
