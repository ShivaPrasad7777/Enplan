import React from 'react';
import { render, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import ProcessGroupBox from '../../../src/components/ProcessGroupBox/ProcessGroupBox';

// Mock react-dom createPortal
jest.mock('react-dom', () => ({
  ...jest.requireActual('react-dom'),
  createPortal: (node: React.ReactNode) => node,
}));

// Mock Panel component  
jest.mock('commonApp/Panel', () => {
  const React = require('react');
  return {
    __esModule: true,
    default: ({ onSubmit, children }: any) => 
      React.createElement('div', { 'data-testid': 'mock-panel' },
        children,
        React.createElement('button', { onClick: onSubmit, 'data-testid': 'mock-apply' }, 'Apply')
      )
  };
});

// Mock nifiApiService
jest.mock('../../../src/api/nifi/nifiApiService', () => ({
  __esModule: true,
  nifiApiService: {
    updateProcessor: jest.fn().mockResolvedValue({ success: true }),
    updateProcessGroup: jest.fn().mockResolvedValue({ success: true }),
    deleteProcessGroup: jest.fn().mockResolvedValue({ success: true }),
    getProcessorProperties: jest.fn().mockResolvedValue({ properties: {} }),
  },
}));

describe('ProcessGroupBox Coverage Tests', () => {
  const defaultProps = {
    id: 'test-id',
    name: 'Test Box',
    position: { x: 100, y: 100 },
    runningCount: 0,
    stoppedCount: 0,
    invalidCount: 0,
    disabledCount: 0,
    activeRemotePortCount: 0,
    inactiveRemotePortCount: 0,
    queued: '0 (0 bytes)',
    input: '0 (0 bytes)',
    read: '0 bytes',
    written: '0 bytes',
    output: '0 (0 bytes)',
    upToDateCount: 0,
    locallyModifiedCount: 0,
    staleCount: 0,
    locallyModifiedAndStaleCount: 0,
    syncFailureCount: 0,
  };

  it('should render basic structure', () => {
    const { container } = render(<ProcessGroupBox {...defaultProps} />);
    expect(container).toBeInTheDocument();
  });

  it('should render as processor', () => {
    const { container } = render(
      <ProcessGroupBox {...defaultProps} isProcessor={true} processorType="Test" />
    );
    expect(container.querySelector('[data-testid="process-group-box"]')).toBeInTheDocument();
  });

  it('should handle mouse events', () => {
    const onMouseDown = jest.fn();
    const onClick = jest.fn();
    const onDoubleClick = jest.fn();
    const { container } = render(
      <ProcessGroupBox 
        {...defaultProps}
        onMouseDown={onMouseDown}
        onClick={onClick}
        onDoubleClick={onDoubleClick}
      />
    );
    const box = container.querySelector('[data-testid="process-group-box"]');
    fireEvent.mouseDown(box!);
    fireEvent.click(box!);
    fireEvent.doubleClick(box!);
    expect(onMouseDown).toHaveBeenCalled();
    expect(onClick).toHaveBeenCalled();
    expect(onDoubleClick).toHaveBeenCalled();
  });

  it('should apply selected and dragging states', () => {
    const { container } = render(
      <ProcessGroupBox {...defaultProps} isSelected={true} isDragging={true} />
    );
    const box = container.querySelector('[data-testid="process-group-box"]');
    expect(box).toHaveAttribute('data-selected', 'true');
  });

  it('should handle connection mouse events for processor', () => {
    const onMouseEnter = jest.fn();
    const onMouseLeave = jest.fn();
    const { container } = render(
      <ProcessGroupBox 
        {...defaultProps}
        isProcessor={true}
        onMouseEnterForConnection={onMouseEnter}
        onMouseLeaveForConnection={onMouseLeave}
      />
    );
    const box = container.querySelector('[data-testid="process-group-box"]');
    fireEvent.mouseEnter(box!);
    fireEvent.mouseLeave(box!);
    expect(onMouseEnter).toHaveBeenCalled();
    expect(onMouseLeave).toHaveBeenCalled();
  });

  it('should render with all props populated', () => {
    const { container } = render(
      <ProcessGroupBox 
        {...defaultProps}
        isProcessor={true}
        runningCount={5}
        stoppedCount={3}
        invalidCount={1}
        upToDateCount={10}
        locallyModifiedCount={2}
        staleCount={1}
        queued="100 (10 KB)"
        input="50 (5 KB)"
        output="40 (4 KB)"
        processorType="TestProcessor"
        bundleGroup="org.apache.nifi"
        bundleArtifact="nifi-processors"
        bundleVersion="1.0.0"
        taskTime="10 / 00:05:00.000"
        onDelete={jest.fn()}
        onCopy={jest.fn()}
        onConfigure={jest.fn()}
        parentGroupId="parent-id"
      />
    );
    expect(container).toBeInTheDocument();
  });
});
