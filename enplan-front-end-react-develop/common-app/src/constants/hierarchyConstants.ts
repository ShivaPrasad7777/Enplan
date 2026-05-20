/**
 * Hierarchy Constants
 * Shared constants for hierarchy/structure visualization components
 * Used across Entity Setup and User Management apps
 */

import { ReactFlowInstance } from 'reactflow';

// Zoom configuration
export const ZOOM_STEPS = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2] as const;
export const DEFAULT_ZOOM_INDEX = 3; // 100%

// React Flow configuration
export const REACT_FLOW_CONFIG = {
  fitViewOptions: {
    padding: 0.1,
    includeHiddenNodes: false,
    minZoom: 0.1,
    maxZoom: 2
  },
  minZoom: 0.1,
  maxZoom: 2,
  panOnDrag: false,
  zoomOnScroll: false,
  zoomOnPinch: false,
  zoomOnDoubleClick: false,
  connectOnClick: false,
  nodesDraggable: false,
  nodesConnectable: false,
  elementsSelectable: false,
  defaultEdgeOptions: {
    type: 'step',
    style: {
      stroke: '#666666',
      strokeWidth: 1,
      strokeDasharray: 'none'
    },
    markerEnd: {
      type: 'arrow' as any,
      width: 30,
      height: 30,
      color: '#666666'
    }
  },
  proOptions: { hideAttribution: true },
  style: {
    width: '100%',
    height: '100%',
    cursor: 'default'
  },
  panOnScroll: false,
  selectionOnDrag: false,
  multiSelectionKeyCode: null,
  deleteKeyCode: null,
  className: "no-hand-cursor"
};

// Container styles
export const REACT_FLOW_CONTAINER_STYLES = {
  width: '100%',
  height: '100%',
  position: 'relative',
  overflow: 'auto',
  '&::-webkit-scrollbar': {
    width: '12px',
    height: '12px'
  },
  '&::-webkit-scrollbar-track': {
    background: '#f1f1f1',
    borderRadius: '6px'
  },
  '&::-webkit-scrollbar-thumb': {
    background: '#c1c1c1',
    borderRadius: '6px',
    '&:hover': {
      background: '#a8a8a8'
    }
  },
  '&::-webkit-scrollbar-corner': {
    background: '#f1f1f1'
  },
  '& .react-flow__node': {
    cursor: 'default'
  },
  '& .react-flow__edge': {
    cursor: 'default'
  },
  '& .react-flow__viewport': {
    cursor: 'default'
  },
  '& .react-flow__pane': {
    cursor: 'default'
  }
};

// Zoom container styles factory
export const ZOOM_CONTAINER_STYLES = (zoomSteps: readonly number[], zoomIndex: number) => {
  const scale = zoomSteps[zoomIndex] ?? 1;
  // Calculate layout width/height so scrollbars react to zoom changes immediately.
  // No transition to prevent visual glitches - zoom changes should be instant
  return {
    width: `${scale * 100}%`,
    height: `${scale * 100}%`,
    transform: `scale(${scale})`,
    transformOrigin: '0 0',
    transition: 'none', // No transition for instant zoom changes
    position: 'relative'
  };
};

// Cursor override styles (as CSS string)
export const CURSOR_OVERRIDE_STYLES = `
  /* Limit cursor override to the root wrapper only. Avoid forcing
     cursor styles on all descendants or using !important which
     prevents native hover/tooltips from working. */
  .no-hand-cursor {
    cursor: default;
  }
`;

// Main content styles
export const MAIN_CONTENT_STYLES = {
  flex: 1,
  position: 'relative',
  backgroundColor: '#fafafa',
  overflow: 'hidden'
};

/**
 * Fit React Flow view to container
 * @param instance - React Flow instance
 */
export const fitViewToContainer = (instance: ReactFlowInstance | null) => {
  if (instance) {
    instance.fitView({
      padding: 0.1,
      includeHiddenNodes: false,
      minZoom: 0.1,
      maxZoom: 2
    });
  }
};

