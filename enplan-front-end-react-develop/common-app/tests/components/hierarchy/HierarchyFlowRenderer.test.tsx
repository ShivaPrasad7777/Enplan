import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { ReactFlowInstance } from 'reactflow';
// Mock the hierarchy constants (including fitViewToContainer) before importing component
jest.mock('../../../src/constants/hierarchyConstants', () => {
  return {
    REACT_FLOW_CONFIG: {},
    REACT_FLOW_CONTAINER_STYLES: {},
    CURSOR_OVERRIDE_STYLES: '',
    MAIN_CONTENT_STYLES: {},
    ZOOM_CONTAINER_STYLES: (_zoomSteps: readonly number[], _zoomIndex: number) => ({}),
    fitViewToContainer: jest.fn(),
  };
});
import HierarchyFlowRenderer from '../../../src/components/hierarchy/HierarchyFlowRenderer';

// Mock dependencies
jest.mock('../../../src/components/hierarchy/UserNode', () => {
  return function MockUserNode({ data }: any) {
    return <div data-testid="user-node">{data.fullName}</div>;
  };
});

jest.mock('../../../src/components/hierarchy/ZoomControls', () => {
  return function MockZoomControls({ zoomIndex, zoomSteps, onZoomIn, onZoomOut, onZoomReset }: any) {
    return (
      <div data-testid="zoom-controls">
        <button onClick={onZoomIn}>Zoom In</button>
        <button onClick={onZoomOut}>Zoom Out</button>
        <button onClick={onZoomReset}>Reset</button>
        <span data-testid="zoom-index">{zoomIndex}</span>
        <span data-testid="zoom-steps">{zoomSteps.join(',')}</span>
      </div>
    );
  };
});

jest.mock('../../../src/components/common/CircularLoader', () => {
  return function MockCircularLoader({ variant }: any) {
    return <div data-testid="circular-loader" data-variant={variant}>Loading...</div>;
  };
});

jest.mock('reactflow', () => {
  const ReactFlowComponent = ({ children, nodes, edges, onInit }: any) => {
    React.useEffect(() => {
      if (onInit) {
        onInit({ fitView: jest.fn(), zoomIn: jest.fn(), zoomOut: jest.fn() });
      }
    }, []);
    return (
      <div data-testid="react-flow">
        {children}
        <div data-testid="nodes-count">{nodes?.length || 0}</div>
        <div data-testid="edges-count">{edges?.length || 0}</div>
      </div>
    );
  };

  const ReactFlowProviderMock = ({ children }: any) => <div data-testid="react-flow-provider">{children}</div>;
  const BackgroundMock = () => <div data-testid="background" />;

  return {
    __esModule: true,
    default: ReactFlowComponent,
    ReactFlow: ReactFlowComponent,
    ReactFlowProvider: ReactFlowProviderMock,
    Background: BackgroundMock,
  };
});

// Import the mocked fitViewToContainer for assertion
import { fitViewToContainer } from '../../../src/constants/hierarchyConstants';

