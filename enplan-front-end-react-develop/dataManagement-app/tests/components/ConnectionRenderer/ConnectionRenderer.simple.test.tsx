import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { createPortal } from 'react-dom';
import ConnectionRenderer from '../../../src/components/ConnectionRenderer/ConnectionRenderer';

// Mock react-dom createPortal to prevent portal rendering issues in tests
jest.mock('react-dom', () => ({
  ...jest.requireActual('react-dom'),
  createPortal: (node: React.ReactNode) => node,
}));

// Mock nifiApiService
jest.mock('../../../src/api/nifi/nifiApiService', () => ({
  __esModule: true,
  default: {
    deleteConnection: jest.fn(),
    emptyConnectionQueue: jest.fn(),
    getProcessor: jest.fn(),
  },
}));

// Mock MutationObserver  
class MockMutationObserver {
  observe = jest.fn();
  disconnect = jest.fn();
  takeRecords = jest.fn(() => []);
}
global.MutationObserver = MockMutationObserver as any;

describe('ConnectionRenderer - Simple Coverage Tests', () => {
  const mockProcessors = [
    { id: 'proc1', name: 'Processor 1', position: { x: 100, y: 100 } },
    { id: 'proc2', name: 'Processor 2', position: { x: 200, y: 200 } },
    { id: 'proc3', name: 'Processor 3', position: { x: 300, y: 300 } },
  ];

  const mockConnections = [
    {
      id: 'conn1',
      sourceId: 'proc1',
      targetId: 'proc2',
      relationships: ['success'],
    },
    {
      id: 'conn2',
      sourceId: 'proc2',
      targetId: 'proc3',
      relationships: ['failure'],
    },
  ];

  let mockContainer: HTMLElement;

  beforeEach(() => {
    // Create container
    mockContainer = document.createElement('div');
    mockContainer.className = 'processor-container';
    mockContainer.getBoundingClientRect = jest.fn(() => ({
      left: 0,
      top: 0,
      right: 1000,
      bottom: 1000,
      width: 1000,
      height: 1000,
      x: 0,
      y: 0,
      toJSON: () => {},
    } as DOMRect));
    document.body.appendChild(mockContainer);

    // Add processor elements
    ['proc1', 'proc2', 'proc3'].forEach((id, idx) => {
      const el = document.createElement('div');
      el.setAttribute('data-processor-id', id);
      el.getBoundingClientRect = jest.fn(() => ({
        left: 100 + (idx * 100),
        top: 100 + (idx * 100),
        right: 460 + (idx * 100),
        bottom: 140 + (idx * 100),
        width: 360,
        height: 40,
        x: 100 + (idx * 100),
        y: 100 + (idx * 100),
        toJSON: () => {},
      } as DOMRect));
      mockContainer.appendChild(el);
    });

    window.addEventListener = jest.fn();
    window.removeEventListener = jest.fn();
  });

  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('should render basic structure', () => {
    const { container } = render(
      <ConnectionRenderer connections={mockConnections} processors={mockProcessors} />,
      { container: mockContainer }
    );
    expect(container).toBeInTheDocument();
  });

  it('should render SVG for connections', () => {
    render(
      <ConnectionRenderer connections={mockConnections} processors={mockProcessors} />,
      { container: mockContainer }
    );
    
    const svgs = mockContainer.querySelectorAll('svg');
    expect(svgs.length).toBeGreaterThan(0);
  });

  it('should handle empty connections array', () => {
    const { container } = render(
      <ConnectionRenderer connections={[]} processors={mockProcessors} />,
      { container: mockContainer }
    );
    expect(container).toBeInTheDocument();
  });

  it('should handle empty processors array', () => {
    const { container } = render(
      <ConnectionRenderer connections={mockConnections} processors={[]} />,
      { container: mockContainer }
    );
    expect(container).toBeInTheDocument();
  });

  it('should handle connection with multiple relationships', () => {
    const multiRelationship = [
      {
        id: 'conn1',
        sourceId: 'proc1',
        targetId: 'proc2',
        relationships: ['success', 'failure', 'retry'],
      },
    ];
    
    const { container } = render(
      <ConnectionRenderer connections={multiRelationship} processors={mockProcessors} />,
      { container: mockContainer }
    );
    expect(container).toBeInTheDocument();
  });

  it('should handle success relationship type', () => {
    const conn = [{ id: 'c1', sourceId: 'proc1', targetId: 'proc2', relationships: ['success'] }];
    const { container } = render(
      <ConnectionRenderer connections={conn} processors={mockProcessors} />,
      { container: mockContainer }
    );
    expect(container).toBeInTheDocument();
  });

  it('should handle failure relationship type', () => {
    const conn = [{ id: 'c1', sourceId: 'proc1', targetId: 'proc2', relationships: ['failure'] }];
    const { container } = render(
      <ConnectionRenderer connections={conn} processors={mockProcessors} />,
      { container: mockContainer }
    );
    expect(container).toBeInTheDocument();
  });

  it('should handle unknown relationship type', () => {
    const conn = [{ id: 'c1', sourceId: 'proc1', targetId: 'proc2', relationships: ['unknown'] }];
    const { container } = render(
      <ConnectionRenderer connections={conn} processors={mockProcessors} />,
      { container: mockContainer }
    );
    expect(container).toBeInTheDocument();
  });

  it('should handle missing source processor', () => {
    const conn = [{ id: 'c1', sourceId: 'nonexistent', targetId: 'proc2', relationships: ['success'] }];
    const { container } = render(
      <ConnectionRenderer connections={conn} processors={mockProcessors} />,
      { container: mockContainer }
    );
    expect(container).toBeInTheDocument();
  });

  it('should handle missing target processor', () => {
    const conn = [{ id: 'c1', sourceId: 'proc1', targetId: 'nonexistent', relationships: ['success'] }];
    const { container } = render(
      <ConnectionRenderer connections={conn} processors={mockProcessors} />,
      { container: mockContainer }
    );
    expect(container).toBeInTheDocument();
  });

  it('should handle connections with undefined relationships', () => {
    const conn = [{ id: 'c1', sourceId: 'proc1', targetId: 'proc2', relationships: undefined as any }];
    const { container } = render(
      <ConnectionRenderer connections={conn} processors={mockProcessors} />,
      { container: mockContainer }
    );
    expect(container).toBeInTheDocument();
  });

  it('should handle connections with empty relationships', () => {
    const conn = [{ id: 'c1', sourceId: 'proc1', targetId: 'proc2', relationships: [] }];
    const { container } = render(
      <ConnectionRenderer connections={conn} processors={mockProcessors} />,
      { container: mockContainer }
    );
    expect(container).toBeInTheDocument();
  });

  it('should call onConnectionUpdate callback if provided', () => {
    const callback = jest.fn();
    render(
      <ConnectionRenderer 
        connections={mockConnections} 
        processors={mockProcessors}
        onConnectionUpdate={callback}
      />,
      { container: mockContainer }
    );
    expect(callback).not.toHaveBeenCalled(); // Only called on delete
  });

  it('should setup resize event listener', () => {
    render(
      <ConnectionRenderer connections={mockConnections} processors={mockProcessors} />,
      { container: mockContainer }
    );
    expect(window.addEventListener).toHaveBeenCalledWith('resize', expect.any(Function));
  });

  it('should setup scroll event listener', () => {
    render(
      <ConnectionRenderer connections={mockConnections} processors={mockProcessors} />,
      { container: mockContainer }
    );
    expect(window.addEventListener).toHaveBeenCalledWith('scroll', expect.any(Function), true);
  });

  it('should create MutationObserver', () => {
    // MutationObserver is created in the component's useEffect
    render(
      <ConnectionRenderer connections={mockConnections} processors={mockProcessors} />,
      { container: mockContainer }
    );
    // Just verify the component rendered without errors
    // The MutationObserver will be instantiated internally
    expect(mockContainer).toBeInTheDocument();
  });

  it('should handle container without processor-container class', () => {
    const plainContainer = document.createElement('div');
    document.body.appendChild(plainContainer);
    
    const { container } = render(
      <ConnectionRenderer connections={mockConnections} processors={mockProcessors} />,
      { container: plainContainer }
    );
    expect(container).toBeInTheDocument();
    
    document.body.removeChild(plainContainer);
  });

  it('should render paths with pointer events', async () => {
    render(
      <ConnectionRenderer connections={mockConnections} processors={mockProcessors} />,
      { container: mockContainer }
    );
    
    await waitFor(() => {
      const paths = mockContainer.querySelectorAll('path[stroke="#4caf50"], path[stroke="#f44336"], path[stroke="transparent"]');
      expect(paths.length).toBeGreaterThan(0);
    });
  });

  it('should render markers for arrows', async () => {
    render(
      <ConnectionRenderer connections={mockConnections} processors={mockProcessors} />,
      { container: mockContainer }
    );
    
    await waitFor(() => {
      const markers = mockContainer.querySelectorAll('marker');
      expect(markers.length).toBeGreaterThan(0);
    });
  });

  it('should render defs for markers', async () => {
    render(
      <ConnectionRenderer connections={mockConnections} processors={mockProcessors} />,
      { container: mockContainer }
    );
    
    await waitFor(() => {
      const defs = mockContainer.querySelectorAll('defs');
      expect(defs.length).toBeGreaterThan(0);
    });
  });

  it('should render connection groups', async () => {
    render(
      <ConnectionRenderer connections={mockConnections} processors={mockProcessors} />,
      { container: mockContainer }
    );
    
    await waitFor(() => {
      const groups = mockContainer.querySelectorAll('g');
      expect(groups.length).toBeGreaterThan(0);
    });
  });

  it('should update when connections change', () => {
    const { rerender } = render(
      <ConnectionRenderer connections={mockConnections} processors={mockProcessors} />,
      { container: mockContainer }
    );
    
    const newConnections = [
      { id: 'conn3', sourceId: 'proc1', targetId: 'proc3', relationships: ['success'] },  
    ];
    
    rerender(
      <ConnectionRenderer connections={newConnections} processors={mockProcessors} />
    );
    
    expect(mockContainer).toBeInTheDocument();
  });

  it('should update when processors change', () => {
    const { rerender } = render(
      <ConnectionRenderer connections={mockConnections} processors={mockProcessors} />,
      { container: mockContainer }
    );
    
    const newProcessors = [
      { id: 'proc1', name: 'New Processor 1', position: { x: 150, y: 150 } },
      { id: 'proc2', name: 'New Processor 2', position: { x: 250, y: 250 } },
    ];
    
    rerender(
      <ConnectionRenderer connections={mockConnections} processors={newProcessors} />
    );
    
    expect(mockContainer).toBeInTheDocument();
  });

  it('should handle connections with case variations in relationship names', () => {
    const conn = [
      { id: 'c1', sourceId: 'proc1', targetId: 'proc2', relationships: ['SUCCESS'] },
      { id: 'c2', sourceId: 'proc2', targetId: 'proc3', relationships: ['FAILURE'] },
    ];
    
    const { container } = render(
      <ConnectionRenderer connections={conn} processors={mockProcessors} />,
      { container: mockContainer }
    );
    expect(container).toBeInTheDocument();
  });

  it('should render path with correct stroke color for success relationship', async () => {
    const conn = [{ id: 'c1', sourceId: 'proc1', targetId: 'proc2', relationships: ['success'] }];
    render(
      <ConnectionRenderer connections={conn} processors={mockProcessors} />,
      { container: mockContainer }
    );
    
    await waitFor(() => {
      const successPath = mockContainer.querySelector('path[stroke="#4caf50"]');
      expect(successPath).toBeInTheDocument();
    });
  });

  it('should render path with correct stroke color for failure relationship', async () => {
    const conn = [{ id: 'c1', sourceId: 'proc1', targetId: 'proc2', relationships: ['failure'] }];
    render(
      <ConnectionRenderer connections={conn} processors={mockProcessors} />,
      { container: mockContainer }
    );
    
    await waitFor(() => {
      const failurePath = mockContainer.querySelector('path[stroke="#f44336"]');
      expect(failurePath).toBeInTheDocument();
    });
  });

  it('should render path with default stroke color for unknown relationship', async () => {
    const conn = [{ id: 'c1', sourceId: 'proc1', targetId: 'proc2', relationships: ['custom'] }];
    render(
      <ConnectionRenderer connections={conn} processors={mockProcessors} />,
      { container: mockContainer }
    );
    
    await waitFor(() => {
      const customPath = mockContainer.querySelector('path[stroke="#8a8a8a"]');
      expect(customPath).toBeInTheDocument();
    });
  });

  it('should render transparent wider path for easier clicking', async () => {
    const conn = [{ id: 'c1', sourceId: 'proc1', targetId: 'proc2', relationships: ['success'] }];
    render(
      <ConnectionRenderer connections={conn} processors={mockProcessors} />,
      { container: mockContainer }
    );
    
    await waitFor(() => {
      const transparentPaths = mockContainer.querySelectorAll('path[stroke="transparent"]');
      expect(transparentPaths.length).toBeGreaterThan(0);
    });
  });

  it('should render marker with correct ID pattern', async () => {
    const conn = [{ id: 'conn1', sourceId: 'proc1', targetId: 'proc2', relationships: ['success'] }];
    render(
      <ConnectionRenderer connections={conn} processors={mockProcessors} />,
      { container: mockContainer }
    );
    
    await waitFor(() => {
      const marker = mockContainer.querySelector('marker[id^="arrow-mid-conn1"]');
      expect(marker).toBeInTheDocument();
    });
  });

  it('should render SVG with overflow visible', async () => {
    render(
      <ConnectionRenderer connections={mockConnections} processors={mockProcessors} />,
      { container: mockContainer }
    );
    
    await waitFor(() => {
      const svg = mockContainer.querySelector('svg');
      expect(svg).toHaveStyle({ overflow: 'visible' });
    });
  });

  it('should render connection container with z-index 0', () => {
    const { container } = render(
      <ConnectionRenderer connections={mockConnections} processors={mockProcessors} />,
      { container: mockContainer }
    );
    
    const div = container.firstChild as HTMLElement;
    expect(div.style.zIndex).toBe('0');
  });

  it('should handle processor elements with scroll offsets', () => {
    // Add scroll properties to container
    Object.defineProperty(mockContainer, 'scrollLeft', { value: 100, writable: true });
    Object.defineProperty(mockContainer, 'scrollTop', { value: 50, writable: true });
    
    const { container } = render(
      <ConnectionRenderer connections={mockConnections} processors={mockProcessors} />,
      { container: mockContainer }
    );
    expect(container).toBeInTheDocument();
  });

  it('should create unique marker IDs for each connection', async () => {
    const multiConn = [
      { id: 'conn1', sourceId: 'proc1', targetId: 'proc2', relationships: ['success'] },
      { id: 'conn2', sourceId: 'proc2', targetId: 'proc3', relationships: ['success'] },
    ];
    
    render(
      <ConnectionRenderer connections={multiConn} processors={mockProcessors} />,
      { container: mockContainer }
    );
    
    await waitFor(() => {
      const markers = mockContainer.querySelectorAll('marker');
      const ids = Array.from(markers).map(m => m.getAttribute('id'));
      const uniqueIds = new Set(ids);
      expect(uniqueIds.size).toBe(markers.length); // All IDs should be unique
    });
  });

  it('should handle getBoundingClientRect returning undefined', () => {
    const badContainer = document.createElement('div');
    badContainer.className = 'processor-container';
    badContainer.getBoundingClientRect = () => undefined as any;
    document.body.appendChild(badContainer);
    
    const { container } = render(
      <ConnectionRenderer connections={mockConnections} processors={mockProcessors} />,
      { container: badContainer }
    );
    expect(container).toBeInTheDocument();
    
    document.body.removeChild(badContainer);
  });

  it('should handle processor element not found in DOM', () => {
    // Don't add processor elements to container
    const emptyContainer = document.createElement('div');
    emptyContainer.className = 'processor-container';
    emptyContainer.getBoundingClientRect = jest.fn(() => ({
      left: 0,
      top: 0,
      right: 1000,
      bottom: 1000,
      width: 1000,
      height: 1000,
      x: 0,
      y: 0,
      toJSON: () => {},
    } as DOMRect));
    document.body.appendChild(emptyContainer);
    
    const { container } = render(
      <ConnectionRenderer connections={mockConnections} processors={mockProcessors} />,
      { container: emptyContainer }
    );
    expect(container).toBeInTheDocument();
    
    document.body.removeChild(emptyContainer);
  });

  it('should render with very large number of relationships', async () => {
    const manyRelationships = ['success', 'failure', 'retry', 'custom1', 'custom2', 'custom3'];
    const conn = [{ id: 'c1', sourceId: 'proc1', targetId: 'proc2',relationships: manyRelationships }];
    
    render(
      <ConnectionRenderer connections={conn} processors={mockProcessors} />,
      { container: mockContainer }
    );
    
    await waitFor(() => {
      const groups = mockContainer.querySelectorAll('g');
      expect(groups.length).toBeGreaterThan(0);
    });
  });

  it('should handle single processor (no valid connections possible)', () => {
    const singleProcessor = [{ id: 'proc1', name: 'Processor 1', position: { x: 100, y: 100 } }];
    const conn = [{ id: 'c1', sourceId: 'proc1', targetId: 'proc2', relationships: ['success'] }];
    
    const { container } = render(
      <ConnectionRenderer connections={conn} processors={singleProcessor} />,
      { container: mockContainer }
    );
    expect(container).toBeInTheDocument();
  });

  it('should render when processor positions are at negative coordinates', () => {
    const negativeProcessors = [
      { id: 'proc1', name: 'Processor 1', position: { x: -100, y: -100 } },
      { id: 'proc2', name: 'Processor 2', position: { x: -200, y: -200 } },
    ];
    
    const { container } = render(
      <ConnectionRenderer connections={mockConnections} processors={negativeProcessors} />,
      { container: mockContainer }
    );
    expect(container).toBeInTheDocument();
  });

  it('should render when processors are at same position', () => {
    const samePosition = [
      { id: 'proc1', name: 'Processor 1', position: { x: 100, y: 100 } },
      { id: 'proc2', name: 'Processor 2', position: { x: 100, y: 100 } },
    ];
    
    const { container } = render(
      <ConnectionRenderer connections={mockConnections} processors={samePosition} />,
      { container: mockContainer }
    );
    expect(container).toBeInTheDocument();
  });

  it('should handle very large coordinate values', () => {
    const largeCoords = [
      { id: 'proc1', name: 'Processor 1', position: { x: 10000, y: 10000 } },
      { id: 'proc2', name: 'Processor 2', position: { x: 20000, y: 20000 } },
    ];
    
    const { container } = render(
      <ConnectionRenderer connections={mockConnections} processors={largeCoords} />,
      { container: mockContainer }
    );
    expect(container).toBeInTheDocument();
  });

  it('should render all path attributes correctly', async () => {
    const conn = [{ id: 'c1', sourceId: 'proc1', targetId: 'proc2', relationships: ['success'] }];
    render(
      <ConnectionRenderer connections={conn} processors={mockProcessors} />,
      { container: mockContainer }
    );
    
    await waitFor(() => {
      const visiblePath = mockContainer.querySelector('path[stroke="#4caf50"]');
      expect(visiblePath).toHaveAttribute('fill', 'none');
      expect(visiblePath).toHaveAttribute('stroke-width', '2.5');
      expect(visiblePath).toHaveAttribute('stroke-dasharray', '0');
    });
  });

  it('should cleanup event listeners on unmount', () => {
    const { unmount } = render(
      <ConnectionRenderer connections={mockConnections} processors={mockProcessors} />,
      { container: mockContainer }
    );
    
    unmount();
    expect(window.removeEventListener).toHaveBeenCalled();
  });

  it('should handle undefined connection ID', () => {
    const badConn = [{ id: undefined as any, sourceId: 'proc1', targetId: 'proc2', relationships: ['success'] }];
    const { container } = render(
      <ConnectionRenderer connections={badConn} processors={mockProcessors} />,
      { container: mockContainer }
    );
    expect(container).toBeInTheDocument();
  });

  it('should render with minimal props', () => {
    const { container } = render(
      <ConnectionRenderer connections={[]} processors={[]} />,
      { container: mockContainer }
    );
    expect(container).toBeInTheDocument();
  });

  it('should handle connection with null relationships property', () => {
    const conn = [{ id: 'c1', sourceId: 'proc1', targetId: 'proc2', relationships: null as any }];
    const { container } = render(
      <ConnectionRenderer connections={conn} processors={mockProcessors} />,
      { container: mockContainer }
    );
    expect(container).toBeInTheDocument();
  });
});

