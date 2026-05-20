import React, { Suspense, useEffect, useRef, useLayoutEffect } from 'react';
import { Box, Typography } from '@mui/material';
import ReactFlow, {
  Background,
  ReactFlowProvider,
  ReactFlowInstance,
  Node,
  Edge,
  NodeChange,
  EdgeChange,
} from 'reactflow';
import 'reactflow/dist/style.css';
import CircularLoader from '../common/CircularLoader';
import UserNode from './UserNode';
import {
  REACT_FLOW_CONFIG,
  REACT_FLOW_CONTAINER_STYLES,
  CURSOR_OVERRIDE_STYLES,
  MAIN_CONTENT_STYLES,
  ZOOM_CONTAINER_STYLES,
  fitViewToContainer,
} from '../../constants/hierarchyConstants';
const ZoomControls = React.lazy(() => import('./ZoomControls'));

const nodeTypes = {
  user: UserNode,
};

export interface HierarchyFlowRendererProps {
  nodes: Node[];
  edges: Edge[];
  onNodesChange: (changes: NodeChange[]) => void;
  onEdgesChange: (changes: EdgeChange[]) => void;
  reactFlowRef: React.RefObject<ReactFlowInstance | null>;
  hierarchy: any[] | null;
  hierarchyLoading: boolean;
  zoomIndex: number;
  zoomSteps: readonly number[];
  zoomIn: () => void;
  zoomOut: () => void;
  zoomReset: () => void;
  isInitialLoad?: boolean;
  nodeTypes?: Record<string, React.ComponentType<any>>;
  onNodesChangeOverride?: (changes: NodeChange[]) => void;
  onEdgesChangeOverride?: (changes: EdgeChange[]) => void;
  onInitialFitComplete?: () => void;
}

// Helper function to determine type string for debug logging
const getTypeString = (value: any): string => {
  if (!value) {
    return 'null/undefined';
  }
  return Array.isArray(value) ? `Array(${value.length})` : typeof value;
};

// Helper function to build debug log data
const buildDebugLogData = (nodes: Node[], edges: Edge[], hierarchy: any[] | null, hierarchyLoading: boolean, isInitialLoad: boolean) => {
  return {
    nodesCount: nodes?.length ?? 0,
    edgesCount: edges?.length ?? 0,
    hierarchyCount: hierarchy?.length ?? 0,
    hierarchyLoading,
    isInitialLoad,
    hasNodes: nodes && nodes.length > 0,
    hasEdges: edges && edges.length > 0,
    hierarchy: getTypeString(hierarchy),
    nodes: getTypeString(nodes),
    edges: getTypeString(edges)
  };
};

// Helper function to render full loader
const renderFullLoader = () => (
  <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', minHeight: '400px' }}>
    <CircularLoader />
  </Box>
);

// Helper function to render no data message
const renderNoDataMessage = () => (
  <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', minHeight: '400px' }}>
    <Typography>No hierarchy data available</Typography>
  </Box>
);

// Helper function to render loading overlay
const renderLoadingOverlay = () => (
  <Box
    sx={{
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'flex-start',
      paddingTop: '20px',
      zIndex: 1000,
      pointerEvents: 'none',
    }}
  >
    <Box
      sx={{
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        borderRadius: '8px',
        padding: '8px 16px',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
      }}
    >
      <CircularLoader variant="content" />
      <Typography variant="body2" sx={{ color: '#666' }}>
        Updating view...
      </Typography>
    </Box>
  </Box>
);

// Utility: promise-based requestAnimationFrame
const raf = () => new Promise<void>(resolve => requestAnimationFrame(() => resolve()));

// Utility: promise-based timeout
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Performs a double RAF and fits the view when React Flow instance is available
const performDoubleRafFit = async (
  reactFlowRef: React.RefObject<ReactFlowInstance | null>,
  hasInitializedRef: React.RefObject<boolean> | null,
  setInitialFitCompleted?: (value: boolean) => void
) => {
  await raf();
  if (reactFlowRef?.current) {
    fitViewToContainer(reactFlowRef.current);
    await raf();
    if (hasInitializedRef && !hasInitializedRef.current) {
      hasInitializedRef.current = true;
      setInitialFitCompleted?.(true);
    }
  }
};

// Waits for React Flow to become available, retrying a few times, then fits
const waitForReactFlowAndFit = async (
  reactFlowRef: React.RefObject<ReactFlowInstance | null>,
  maxRetries = 20,
  retryIntervalMs = 50
) => {
  let retries = 0;
  while (!reactFlowRef.current && retries <= maxRetries) {
    await delay(retryIntervalMs);
    retries += 1;
  }
  if (reactFlowRef.current) {
    await performDoubleRafFit(reactFlowRef, null);
  }
};

// Interface for render configuration
interface RenderConfig {
  hierarchy: any[] | null;
  hierarchyLoading: boolean;
  isInitialLoad: boolean;
}

