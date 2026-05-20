import React from 'react';
import { render, screen, act } from '@testing-library/react';

// Mock reactflow hooks to use React state so the hook under test can operate normally
jest.mock('reactflow', () => {
  const React = require('react');
  return {
    useNodesState: (initial: any) => React.useState(initial),
    useEdgesState: (initial: any) => React.useState(initial),
  };
});

// Mock fitView utility so we can assert calls without needing real DOM layout
jest.mock('../../src/constants/hierarchyConstants', () => ({
  fitViewToContainer: jest.fn(),
}));

import { useHierarchyDataProcessing, calculateHierarchyCount } from '../../src/hooks/useHierarchyDataProcessing';

describe('useHierarchyDataProcessing hook and utilities', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.useRealTimers();
  });

  it('calculateHierarchyCount returns 0 for null and correct count for arrays', () => {
    expect(calculateHierarchyCount(null)).toBe(0);
    expect(calculateHierarchyCount([1, 2, 3])).toBe(3);
  });

  it('when loading or no hierarchy processedData is empty', () => {
    const TestComponent: React.FC<{ hierarchy: any[] | null; loading: boolean }> = ({ hierarchy, loading }) => {
      const { nodes, edges } = useHierarchyDataProcessing({
        hierarchy,
        hierarchyLoading: loading,
        processor: {
          mapData: (d: any) => d,
          processData: () => ({ nodes: [], edges: [] }),
        } as any,
        reactFlowRef: React.createRef(),
      });
      return (
        <div>
          <div data-testid="nodes">{JSON.stringify(nodes)}</div>
          <div data-testid="edges">{JSON.stringify(edges)}</div>
        </div>
      );
    };

    const { rerender } = render(<TestComponent hierarchy={null} loading={true} />);
    expect(screen.getByTestId('nodes').textContent).toBe('[]');
    expect(screen.getByTestId('edges').textContent).toBe('[]');

    // When loading false but still null hierarchy
    rerender(<TestComponent hierarchy={null} loading={false} />);
    expect(screen.getByTestId('nodes').textContent).toBe('[]');
  });

  it('uses processor.mapData, processData and applyLayout to produce nodes and edges', () => {
    const TestComponent: React.FC<{ hierarchy: any[] }> = ({ hierarchy }) => {
      const mockProcessor = {
        mapData: (item: any) => ({ id: item.id, name: item.name }),
        processData: (mapped: any[]) => ({
          nodes: mapped.map(m => ({ id: String(m.id), data: { label: m.name } })),
          edges: [],
        }),
        applyLayout: (nodes: any[], edges: any[]) => ({
          nodes: nodes.map(n => ({ ...n, position: { x: 0, y: 0 } })),
          edges,
        }),
      } as any;

      const { nodes } = useHierarchyDataProcessing({
        hierarchy,
        hierarchyLoading: false,
        processor: mockProcessor,
        reactFlowRef: React.createRef(),
      });

      return <div data-testid="label">{nodes[0]?.data?.label ?? ''}</div>;
    };

    render(<TestComponent hierarchy={[{ id: 1, name: 'Alice' }]} />);
    expect(screen.getByTestId('label').textContent).toBe('Alice');
  });

  it('preserveZoomOnViewChange path calls fitView and restores zoom', () => {
    jest.useFakeTimers();
    const fitViewModule = require('../../src/constants/hierarchyConstants');

    const setViewport = jest.fn();
    // getViewport should return zoom 2.0 consistently to trigger preserveZoom path
    const getViewport = jest.fn(() => ({ x: 0, y: 0, zoom: 2.0 }));

    const reactFlowRef = { current: { getViewport, setViewport } } as any;

    const TestComponent: React.FC<{ hierarchy: any[] }> = ({ hierarchy }) => {
      const mockProcessor = {
        mapData: (item: any) => ({ id: item.id }),
        processData: (mapped: any[]) => ({ nodes: mapped.map(m => ({ id: String(m.id), data: { label: m.id } })), edges: [] }),
      } as any;

      useHierarchyDataProcessing({
        hierarchy,
        hierarchyLoading: false,
        processor: mockProcessor,
        reactFlowRef,
        preserveZoomOnViewChange: true,
      });

      return <div />;
    };

    const { rerender } = render(<TestComponent hierarchy={[{ id: 'x' }]} />);

    // initial render triggers initial fitView (isInitialLoad path)
    act(() => {
      jest.advanceTimersByTime(0);
    });
    expect(fitViewModule.fitViewToContainer).toHaveBeenCalled();

    jest.clearAllMocks();

    // Now change hierarchy to trigger an update when isInitialLoadRef is false
    rerender(<TestComponent hierarchy={[{ id: 'y' }]} />);

    // Advance time to trigger the scheduled attemptFitView (50ms delay for preserveZoomOnViewChange)
    act(() => {
      jest.advanceTimersByTime(50);
    });

    // fitView should have been called for preserve-zoom path
    expect(fitViewModule.fitViewToContainer).toHaveBeenCalled();

    // Advance time to trigger the setTimeout callback that restores zoom (100ms delay)
    act(() => {
      jest.advanceTimersByTime(100);
    });

    // setViewport should be called to restore the zoom
    expect(setViewport).toHaveBeenCalledWith({
      x: 0,
      y: 0,
      zoom: 2.0,
    });

    jest.useRealTimers();
  });

  it('calls fitView immediately when reactFlowRef exists and preserveZoom is false', () => {
    const fitViewModule = require('../../src/constants/hierarchyConstants');

    const reactFlowRef = { current: {} } as any;

    const TestComponent: React.FC<{ hierarchy: any[] }> = ({ hierarchy }) => {
      const mockProcessor = {
        mapData: (item: any) => ({ id: item.id }),
        processData: () => ({ nodes: [{ id: '1', data: { label: 'A' } }], edges: [] }),
      } as any;

      useHierarchyDataProcessing({
        hierarchy,
        hierarchyLoading: false,
        processor: mockProcessor,
        reactFlowRef,
        preserveZoomOnViewChange: false,
      });

      return <div />;
    };

    render(<TestComponent hierarchy={[{ id: 'x' }]} />);
    expect(fitViewModule.fitViewToContainer).toHaveBeenCalled();
  });

  it('viewType change forces nodes/edges update', () => {
    const TestComponent: React.FC<{ viewType: string }> = ({ viewType }) => {
      const processor = {
        mapData: (item: any) => ({ id: item.id }),
        processData: (_: any[], vt: any) => ({ nodes: [{ id: '1', data: { label: vt } }], edges: [] }),
      } as any;

      const { nodes } = useHierarchyDataProcessing({
        hierarchy: [{ id: 1 }],
        hierarchyLoading: false,
        processor,
        reactFlowRef: React.createRef(),
        viewType,
      });

      return <div data-testid="vt">{nodes[0]?.data?.label ?? ''}</div>;
    };

    const { rerender } = render(<TestComponent viewType="A" />);
    expect(screen.getByTestId('vt').textContent).toBe('A');
    rerender(<TestComponent viewType="B" />);
    expect(screen.getByTestId('vt').textContent).toBe('B');
  });

  it('updates when edges change', () => {
    const TestComponent: React.FC<{ edgeLabel: string }> = ({ edgeLabel }) => {
      const processor = {
        mapData: (item: any) => ({ id: item.id }),
        processData: () => ({ nodes: [{ id: '1', data: { label: 'N' } }], edges: [{ id: 'e1', data: { label: edgeLabel }, source: '1', target: '2' }] }),
      } as any;

      const { processedData } = useHierarchyDataProcessing({
        hierarchy: [{ id: 1 }],
        hierarchyLoading: false,
        processor,
        reactFlowRef: React.createRef(),
      });

      return <div data-testid="edge">{processedData.edges[0]?.data?.label ?? ''}</div>;
    };

    const { rerender } = render(<TestComponent edgeLabel="first" />);
    expect(screen.getByTestId('edge').textContent).toBe('first');
    rerender(<TestComponent edgeLabel="second" />);
    expect(screen.getByTestId('edge').textContent).toBe('second');
  });

  it('schedules retries when reactFlowRef remains null (no fitView called)', () => {
    jest.useFakeTimers();
    const fitViewModule = require('../../src/constants/hierarchyConstants');

    const reactFlowRef: any = { current: null };

    const TestComponent: React.FC<{ hierarchy: any[] }> = ({ hierarchy }) => {
      const mockProcessor = {
        mapData: (item: any) => ({ id: item.id }),
        processData: () => ({ nodes: [{ id: '1', data: { label: 'A' } }], edges: [] }),
      } as any;

      useHierarchyDataProcessing({
        hierarchy,
        hierarchyLoading: false,
        processor: mockProcessor,
        reactFlowRef,
        preserveZoomOnViewChange: false,
        fitViewDelay: 1,
      });

      return <div />;
    };

    render(<TestComponent hierarchy={[{ id: 'x' }]} />);

    // advance all timers to let the retry loop run up to maxRetries
    act(() => { jest.runAllTimers(); });

    // since reactFlowRef stayed null, fitView should never be called
    expect(fitViewModule.fitViewToContainer).not.toHaveBeenCalled();
  });

  it('detects style changes on nodes and updates', () => {
    const TestComponent: React.FC<{ color: string }> = ({ color }) => {
      const processor = {
        mapData: (item: any) => ({ id: item.id }),
        processData: () => ({ nodes: [{ id: '1', data: { label: 'N' }, style: { color } }], edges: [] }),
      } as any;

      const { nodes } = useHierarchyDataProcessing({
        hierarchy: [{ id: 1 }],
        hierarchyLoading: false,
        processor,
        reactFlowRef: React.createRef(),
      });

      return <div data-testid="style">{nodes[0]?.style?.color ?? ''}</div>;
    };

    const { rerender } = render(<TestComponent color="red" />);
    expect(screen.getByTestId('style').textContent).toBe('red');
    rerender(<TestComponent color="blue" />);
    expect(screen.getByTestId('style').textContent).toBe('blue');
  });

  it('preserveZoomOnViewChange false falls back to default fitView', () => {
    const fitViewModule = require('../../src/constants/hierarchyConstants');

    const reactFlowRef = { current: {
      getViewport: jest.fn(() => ({ x: 0, y: 0, zoom: 1 })),
      setViewport: jest.fn(),
    } } as any;

    const TestComponent: React.FC = () => {
      const processor = {
        mapData: (item: any) => ({ id: item.id }),
        processData: () => ({ nodes: [{ id: '1', data: { label: 'A' } }], edges: [] }),
      } as any;

      useHierarchyDataProcessing({
        hierarchy: [{ id: 1 }],
        hierarchyLoading: false,
        processor,
        reactFlowRef,
        preserveZoomOnViewChange: true,
      });

      return <div />;
    };

    render(<TestComponent />);
    expect(fitViewModule.fitViewToContainer).toHaveBeenCalled();
  });

  it('detects node data changes and updates nodes accordingly', () => {
    const TestComponent: React.FC<{ label: string }> = ({ label }) => {
      const mockProcessor = {
        mapData: (item: any) => ({ id: item.id, name: item.name }),
        processData: (_: any[]) => ({
          nodes: [{ id: '1', data: { label } }],
          edges: [],
        }),
      } as any;

      const { nodes } = useHierarchyDataProcessing({
        hierarchy: [{ id: 1, name: 'x' }],
        hierarchyLoading: false,
        processor: mockProcessor,
        reactFlowRef: React.createRef(),
      });

      return <div data-testid="label2">{nodes[0]?.data?.label ?? ''}</div>;
    };

    const { rerender } = render(<TestComponent label="First" />);
    expect(screen.getByTestId('label2').textContent).toBe('First');

    // Rerender with a different label to trigger nodesOrEdgesChanged
    rerender(<TestComponent label="Second" />);
    expect(screen.getByTestId('label2').textContent).toBe('Second');
  });

  it('handles preserveZoomOnViewChange with setTimeout callback to restore zoom', () => {
    jest.useFakeTimers();
    const fitViewModule = require('../../src/constants/hierarchyConstants');

    const reactFlowRef = { 
      current: { 
        fitView: jest.fn(), 
        getViewport: jest.fn(() => ({ x: 0, y: 0, zoom: 1.5 })),
        setViewport: jest.fn(),
      } 
    } as any;

    const TestComponent: React.FC<{ hierarchy: any[] }> = ({ hierarchy }) => {
      const mockProcessor = {
        mapData: (item: any) => ({ id: item.id }),
        processData: () => ({ nodes: [{ id: '1', data: { label: 'A' } }], edges: [] }),
      } as any;

      useHierarchyDataProcessing({
        hierarchy,
        hierarchyLoading: false,
        processor: mockProcessor,
        reactFlowRef,
        preserveZoomOnViewChange: true,
      });

      return <div />;
    };

    render(<TestComponent hierarchy={[{ id: 'x' }]} />);

    act(() => {
      jest.advanceTimersByTime(50);
    });

    expect(fitViewModule.fitViewToContainer).toHaveBeenCalled();

    act(() => {
      jest.advanceTimersByTime(100);
    });

    expect(reactFlowRef.current.setViewport).toHaveBeenCalledWith({
      x: 0,
      y: 0,
      zoom: 1.5,
    });

    jest.useRealTimers();
  });

  it('handles preserveZoomOnViewChange when reactFlowRef.current becomes null in setTimeout', () => {
    jest.useFakeTimers();
    const fitViewModule = require('../../src/constants/hierarchyConstants');

    const reactFlowRef = { 
      current: { 
        fitView: jest.fn(), 
        getViewport: jest.fn(() => ({ x: 0, y: 0, zoom: 1.5 })),
        setViewport: jest.fn(),
      } 
    } as any;

    const TestComponent: React.FC<{ hierarchy: any[] }> = ({ hierarchy }) => {
      const mockProcessor = {
        mapData: (item: any) => ({ id: item.id }),
        processData: () => ({ nodes: [{ id: '1', data: { label: 'A' } }], edges: [] }),
      } as any;

      useHierarchyDataProcessing({
        hierarchy,
        hierarchyLoading: false,
        processor: mockProcessor,
        reactFlowRef,
        preserveZoomOnViewChange: true,
      });

      return <div />;
    };

    render(<TestComponent hierarchy={[{ id: 'x' }]} />);

    act(() => {
      jest.advanceTimersByTime(50);
    });

    reactFlowRef.current = null;

    act(() => {
      jest.advanceTimersByTime(100);
    });

    expect(fitViewModule.fitViewToContainer).toHaveBeenCalled();
    jest.useRealTimers();
  });

  it('handles retry logic when reactFlowRef.current is null (retryCount < maxRetries)', () => {
    jest.useFakeTimers();
    const fitViewModule = require('../../src/constants/hierarchyConstants');

    const reactFlowRef: any = { current: null };

    const TestComponent: React.FC<{ hierarchy: any[] }> = ({ hierarchy }) => {
      const mockProcessor = {
        mapData: (item: any) => ({ id: item.id }),
        processData: () => ({ nodes: [{ id: '1', data: { label: 'A' } }], edges: [] }),
      } as any;

      useHierarchyDataProcessing({
        hierarchy,
        hierarchyLoading: false,
        processor: mockProcessor,
        reactFlowRef,
        fitViewDelay: 10,
      });

      return <div />;
    };

    render(<TestComponent hierarchy={[{ id: 'x' }]} />);

    // Advance time to trigger retry
    act(() => {
      jest.advanceTimersByTime(10);
    });

    // Should retry but not call fitView since ref is still null
    expect(fitViewModule.fitViewToContainer).not.toHaveBeenCalled();

    // Set ref and advance time again
    reactFlowRef.current = { fitView: jest.fn(), getViewport: jest.fn() } as any;

    act(() => {
      jest.advanceTimersByTime(10);
    });

    expect(fitViewModule.fitViewToContainer).toHaveBeenCalled();
    jest.useRealTimers();
  });

  it('handles initialDelay calculation with preserveZoomOnViewChange false', () => {
    jest.useFakeTimers();
    const fitViewModule = require('../../src/constants/hierarchyConstants');

    const reactFlowRef: any = { current: null };

    const TestComponent: React.FC<{ hierarchy: any[] }> = ({ hierarchy }) => {
      const mockProcessor = {
        mapData: (item: any) => ({ id: item.id }),
        processData: () => ({ nodes: [{ id: '1', data: { label: 'A' } }], edges: [] }),
      } as any;

      useHierarchyDataProcessing({
        hierarchy,
        hierarchyLoading: false,
        processor: mockProcessor,
        reactFlowRef,
        preserveZoomOnViewChange: false,
        fitViewDelay: 100, // Should be clamped to 50
      });

      return <div />;
    };

    render(<TestComponent hierarchy={[{ id: 'x' }]} />);

    // initialDelay should be Math.min(100, 50) = 50
    act(() => {
      jest.advanceTimersByTime(49);
    });

    expect(fitViewModule.fitViewToContainer).not.toHaveBeenCalled();

    act(() => {
      jest.advanceTimersByTime(2);
    });

    // Should have attempted fitView after 50ms
    expect(fitViewModule.fitViewToContainer).not.toHaveBeenCalled(); // Still null ref

    reactFlowRef.current = { fitView: jest.fn(), getViewport: jest.fn() } as any;

    act(() => {
      jest.advanceTimersByTime(10);
    });

    expect(fitViewModule.fitViewToContainer).toHaveBeenCalled();
    jest.useRealTimers();
  });

  it('handles viewTypeChanged path updating nodes and edges', () => {
    const fitViewModule = require('../../src/constants/hierarchyConstants');

    const reactFlowRef = React.createRef<ReactFlowInstance | null>();
    reactFlowRef.current = { fitView: jest.fn(), getViewport: jest.fn() } as any;

    const TestComponent: React.FC<{ viewType: string }> = ({ viewType }) => {
      const mockProcessor = {
        mapData: (item: any) => ({ id: item.id }),
        processData: () => ({ 
          nodes: [{ id: '1', data: { label: 'A' } }], 
          edges: [{ id: 'e1', source: '1', target: '2' }] 
        }),
      } as any;

      const { nodes, edges } = useHierarchyDataProcessing({
        hierarchy: [{ id: 'x' }],
        hierarchyLoading: false,
        processor: mockProcessor,
        reactFlowRef,
        viewType,
      });

      return (
        <div>
          <div data-testid="nodes">{nodes.length}</div>
          <div data-testid="edges">{edges.length}</div>
        </div>
      );
    };

    const { rerender } = render(<TestComponent viewType="tree" />);
    expect(screen.getByTestId('nodes').textContent).toBe('1');
    expect(screen.getByTestId('edges').textContent).toBe('1');

    // Change viewType - should trigger update
    rerender(<TestComponent viewType="graph" />);

    expect(screen.getByTestId('nodes').textContent).toBe('1');
    expect(screen.getByTestId('edges').textContent).toBe('1');
    expect(fitViewModule.fitViewToContainer).toHaveBeenCalled();
  });

  it('handles viewTypeChanged with only nodes changed (edges unchanged)', () => {
    const fitViewModule = require('../../src/constants/hierarchyConstants');

    const reactFlowRef = React.createRef<ReactFlowInstance | null>();
    reactFlowRef.current = { fitView: jest.fn(), getViewport: jest.fn() } as any;

    const TestComponent: React.FC<{ viewType: string }> = ({ viewType }) => {
      const mockProcessor = {
        mapData: (item: any) => ({ id: item.id }),
        processData: () => ({ 
          nodes: [{ id: '1', data: { label: 'A' } }], 
          edges: [] 
        }),
      } as any;

      useHierarchyDataProcessing({
        hierarchy: [{ id: 'x' }],
        hierarchyLoading: false,
        processor: mockProcessor,
        reactFlowRef,
        viewType,
      });

      return <div />;
    };

    const { rerender } = render(<TestComponent viewType="tree" />);

    jest.clearAllMocks();

    rerender(<TestComponent viewType="graph" />);

    expect(fitViewModule.fitViewToContainer).toHaveBeenCalled();
  });

  it('handles viewTypeChanged with only edges changed (nodes unchanged)', () => {
    const fitViewModule = require('../../src/constants/hierarchyConstants');

    const reactFlowRef = React.createRef<ReactFlowInstance | null>();
    reactFlowRef.current = { fitView: jest.fn(), getViewport: jest.fn() } as any;

    const TestComponent: React.FC<{ viewType: string }> = ({ viewType }) => {
      const mockProcessor = {
        mapData: (item: any) => ({ id: item.id }),
        processData: () => ({ 
          nodes: [{ id: '1', data: { label: 'A' } }], 
          edges: [{ id: 'e1', source: '1', target: '2' }] 
        }),
      } as any;

      useHierarchyDataProcessing({
        hierarchy: [{ id: 'x' }],
        hierarchyLoading: false,
        processor: mockProcessor,
        reactFlowRef,
        viewType,
      });

      return <div />;
    };

    const { rerender } = render(<TestComponent viewType="tree" />);

    jest.clearAllMocks();

    rerender(<TestComponent viewType="graph" />);

    expect(fitViewModule.fitViewToContainer).toHaveBeenCalled();
  });

  it('handles scheduleFitViewWithRetriesIfNeeded when nodes.length > 0', () => {
    jest.useFakeTimers();
    const fitViewModule = require('../../src/constants/hierarchyConstants');

    const reactFlowRef = React.createRef<ReactFlowInstance | null>();
    reactFlowRef.current = { fitView: jest.fn(), getViewport: jest.fn() } as any;

    const TestComponent: React.FC = () => {
      const mockProcessor = {
        mapData: (item: any) => ({ id: item.id }),
        processData: () => ({ 
          nodes: [{ id: '1', data: { label: 'A' } }], 
          edges: [] 
        }),
      } as any;

      useHierarchyDataProcessing({
        hierarchy: [{ id: 'x' }],
        hierarchyLoading: false,
        processor: mockProcessor,
        reactFlowRef,
      });

      return <div />;
    };

    render(<TestComponent />);

    act(() => {
      jest.advanceTimersByTime(50);
    });

    expect(fitViewModule.fitViewToContainer).toHaveBeenCalled();
    jest.useRealTimers();
  });
});