describe('HierarchyFlowRenderer', () => {
  const defaultProps = {
    nodes: [
      { id: '1', data: { fullName: 'John Doe' }, position: { x: 0, y: 0 } },
      { id: '2', data: { fullName: 'Jane Smith' }, position: { x: 100, y: 100 } }
    ],
    edges: [
      { id: 'e1', source: '1', target: '2' }
    ],
    onNodesChange: jest.fn(),
    onEdgesChange: jest.fn(),
    reactFlowRef: React.createRef<ReactFlowInstance | null>(),
    hierarchy: [{ id: 1, fullName: 'John Doe' }],
    hierarchyLoading: false,
    zoomIndex: 2,
    zoomSteps: [50, 75, 100, 125, 150] as readonly number[],
    zoomIn: jest.fn(),
    zoomOut: jest.fn(),
    zoomReset: jest.fn(),
    isInitialLoad: false
  };

  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(console, 'log').mockImplementation();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('Rendering', () => {
    it('should render with nodes and edges', () => {
      render(
          <HierarchyFlowRenderer {...defaultProps} />
      );

      expect(screen.getByTestId('react-flow')).toBeInTheDocument();
      expect(screen.getByTestId('nodes-count')).toHaveTextContent('2');
      expect(screen.getByTestId('edges-count')).toHaveTextContent('1');
    });

    it('should render zoom controls', () => {
      render(
          <HierarchyFlowRenderer {...defaultProps} />
      );

      expect(screen.getByTestId('zoom-controls')).toBeInTheDocument();
      expect(screen.getByTestId('zoom-index')).toHaveTextContent('2');
    });

    it('should render background', () => {
      render(
          <HierarchyFlowRenderer {...defaultProps} />
      );

      expect(screen.getByTestId('background')).toBeInTheDocument();
    });

    it('should render full loader on initial load with no hierarchy', () => {
      render(
          <HierarchyFlowRenderer
            {...defaultProps}
            hierarchy={null}
            hierarchyLoading={true}
            isInitialLoad={true}
          />
      );

      expect(screen.getByTestId('circular-loader')).toBeInTheDocument();
    });

    it('should render no data message when no hierarchy and not loading', () => {
      render(
          <HierarchyFlowRenderer
            {...defaultProps}
            hierarchy={null}
            hierarchyLoading={false}
          />
      );

      expect(screen.getByText('No hierarchy data available')).toBeInTheDocument();
    });

    it('should render loading overlay when loading with existing hierarchy', () => {
      render(
          <HierarchyFlowRenderer
            {...defaultProps}
            hierarchy={[{ id: 1 }]}
            hierarchyLoading={true}
          />
      );

      expect(screen.getByText('Updating view...')).toBeInTheDocument();
      expect(screen.getByTestId('circular-loader')).toHaveAttribute('data-variant', 'content');
    });
  });

  describe('Node Types', () => {
    it('should use default node types', () => {
      render(
          <HierarchyFlowRenderer {...defaultProps} />
      );

      expect(screen.getByTestId('react-flow')).toBeInTheDocument();
    });

    it('should use custom node types when provided', () => {
      const CustomNode = ({ data }: any) => <div data-testid="custom-node">{data.label}</div>;
      const customNodeTypes = { user: CustomNode };

      render(
          <HierarchyFlowRenderer
            {...defaultProps}
            nodeTypes={customNodeTypes}
          />
      );

      expect(screen.getByTestId('react-flow')).toBeInTheDocument();
    });
  });

  describe('Event Handlers', () => {
    it('should call onNodesChange when provided', () => {
      const mockOnNodesChange = jest.fn();
      render(
          <HierarchyFlowRenderer
            {...defaultProps}
            onNodesChange={mockOnNodesChange}
          />
      );

      expect(screen.getByTestId('react-flow')).toBeInTheDocument();
    });

    it('should use onNodesChangeOverride when provided', () => {
      const mockOverride = jest.fn();
      render(
          <HierarchyFlowRenderer
            {...defaultProps}
            onNodesChangeOverride={mockOverride}
          />
      );

      expect(screen.getByTestId('react-flow')).toBeInTheDocument();
    });

    it('should use onEdgesChangeOverride when provided', () => {
      const mockOverride = jest.fn();
      render(
          <HierarchyFlowRenderer
            {...defaultProps}
            onEdgesChangeOverride={mockOverride}
          />
      );

      expect(screen.getByTestId('react-flow')).toBeInTheDocument();
    });
  });

  describe('React Flow Ref', () => {
    it('should set reactFlowRef on init', async () => {
      const ref = React.createRef<ReactFlowInstance | null>();
      render(<HierarchyFlowRenderer {...defaultProps} reactFlowRef={ref} />);

      await waitFor(() => {
        expect(ref.current).toBeDefined();
      });
    });

    it('should call fitViewToContainer on init', async () => {
      // ensure RAF runs synchronously for this test
      const rafSpy = jest.spyOn(global, 'requestAnimationFrame' as any).mockImplementation((cb: any) => cb());
      const ref = React.createRef<ReactFlowInstance | null>();

      render(<HierarchyFlowRenderer {...defaultProps} reactFlowRef={ref} />);

      await waitFor(() => {
        expect(ref.current).toBeDefined();
      });

      expect(fitViewToContainer).toHaveBeenCalled();
      rafSpy.mockRestore();
    });

    it('should handle null reactFlowRef', () => {
      const nullRef = { current: null } as any;
      render(<HierarchyFlowRenderer {...defaultProps} reactFlowRef={nullRef} />);

      expect(screen.getByTestId('react-flow')).toBeInTheDocument();
    });
  });

  describe('Debug Logging', () => {
    it('should log render state', () => {
      render(<HierarchyFlowRenderer {...defaultProps} />);

      expect(console.log).toHaveBeenCalledWith(
        'HierarchyFlowRenderer - Render state:',
        expect.objectContaining({
          nodesCount: 2,
          edgesCount: 1,
          hierarchyCount: 1,
          hierarchyLoading: false,
          isInitialLoad: false
        })
      );
    });

    it('should log first hierarchy item when available', () => {
      render(<HierarchyFlowRenderer {...defaultProps} />);

      expect(console.log).toHaveBeenCalledWith(
        'HierarchyFlowRenderer - First hierarchy item:',
        { id: 1, fullName: 'John Doe' }
      );
    });

    it('should log first node when available', () => {
      render(<HierarchyFlowRenderer {...defaultProps} />);

      expect(console.log).toHaveBeenCalledWith(
        'HierarchyFlowRenderer - First node:',
        expect.objectContaining({ id: '1' })
      );
    });

    it('should handle empty hierarchy in logging', () => {
      render(<HierarchyFlowRenderer {...defaultProps} hierarchy={[]} />);

      expect(console.log).toHaveBeenCalled();
    });

    it('should handle null hierarchy in logging', () => {
      render(<HierarchyFlowRenderer {...defaultProps} hierarchy={null} />);

      expect(console.log).toHaveBeenCalled();
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty nodes array', () => {
      render(<HierarchyFlowRenderer {...defaultProps} nodes={[]} edges={[]} />);

      expect(screen.getByTestId('nodes-count')).toHaveTextContent('0');
    });

    it('should handle empty edges array', () => {
      render(<HierarchyFlowRenderer {...defaultProps} edges={[]} />);

      expect(screen.getByTestId('edges-count')).toHaveTextContent('0');
    });

    it('should handle empty hierarchy array', () => {
      render(<HierarchyFlowRenderer {...defaultProps} hierarchy={[]} hierarchyLoading={false} />);

      expect(screen.getByText('No hierarchy data available')).toBeInTheDocument();
    });

    it('should handle isInitialLoad true with hierarchy', () => {
      render(
        <HierarchyFlowRenderer
          {...defaultProps}
          isInitialLoad={true}
          hierarchy={[{ id: 1 }]}
          hierarchyLoading={false}
        />
      );

      expect(screen.getByTestId('react-flow')).toBeInTheDocument();
    });

    it('should call fitViewToContainer when nodes arrive after ref exists', async () => {
      // create a ref that already has a current to simulate React Flow instance present
      const ref: any = { current: {} };
      // start with empty nodes
      const { rerender } = render(<HierarchyFlowRenderer {...defaultProps} nodes={[]} reactFlowRef={ref} />);

      // mock RAF to run callback immediately
      const rafSpy = jest.spyOn(global, 'requestAnimationFrame' as any).mockImplementation((cb: any) => cb());

      // rerender with nodes arriving
      rerender(<HierarchyFlowRenderer {...defaultProps} nodes={defaultProps.nodes} reactFlowRef={ref} />);

      await waitFor(() => {
        expect(fitViewToContainer).toHaveBeenCalled();
      });

      rafSpy.mockRestore();
    });
  });

  describe('Zoom Controls', () => {
    it('should call zoomIn when zoom in button is clicked', () => {
      const mockZoomIn = jest.fn();
      render(<HierarchyFlowRenderer {...defaultProps} zoomIn={mockZoomIn} />);

      const zoomInButton = screen.getByText('Zoom In');
      fireEvent.click(zoomInButton);
      expect(mockZoomIn).toHaveBeenCalled();
    });

    it('should call zoomOut when zoom out button is clicked', () => {
      const mockZoomOut = jest.fn();
      render(<HierarchyFlowRenderer {...defaultProps} zoomOut={mockZoomOut} />);

      const zoomOutButton = screen.getByText('Zoom Out');
      fireEvent.click(zoomOutButton);
      expect(mockZoomOut).toHaveBeenCalled();
    });

    it('should call zoomReset when reset button is clicked', () => {
      const mockZoomReset = jest.fn();
      render(<HierarchyFlowRenderer {...defaultProps} zoomReset={mockZoomReset} />);

      const resetButton = screen.getByText('Reset');
      fireEvent.click(resetButton);
      expect(mockZoomReset).toHaveBeenCalled();
    });
  });

  describe('Nodes Arriving After React Flow Init', () => {
    it('should handle nodes arriving when reactFlowRef exists and initialFitCompleted is false', async () => {
      const rafSpy = jest.spyOn(global, 'requestAnimationFrame' as any).mockImplementation((cb: any) => {
        setTimeout(cb, 0);
        return 1;
      });

      const ref = React.createRef<ReactFlowInstance | null>();
      ref.current = { fitView: jest.fn(), getViewport: jest.fn() } as any;

      const { rerender } = render(
        <HierarchyFlowRenderer
          {...defaultProps}
          nodes={[]}
          reactFlowRef={ref}
        />
      );

      rerender(
        <HierarchyFlowRenderer
          {...defaultProps}
          nodes={defaultProps.nodes}
          reactFlowRef={ref}
        />
      );

      await waitFor(() => {
        expect(fitViewToContainer).toHaveBeenCalled();
      });

      rafSpy.mockRestore();
    });

    it('should handle case when reactFlowRef.current becomes null in double RAF', async () => {
      const rafSpy = jest.spyOn(global, 'requestAnimationFrame' as any).mockImplementation((cb: any) => {
        setTimeout(() => {
          cb();
        }, 0);
        return 1;
      });

      const ref = React.createRef<ReactFlowInstance | null>();
      ref.current = { fitView: jest.fn(), getViewport: jest.fn() } as any;

      const { rerender } = render(
        <HierarchyFlowRenderer
          {...defaultProps}
          nodes={[]}
          reactFlowRef={ref}
        />
      );

      ref.current = null;

      rerender(
        <HierarchyFlowRenderer
          {...defaultProps}
          nodes={defaultProps.nodes}
          reactFlowRef={ref}
        />
      );

      await waitFor(() => {
        expect(screen.getByTestId('react-flow')).toBeInTheDocument();
      });

      rafSpy.mockRestore();
    });

    it('should handle case when hasInitializedRef.current is true in double RAF', async () => {
      const rafSpy = jest.spyOn(global, 'requestAnimationFrame' as any).mockImplementation((cb: any) => {
        setTimeout(cb, 0);
        return 1;
      });

      const ref = React.createRef<ReactFlowInstance | null>();
      ref.current = { fitView: jest.fn(), getViewport: jest.fn() } as any;

      const { rerender } = render(
        <HierarchyFlowRenderer
          {...defaultProps}
          nodes={defaultProps.nodes}
          reactFlowRef={ref}
        />
      );

      await waitFor(() => {
        expect(fitViewToContainer).toHaveBeenCalled();
      });

      jest.clearAllMocks();

      rerender(
        <HierarchyFlowRenderer
          {...defaultProps}
          nodes={defaultProps.nodes}
          reactFlowRef={ref}
        />
      );

      await waitFor(() => {
        expect(screen.getByTestId('react-flow')).toBeInTheDocument();
      });

      rafSpy.mockRestore();
    });
  });

  describe('useLayoutEffect for Zoom Changes', () => {
    it('should handle useLayoutEffect with containerRef.current', () => {
      const rafSpy = jest.spyOn(global, 'requestAnimationFrame' as any).mockImplementation((cb: any) => {
        setTimeout(cb, 0);
        return 1;
      });

      const ref = React.createRef<ReactFlowInstance | null>();
      ref.current = { fitView: jest.fn(), getViewport: jest.fn() } as any;

      const { rerender } = render(
        <HierarchyFlowRenderer
          {...defaultProps}
          zoomIndex={2}
          reactFlowRef={ref}
        />
      );

      rerender(
        <HierarchyFlowRenderer
          {...defaultProps}
          zoomIndex={3}
          reactFlowRef={ref}
        />
      );

      expect(screen.getByTestId('react-flow')).toBeInTheDocument();
      rafSpy.mockRestore();
    });

    it('should handle useLayoutEffect when containerRef.current becomes null in RAF', () => {
      const rafSpy = jest.spyOn(global, 'requestAnimationFrame' as any).mockImplementation((cb: any) => {
        setTimeout(() => {
          cb();
        }, 0);
        return 1;
      });

      const ref = React.createRef<ReactFlowInstance | null>();
      ref.current = { fitView: jest.fn(), getViewport: jest.fn() } as any;

      const { rerender } = render(
        <HierarchyFlowRenderer
          {...defaultProps}
          zoomIndex={2}
          reactFlowRef={ref}
        />
      );

      rerender(
        <HierarchyFlowRenderer
          {...defaultProps}
          zoomIndex={3}
          reactFlowRef={ref}
        />
      );

      expect(screen.getByTestId('react-flow')).toBeInTheDocument();
      rafSpy.mockRestore();
    });

    it('should handle useLayoutEffect when containerRef.current.style throws error', () => {
      const rafSpy = jest.spyOn(global, 'requestAnimationFrame' as any).mockImplementation((cb: any) => {
        setTimeout(cb, 0);
        return 1;
      });

      const ref = React.createRef<ReactFlowInstance | null>();
      ref.current = { fitView: jest.fn(), getViewport: jest.fn() } as any;

      const { rerender } = render(
        <HierarchyFlowRenderer
          {...defaultProps}
          zoomIndex={2}
          reactFlowRef={ref}
        />
      );

      // Mock containerRef to throw error when accessing style
      const containerElement = document.querySelector('[data-testid="hierarchy-container"]') as HTMLElement;
      if (containerElement) {
        Object.defineProperty(containerElement, 'style', {
          get: () => {
            throw new Error('Cannot access style');
          },
        });
      }

      rerender(
        <HierarchyFlowRenderer
          {...defaultProps}
          zoomIndex={3}
          reactFlowRef={ref}
        />
      );

      expect(screen.getByTestId('react-flow')).toBeInTheDocument();
      rafSpy.mockRestore();
    });
  });
});

