import React from 'react';
import { render } from '@testing-library/react';
import '@testing-library/jest-dom';
import { ArrowDragOverlay } from '../../../src/components/ProcessGroupBox/ArrowDragOverlay';

// Mock createPortal
jest.mock('react-dom', () => ({
  ...jest.requireActual('react-dom'),
  createPortal: (node: React.ReactNode, container: Element) => node,
}));

describe('ArrowDragOverlay', () => {
  const mockArrowBoxRef = React.createRef<HTMLDivElement>();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should return null when not dragging', () => {
    const { container } = render(
      <ArrowDragOverlay
        isDragging={false}
        position={{ x: 100, y: 200 }}
        arrowBoxRef={mockArrowBoxRef}
      />
    );
    expect(container.firstChild).toBeNull();
  });

  it('should return null when position is null', () => {
    const { container } = render(
      <ArrowDragOverlay
        isDragging={true}
        position={null}
        arrowBoxRef={mockArrowBoxRef}
      />
    );
    expect(container.firstChild).toBeNull();
  });

  it('should render overlay when dragging with position', () => {
    const { container } = render(
      <ArrowDragOverlay
        isDragging={true}
        position={{ x: 100, y: 200 }}
        arrowBoxRef={mockArrowBoxRef}
      />
    );
    const box = container.querySelector('div');
    expect(box).toBeInTheDocument();
  });

  it('should position overlay correctly based on position prop', () => {
    const { container } = render(
      <ArrowDragOverlay
        isDragging={true}
        position={{ x: 150, y: 250 }}
        arrowBoxRef={mockArrowBoxRef}
      />
    );
    const box = container.querySelector('div') as HTMLElement;
    expect(box).toHaveStyle({ left: '140px' }); // position.x - 10
    expect(box).toHaveStyle({ top: '240px' }); // position.y - 10
  });

  it('should have fixed position styling', () => {
    const { container } = render(
      <ArrowDragOverlay
        isDragging={true}
        position={{ x: 100, y: 200 }}
        arrowBoxRef={mockArrowBoxRef}
      />
    );
    const box = container.querySelector('div') as HTMLElement;
    expect(box).toHaveStyle({ position: 'fixed' });
    expect(box).toHaveStyle({ pointerEvents: 'none' });
    expect(box).toHaveStyle({ zIndex: '99999' });
  });

  it('should return null when document is undefined', () => {
    const originalDocument = global.document;
    // @ts-ignore
    global.document = undefined;
    
    const { container } = render(
      <ArrowDragOverlay
        isDragging={true}
        position={{ x: 100, y: 200 }}
        arrowBoxRef={mockArrowBoxRef}
      />
    );
    expect(container.firstChild).toBeNull();
    
    global.document = originalDocument;
  });
});