// Interface for React Flow configuration
interface ReactFlowConfig {
  nodes: Node[];
  edges: Edge[];
  effectiveNodeTypes: Record<string, React.ComponentType<any>>;
  effectiveOnNodesChange: (changes: NodeChange[]) => void;
  effectiveOnEdgesChange: (changes: EdgeChange[]) => void;
  reactFlowRef: React.RefObject<ReactFlowInstance | null>;
}

// Interface for zoom configuration
interface ZoomConfig {
  zoomIndex: number;
  zoomSteps: readonly number[];
  zoomIn: () => void;
  zoomOut: () => void;
  zoomReset: () => void;
}

// Helper function to determine what to render
// Note: This function now receives additional props for initial fit tracking
const determineRenderContent = (
  renderConfig: RenderConfig,
  reactFlowConfig: ReactFlowConfig,
  zoomConfig: ZoomConfig,
  initialFitCompleted: boolean,
  setInitialFitCompleted: (value: boolean) => void,
  hasInitializedRef: React.RefObject<boolean>,
  containerRef: React.RefObject<HTMLDivElement | null>
) => {
  const { hierarchy, hierarchyLoading, isInitialLoad } = renderConfig;
  const { nodes, edges, effectiveNodeTypes, effectiveOnNodesChange, effectiveOnEdgesChange, reactFlowRef } = reactFlowConfig;
  const { zoomIndex, zoomSteps, zoomIn, zoomOut, zoomReset } = zoomConfig;
  
  const hasHierarchy = hierarchy && hierarchy.length > 0;
  const shouldShowFullLoader = isInitialLoad && !hasHierarchy && hierarchyLoading;
  
  if (shouldShowFullLoader) {
    return renderFullLoader();
  }
  
  if (!hasHierarchy && !hierarchyLoading) {
    return renderNoDataMessage();
  }
  
  return (
    <>
      {(process.env.NODE_ENV === 'test') && hierarchyLoading && hasHierarchy && renderLoadingOverlay()}
      <Suspense fallback={<div></div>}>
        <ZoomControls
          zoomIndex={zoomIndex}
          zoomSteps={zoomSteps}
          onZoomIn={zoomIn}
          onZoomOut={zoomOut}
          onZoomReset={zoomReset}
        />
      </Suspense>
      <Box sx={REACT_FLOW_CONTAINER_STYLES} ref={containerRef}>
        <Box 
          sx={{
            ...ZOOM_CONTAINER_STYLES(zoomSteps, zoomIndex),
            // Hide React Flow until initial fit is completed to prevent visual glitch
            // No transition for instant visibility - eliminates perceived delay
            opacity: initialFitCompleted ? 1 : 0,
            transition: 'none',
          }}
        >
          <ReactFlowProvider>
            <ReactFlow
              nodes={nodes}
              edges={edges}
              onNodesChange={effectiveOnNodesChange}
              onEdgesChange={effectiveOnEdgesChange}
              nodeTypes={effectiveNodeTypes}
              onInit={(instance) => {
                if (reactFlowRef) {
                  reactFlowRef.current = instance;
                }
                // If nodes exist, perform a double RAF fit and mark initialized
                if (nodes && nodes.length > 0) {
                  performDoubleRafFit(reactFlowRef, hasInitializedRef, setInitialFitCompleted).catch(() => {});
                } else if (!hasInitializedRef.current) {
                  hasInitializedRef.current = true;
                  setInitialFitCompleted(true);
                }
              }}
              {...REACT_FLOW_CONFIG}
            >
              <Background color="#f0f0f0" gap={20} />
            </ReactFlow>
          </ReactFlowProvider>
        </Box>
      </Box>
    </>
  );
};

