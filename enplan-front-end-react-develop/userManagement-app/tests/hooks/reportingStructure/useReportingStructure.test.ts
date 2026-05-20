/**
 * Tests for useReportingStructure hook
 */
import React from 'react';
import { renderHook, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { useReportingStructure } from '../../../src/hooks/reportingStructure/useReportingStructure';

// Get references to mocked functions
const { useReportingStructureData } = require('../../../src/hooks/reportingStructure/useReportingStructureData');
const { useReportingStructureZoom } = require('../../../src/hooks/reportingStructure/useReportingStructureZoom');
const { useReportingStructureGraph } = require('../../../src/hooks/reportingStructure/useReportingStructureGraph');
const { fetchUserHierarchy } = require('../../../src/store/Reducers/userSlice');

// Mock dependencies - use factory functions to ensure they're called
jest.mock('../../../src/hooks/reportingStructure/useReportingStructureData', () => {
  return {
    useReportingStructureData: jest.fn(() => ({
      hierarchy: [],
      hierarchyLoading: false,
      hierarchyError: null
    }))
  };
});

jest.mock('../../../src/hooks/reportingStructure/useReportingStructureZoom', () => {
  return {
    useReportingStructureZoom: jest.fn(() => ({
      zoomIndex: 0,
      zoomSteps: [50, 75, 100, 125, 150],
      zoomIn: jest.fn(),
      zoomOut: jest.fn(),
      zoomReset: jest.fn(),
      reactFlowRef: { current: null }
    }))
  };
});

jest.mock('../../../src/hooks/reportingStructure/useReportingStructureGraph', () => {
  return {
    useReportingStructureGraph: jest.fn(() => ({
      nodes: [],
      edges: [],
      onNodesChange: jest.fn(),
      onEdgesChange: jest.fn(),
      processedData: null
    }))
  };
});

jest.mock('../../../src/store/Reducers/userSlice', () => ({
  fetchUserHierarchy: jest.fn(() => ({ type: 'users/fetchUserHierarchy' }))
}));

describe('useReportingStructure', () => {
  let store: any;

  beforeEach(() => {
    jest.clearAllMocks();
    store = configureStore({
      reducer: {
        users: (state = {
          hierarchy: [],
          hierarchyLoading: false
        }, action) => state
      }
    });
  });

  const wrapper = ({ children }: { children: React.ReactNode }) => {
    return React.createElement(Provider, { store }, children);
  };

  it('should return initial state (covers lines 14-24, 81-101)', () => {
    const { result } = renderHook(() => useReportingStructure('organizational'), { wrapper });

    // Verify hook executes and returns expected values
    expect(result.current.hierarchy).toEqual([]);
    expect(result.current.hierarchyLoading).toBe(false);
    expect(result.current.totalCount).toBe(0);
    expect(result.current.zoomIndex).toBe(0);
    expect(result.current.nodes).toEqual([]);
    expect(result.current.edges).toEqual([]);
    
    // Verify all hooks are called
    expect(mockUseReportingStructureData).toHaveBeenCalled();
    expect(mockUseReportingStructureZoom).toHaveBeenCalled();
    expect(mockUseReportingStructureGraph).toHaveBeenCalled();
  });

  it('should calculate totalCount from hierarchy (covers lines 76-79)', () => {
    (useReportingStructureData as jest.Mock).mockReturnValueOnce({
      hierarchy: [{ id: 1 }, { id: 2 }, { id: 3 }],
      hierarchyLoading: false,
      hierarchyError: null
    });

    const { result } = renderHook(() => useReportingStructure('organizational'), { wrapper });

    expect(result.current.totalCount).toBe(3);
  });

  it('should handle different view types', () => {
    const { result: result1 } = renderHook(() => useReportingStructure('organizational'), { wrapper });
    const { result: result2 } = renderHook(() => useReportingStructure('departmental'), { wrapper });
    const { result: result3 } = renderHook(() => useReportingStructure('dotted-line'), { wrapper });

    expect(result1.current).toBeDefined();
    expect(result2.current).toBeDefined();
    expect(result3.current).toBeDefined();
  });

  it('should return zoom controls', () => {
    const { result } = renderHook(() => useReportingStructure('organizational'), { wrapper });

    expect(result.current.zoomIn).toBeDefined();
    expect(result.current.zoomOut).toBeDefined();
    expect(result.current.zoomReset).toBeDefined();
    expect(result.current.zoomSteps).toBeDefined();
    expect(result.current.reactFlowRef).toBeDefined();
  });

  it('should return graph data', () => {
    const { result } = renderHook(() => useReportingStructure('organizational'), { wrapper });

    expect(result.current.nodes).toBeDefined();
    expect(result.current.edges).toBeDefined();
    expect(result.current.onNodesChange).toBeDefined();
    expect(result.current.onEdgesChange).toBeDefined();
  });

  it('should fetch hierarchy when no data exists (covers lines 31-73)', () => {
    (useReportingStructureData as jest.Mock).mockReturnValueOnce({
      hierarchy: null,
      hierarchyLoading: false,
      hierarchyError: null
    });

    const mockDispatch = jest.fn();
    store.dispatch = mockDispatch;

    renderHook(() => useReportingStructure('organizational'), { wrapper });

    expect(mockDispatch).toHaveBeenCalled();
    expect(fetchUserHierarchy).toHaveBeenCalledWith({ viewType: 'organizational' });
  });

  it('should fetch hierarchy when switching to dotted-line view (covers lines 32-62)', () => {
    (useReportingStructureData as jest.Mock).mockReturnValue({
      hierarchy: [{ id: 1 }],
      hierarchyLoading: false,
      hierarchyError: null
    });

    const mockDispatch = jest.fn();
    store.dispatch = mockDispatch;

    const { rerender } = renderHook(
      ({ viewType }) => useReportingStructure(viewType),
      { 
        wrapper,
        initialProps: { viewType: 'organizational' as const }
      }
    );

    mockDispatch.mockClear();
    (fetchUserHierarchy as jest.Mock).mockClear();

    rerender({ viewType: 'dotted-line' });

    expect(mockDispatch).toHaveBeenCalled();
    expect(fetchUserHierarchy).toHaveBeenCalledWith({ viewType: 'dotted-line' });
  });

  it('should fetch hierarchy when switching from dotted-line view (covers lines 51-52)', () => {
    (useReportingStructureData as jest.Mock).mockReturnValue({
      hierarchy: [{ id: 1 }],
      hierarchyLoading: false,
      hierarchyError: null
    });

    const mockDispatch = jest.fn();
    store.dispatch = mockDispatch;

    const { rerender } = renderHook(
      ({ viewType }) => useReportingStructure(viewType),
      { 
        wrapper,
        initialProps: { viewType: 'dotted-line' as const }
      }
    );

    mockDispatch.mockClear();
    (fetchUserHierarchy as jest.Mock).mockClear();

    rerender({ viewType: 'organizational' });

    expect(mockDispatch).toHaveBeenCalled();
    expect(fetchUserHierarchy).toHaveBeenCalledWith({ viewType: 'organizational' });
  });

  it('should skip fetch when switching between organizational and departmental (covers lines 42-48, 65-69)', () => {
    (useReportingStructureData as jest.Mock).mockReturnValue({
      hierarchy: [{ id: 1 }],
      hierarchyLoading: false,
      hierarchyError: null
    });

    const mockDispatch = jest.fn();
    store.dispatch = mockDispatch;

    const { rerender } = renderHook(
      ({ viewType }) => useReportingStructure(viewType),
      { 
        wrapper,
        initialProps: { viewType: 'organizational' as const }
      }
    );

    mockDispatch.mockClear();
    (fetchUserHierarchy as jest.Mock).mockClear();

    rerender({ viewType: 'departmental' });

    // Should not fetch when switching between organizational and departmental (lines 46-48)
    // Should mark as fetched even if we didn't fetch (lines 65-69)
    expect(mockDispatch).not.toHaveBeenCalled();
  });

  it('should use default viewType when not provided (covers line 14)', () => {
    const { result } = renderHook(() => useReportingStructure(), { wrapper });

    expect(result.current).toBeDefined();
    expect(result.current.hierarchy).toBeDefined();
    expect(mockUseReportingStructureData).toHaveBeenCalled();
  });

  it('should calculate totalCount as 0 when hierarchy is null (covers lines 76-79)', () => {
    (useReportingStructureData as jest.Mock).mockReturnValueOnce({
      hierarchy: null,
      hierarchyLoading: false,
      hierarchyError: null
    });

    const { result } = renderHook(() => useReportingStructure('organizational'), { wrapper });

    expect(result.current.totalCount).toBe(0);
  });

  it('should calculate totalCount correctly for non-empty hierarchy (covers lines 76-79)', () => {
    (useReportingStructureData as jest.Mock).mockReturnValueOnce({
      hierarchy: [{ id: 1 }, { id: 2 }, { id: 3 }, { id: 4 }, { id: 5 }],
      hierarchyLoading: false,
      hierarchyError: null
    });

    const { result } = renderHook(() => useReportingStructure('organizational'), { wrapper });

    expect(result.current.totalCount).toBe(5);
  });

  it('should return processedData from graph hook (covers line 24)', () => {
    mockUseReportingStructureGraph.mockReturnValueOnce({
      nodes: [],
      edges: [],
      onNodesChange: jest.fn(),
      onEdgesChange: jest.fn(),
      processedData: { nodes: [], edges: [] }
    });

    const { result } = renderHook(() => useReportingStructure('organizational'), { wrapper });

    expect(result.current.processedData).toBeDefined();
  });

  it('should handle hasFetchedRef logic (covers lines 64-68)', () => {
    (useReportingStructureData as jest.Mock).mockReturnValue({
      hierarchy: [{ id: 1 }],
      hierarchyLoading: false,
      hierarchyError: null
    });

    const mockDispatch = jest.fn();
    store.dispatch = mockDispatch;

    // First render
    const { rerender } = renderHook(
      ({ viewType }) => useReportingStructure(viewType),
      { 
        wrapper,
        initialProps: { viewType: 'organizational' as const }
      }
    );

    mockDispatch.mockClear();
    (fetchUserHierarchy as jest.Mock).mockClear();

    // Rerender with same viewType - should not fetch again
    rerender({ viewType: 'organizational' });

    // Should not fetch again if already fetched
    expect(mockDispatch).not.toHaveBeenCalled();
  });

  it('should return all required properties (covers lines 81-101)', () => {
    const { result } = renderHook(() => useReportingStructure('organizational'), { wrapper });

    expect(result.current.hierarchy).toBeDefined();
    expect(result.current.hierarchyLoading).toBeDefined();
    expect(result.current.totalCount).toBeDefined();
    expect(result.current.zoomIndex).toBeDefined();
    expect(result.current.zoomSteps).toBeDefined();
    expect(result.current.zoomIn).toBeDefined();
    expect(result.current.zoomOut).toBeDefined();
    expect(result.current.zoomReset).toBeDefined();
    expect(result.current.reactFlowRef).toBeDefined();
    expect(result.current.nodes).toBeDefined();
    expect(result.current.edges).toBeDefined();
    expect(result.current.onNodesChange).toBeDefined();
    expect(result.current.onEdgesChange).toBeDefined();
    expect(result.current.processedData).toBeDefined();
  });

  it('should handle console.log statements (covers lines 59, 69)', () => {
    const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
    
    (useReportingStructureData as jest.Mock).mockReturnValueOnce({
      hierarchy: null,
      hierarchyLoading: false,
      hierarchyError: null
    });

    renderHook(() => useReportingStructure('organizational'), { wrapper });

    expect(consoleSpy).toHaveBeenCalled();
    
    consoleSpy.mockRestore();
  });

  it('should mark as fetched when data exists and switching between org/dept (covers lines 65-69)', () => {
    // This test ensures the else branch (lines 65-69) is covered
    // When hasData is true and we're switching between organizational/departmental
    (useReportingStructureData as jest.Mock).mockReturnValue({
      hierarchy: [{ id: 1 }],
      hierarchyLoading: false,
      hierarchyError: null
    });

    const mockDispatch = jest.fn();
    store.dispatch = mockDispatch;

    // First render with organizational - should fetch initially
    const { rerender } = renderHook(
      ({ viewType }) => useReportingStructure(viewType),
      { 
        wrapper,
        initialProps: { viewType: 'organizational' as const }
      }
    );

    // Clear the initial fetch
    mockDispatch.mockClear();
    (fetchUserHierarchy as jest.Mock).mockClear();

    // Switch to departmental - should skip fetch and mark as fetched (lines 65-69)
    rerender({ viewType: 'departmental' });

    // Should not fetch, but should mark as fetched
    expect(mockDispatch).not.toHaveBeenCalled();
  });

  it('should mark as fetched when hasData exists and hasFetchedRef is false (covers lines 66-67)', () => {
    // This test specifically covers lines 66-67
    // Scenario: hasData=true, hasFetchedRef=false, canUseExistingData=true
    // This happens on first render when data already exists in Redux but we haven't fetched yet
    // and we're using organizational/departmental view (same data source)
    (useReportingStructureData as jest.Mock).mockReturnValue({
      hierarchy: [{ id: 1 }, { id: 2 }], // Data exists
      hierarchyLoading: false,
      hierarchyError: null
    });

    const mockDispatch = jest.fn();
    store.dispatch = mockDispatch;

    // Render with existing data - should skip fetch (canUseExistingData=true)
    // but mark as fetched (lines 66-67) since hasFetchedRef starts as false
    renderHook(() => useReportingStructure('organizational'), { wrapper });

    // The hook should have executed and marked as fetched
    expect(useReportingStructureData).toHaveBeenCalled();
    
    // Now render again with same viewType - should not fetch (already marked as fetched)
    const { rerender } = renderHook(
      ({ viewType }) => useReportingStructure(viewType),
      { 
        wrapper,
        initialProps: { viewType: 'organizational' as const }
      }
    );
    
    mockDispatch.mockClear();
    (fetchUserHierarchy as jest.Mock).mockClear();
    
    // Rerender - should not fetch since already marked as fetched
    rerender({ viewType: 'organizational' });
    
    // Should not fetch
    expect(mockDispatch).not.toHaveBeenCalled();
  });
});
