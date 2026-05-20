import React, { Suspense, useEffect } from 'react';
import { Box } from '@mui/material';
import CircularLoader from 'commonApp/CircularLoader';
import { Node, Edge, NodeChange, EdgeChange, ReactFlowInstance } from 'reactflow';
const HierarchyFlowRenderer = React.lazy(() => import('commonApp/HierarchyFlowRenderer'));

interface HierarchyPanelContentProps {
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
  footer: React.ReactNode;
}

/**
 * Shared component for hierarchy panel content to avoid duplication
 * between ReportingStructurePanel and UserHierarchyPanel
 */
const HierarchyPanelContent: React.FC<HierarchyPanelContentProps> = ({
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
  footer
}) => {
  useEffect(() => {
    if (reactFlowRef.current) {
      // Call fitView immediately without delay - no transition means instant update
      // Use requestAnimationFrame to ensure DOM has updated with new zoom/styles
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (reactFlowRef.current) {
            reactFlowRef.current.fitView();
          }
        });
      });
    }
  }, [zoomIndex]);

  return (
    <Box
      data-testid="hierarchy-panel-content"
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        overflow: 'auto',
      }}
    >
      {/* Main content area with scrollbars */}
      <Suspense fallback={
        <Box sx={{ height: '100%', minHeight: '400px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <CircularLoader />
        </Box>
      }>
        <HierarchyFlowRenderer
          data-testid="hierarchy-flow-renderer"
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          reactFlowRef={reactFlowRef}
          hierarchy={hierarchy}
          hierarchyLoading={hierarchyLoading}
          zoomIndex={zoomIndex}
          zoomSteps={zoomSteps}
          zoomIn={zoomIn}
          zoomOut={zoomOut}
          zoomReset={zoomReset}
          isInitialLoad={false}
        />
      </Suspense>

      <div data-testid="hierarchy-panel-footer">
        {footer}
      </div>
    </Box>
  );
};

export default HierarchyPanelContent;

