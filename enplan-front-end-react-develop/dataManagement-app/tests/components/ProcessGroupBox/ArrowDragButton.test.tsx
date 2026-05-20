import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { ArrowDragButton } from '../../../src/components/ProcessGroupBox/ArrowDragButton';

describe('ArrowDragButton', () => {
  const mockOnMouseDown = jest.fn();
  const defaultProps = {
    isProcessor: true,
    isDragging: false,
    processorId: 'processor-123',
    onMouseDown: mockOnMouseDown,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render arrow button for processor', () => {
    render(<ArrowDragButton {...defaultProps} />);
    const box = document.querySelector('[data-processor-id="processor-123"]') as HTMLElement;
    expect(box).toBeInTheDocument();
  });

  it('should call onMouseDown when mouse down event occurs', () => {
    render(<ArrowDragButton {...defaultProps} />);
    const box = document.querySelector('[data-processor-id="processor-123"]') as HTMLElement;
    fireEvent.mouseDown(box);
    expect(mockOnMouseDown).toHaveBeenCalledTimes(1);
  });

  it('should not call onMouseDown and should stop propagation when box is disabled', () => {
    const parentSpy = jest.fn();
    render(
      <div onMouseDown={parentSpy}>
        <ArrowDragButton {...defaultProps} isBoxDisabled={true} />
      </div>
    );
    const box = document.querySelector('[data-processor-id="processor-123"]') as HTMLElement;
    fireEvent.mouseDown(box);
    expect(mockOnMouseDown).not.toHaveBeenCalled();
    expect(parentSpy).not.toHaveBeenCalled();
  });

  it('should have grab cursor when processor and not dragging', () => {
    render(<ArrowDragButton {...defaultProps} />);
    const box = document.querySelector('[data-processor-id="processor-123"]') as HTMLElement;
    expect(box).toHaveStyle({ cursor: 'grab' });
  });

  it('should have grabbing cursor when processor and dragging', () => {
    render(<ArrowDragButton {...defaultProps} isDragging={true} />);
    const box = document.querySelector('[data-processor-id="processor-123"]') as HTMLElement;
    expect(box).toHaveStyle({ cursor: 'grabbing' });
  });

  it('should have default cursor when not processor', () => {
    render(<ArrowDragButton {...defaultProps} isProcessor={false} />);
    const box = document.querySelector('[data-processor-id]');
    expect(box).not.toBeInTheDocument();
  });

  it('should have reduced opacity when dragging', () => {
    render(<ArrowDragButton {...defaultProps} isDragging={true} />);
    const box = document.querySelector('[data-processor-id="processor-123"]') as HTMLElement;
    expect(box).toHaveStyle({ opacity: '0.3' });
  });

  it('should have full opacity when not dragging', () => {
    render(<ArrowDragButton {...defaultProps} />);
    const box = document.querySelector('[data-processor-id="processor-123"]') as HTMLElement;
    expect(box).toHaveStyle({ opacity: '1' });
  });

  it('should have higher zIndex when dragging', () => {
    render(<ArrowDragButton {...defaultProps} isDragging={true} />);
    const box = document.querySelector('[data-processor-id="processor-123"]') as HTMLElement;
    expect(box).toHaveStyle({ zIndex: '10' });
  });

  it('should have lower zIndex when not dragging', () => {
    render(<ArrowDragButton {...defaultProps} />);
    const box = document.querySelector('[data-processor-id="processor-123"]') as HTMLElement;
    expect(box).toHaveStyle({ zIndex: '1' });
  });

  it('should not have data-processor-id when not processor', () => {
    render(<ArrowDragButton {...defaultProps} isProcessor={false} />);
    const box = document.querySelector('[data-processor-id]');
    expect(box).toBeNull();
  });
});