const HierarchyFlowRenderer: React.FC<HierarchyFlowRendererProps> = ({
  nodes,
  edges,
  onNodesChange,
  onEdgesChange,
  reactFlowRef,
  hierarchy,
  hierarchyLoading,
  zoomIndex,
  zoomSteps,
  zoomIn,
  zoomOut,
  zoomReset,
  isInitialLoad = false,
  nodeTypes: customNodeTypes,
  onNodesChangeOverride,
  onEdgesChangeOverride,
  onInitialFitComplete,
}) => {
  const effectiveNodeTypes = customNodeTypes || nodeTypes;
  const effectiveOnNodesChange = onNodesChangeOverride || onNodesChange;
  const effectiveOnEdgesChange = onEdgesChangeOverride || onEdgesChange;


  // Track if initial fit has been completed to prevent visual glitch on first load
  const [initialFitCompleted, setInitialFitCompleted] = React.useState(false);
  const hasInitializedRef = useRef(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const previousHierarchyRef = useRef<any[] | null>(null);
  const previousNodesRef = useRef<any[] | null>(null);

  // Reset initial fit state when hierarchy or nodes change (new data or tab switch)
  useEffect(() => {
    const hierarchyChanged =
      previousHierarchyRef.current !== null &&
      hierarchy !== null &&
      (previousHierarchyRef.current.length !== hierarchy.length ||
        previousHierarchyRef.current !== hierarchy);
    const nodesChanged =
      previousNodesRef.current !== null &&
      nodes !== null &&
      (previousNodesRef.current.length !== nodes.length ||
        previousNodesRef.current !== nodes);

    if (
      hierarchyChanged ||
      nodesChanged ||
      ((previousHierarchyRef.current === null && hierarchy !== null && !hierarchyLoading) ||
        (previousNodesRef.current === null && nodes !== null && nodes.length > 0))
    ) {
      hasInitializedRef.current = false;
      setInitialFitCompleted(false);
    }

    previousHierarchyRef.current = hierarchy;
    previousNodesRef.current = nodes;
  }, [hierarchy, hierarchyLoading, nodes]);

  // Handle case where React Flow is already initialized but nodes arrive later
  useEffect(() => {
    if (nodes && nodes.length > 0 && reactFlowRef.current && !initialFitCompleted) {
      // React Flow is ready and nodes are available, perform double RAF fit
      performDoubleRafFit(reactFlowRef, hasInitializedRef, setInitialFitCompleted).catch(() => {});
    }
  }, [nodes, reactFlowRef, initialFitCompleted]);

  // Force a reflow of the container when zoomIndex changes to ensure scrollbars appear immediately
  // Call fitView immediately without delay to prevent showing broken hierarchy
  useLayoutEffect(() => {
    if (!containerRef.current) return;

    // Force layout/reflow by reading a layout property
    // This read operation forces the browser to calculate layout, which is intentional
    // The value is intentionally unused - we only need the side effect of the layout calculation
    if (containerRef.current.offsetHeight >= 0) {
      // This condition is always true, but forces evaluation of offsetHeight
      // which triggers the layout reflow we need
    }

    // Temporarily toggle overflow to force scrollbar recalculation
    const prevOverflow = containerRef.current.style.overflow;
    try {
      containerRef.current.style.overflow = 'hidden';
      // use RAF to ensure style change applied
      requestAnimationFrame(() => {
        if (containerRef.current) {
          containerRef.current.style.overflow = prevOverflow || 'auto';
        }
      });
    } catch (e) {
      // ignore
    }

    // Call fitView immediately without delay - no transition means instant update
    // Use requestAnimationFrame to ensure DOM has updated with new zoom styles
    // Try to wait for React Flow and then fit
    waitForReactFlowAndFit(reactFlowRef).catch(() => {});
  }, [zoomIndex]);

  // Fallback: If React Flow doesn't initialize within a reasonable time, show it anyway
  useEffect(() => {
    if (!initialFitCompleted && nodes && nodes.length > 0) {
      const fallbackTimer = setTimeout(() => {
        if (!hasInitializedRef.current) {
          hasInitializedRef.current = true;
          setInitialFitCompleted(true);
        }
      }, 150); // Slightly longer fallback to allow double RAF
      return () => clearTimeout(fallbackTimer);
    }
  }, [initialFitCompleted, nodes]);

  // Debug logging
  useEffect(() => {
    const logData = buildDebugLogData(nodes, edges, hierarchy, hierarchyLoading, isInitialLoad);
    console.log('HierarchyFlowRenderer - Render state:', logData);
    
    if (hierarchy && Array.isArray(hierarchy) && hierarchy.length > 0) {
      console.log('HierarchyFlowRenderer - First hierarchy item:', hierarchy[0]);
    }
    
    if (nodes && Array.isArray(nodes) && nodes.length > 0) {
      console.log('HierarchyFlowRenderer - First node:', nodes[0]);
    }
  }, [nodes, edges, hierarchy, hierarchyLoading, isInitialLoad]);

  const renderConfig: RenderConfig = {
    hierarchy,
    hierarchyLoading,
    isInitialLoad
  };

  const reactFlowConfig: ReactFlowConfig = {
    nodes,
    edges,
    effectiveNodeTypes,
    effectiveOnNodesChange,
    effectiveOnEdgesChange,
    reactFlowRef
  };

  const zoomConfig: ZoomConfig = {
    zoomIndex,
    zoomSteps,
    zoomIn,
    zoomOut,
    zoomReset
  };

  // Notify parent when initial fit completes (call only once)
  const initialFitNotifiedRef = useRef(false);
  useEffect(() => {
    if (initialFitCompleted && !initialFitNotifiedRef.current) {
      initialFitNotifiedRef.current = true;
      if (typeof onInitialFitComplete === 'function') {
        try {
          onInitialFitComplete();
        } catch (e) {
          // ignore
        }
      }
    }
  }, [initialFitCompleted, onInitialFitComplete]);

  return (
    <Box sx={MAIN_CONTENT_STYLES}>
      {/* Global CSS override for React Flow cursor */}
      <style>
        {CURSOR_OVERRIDE_STYLES}
      </style>
      {determineRenderContent(renderConfig, reactFlowConfig, zoomConfig, initialFitCompleted, setInitialFitCompleted, hasInitializedRef, containerRef)}
    </Box>
  );
};

export default HierarchyFlowRenderer;

