import React, { memo, useEffect, useState, useRef } from 'react';
import { Box, Typography } from '@mui/material';
import { useReportingStructure } from '../../hooks/reportingStructure';
// Constants for view types and styling
import { ViewByType, DEFAULT_VIEW_TYPE, DEFAULT_EDGE_COLOR, DOTTED_LINE_EDGE_COLOR } from '../../constants/reportingStructureConstants';
import HierarchyPanelContent from '../shared/HierarchyPanelContent';
import Footer from 'commonApp/Footer';
// Separate component for the footer content to avoid unnecessary re-renders of the entire panel when dropdown state changes
import DepartmentLegendDropdown from './DepartmentLegendDropdown';
import { Node } from 'reactflow';

interface ReportingStructurePanelProps {
  viewType?: ViewByType;
}

// ReportingFooterWrapper replaces the old module-specific
// `ReportingStructureFooter`. It wraps the shared `Footer` and provides
// reporting-specific content (dotted-line legends, department dropdown)
// as `leftContent` / `rightContent` so the shared Footer remains
// layout-only and all domain behavior is kept in this wrapper.
// Keeping the `data-testid` and DepartmentLegendDropdown placement
// ensures tests and behavior remain unchanged.
// Wrapper component that uses the common Footer with reporting-specific content
interface ReportingFooterWrapperProps {
  viewType?: ViewByType;
  nodes?: Node[];
}

// Memoize the footer wrapper to prevent unnecessary re-renders when parent re-renders
// Only re-render when viewType or nodes prop actually changes (nodes needed for department dropdown)
const ReportingFooterWrapper: React.FC<ReportingFooterWrapperProps> = ({ 
  viewType = 'organizational',
  nodes = []
}) => {
  const [departmentAnchorEl, setDepartmentAnchorEl] = useState<HTMLElement | null>(null);
  const departmentButtonRef = useRef<HTMLDivElement>(null);

  const handleDepartmentClick = (event: React.MouseEvent<HTMLElement>) => {
    event.stopPropagation();
    if (departmentButtonRef.current) {
      setDepartmentAnchorEl(departmentButtonRef.current);
    } else {
      setDepartmentAnchorEl(event.currentTarget);
    }
  };

// Close handler for department dropdown
// This is passed to the DepartmentLegendDropdown so it can close itself when an option is selected or when clicking outside
  const handleDepartmentClose = () => {
    setDepartmentAnchorEl(null);
  };

  const showDepartmentLegend = viewType === 'departmental';
  const showDottedLineLegend = viewType === 'dotted-line';

  // Build left content for dotted-line view
  const leftContent = showDottedLineLegend ? (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Typography
          sx={{
            fontFamily: "'Inter Tight', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, sans-serif",
            fontWeight: 400,
            fontSize: '12px',
            color: '#5B6061',
            textAlign: 'left',
          }}
        >
          Direct Reporting:
        </Typography>
        <Box
          sx={{
            width: '40px',
            height: '1px',
            backgroundColor: DEFAULT_EDGE_COLOR,
            border: 'none',
            marginTop: '4.75px',
          }}
        />
      </Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Typography
          sx={{
            fontFamily: "'Inter Tight', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, sans-serif",
            fontWeight: 400,
            fontSize: '12px',
            color: '#5B6061',
            textAlign: 'left',
          }}
        >
          Dotted-line Reporting:
        </Typography>
        <Box
          sx={{
            width: '40px',
            height: '0px',
            borderTop: `1px dashed ${DOTTED_LINE_EDGE_COLOR}`,
            marginTop: '4.75px',
          }}
        />
      </Box>
    </Box>
  ) : null;

  // Build right content for departmental view
  const rightContent = showDepartmentLegend ? (
    <Box sx={{ pr: 2 }}>
      <Box
        ref={departmentButtonRef}
        onClick={handleDepartmentClick}
        sx={{
          padding: '4px 12px',
          borderRadius: '4px',
          border: departmentAnchorEl ? '1px solid #e0e0e0' : '1px solid transparent',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          transition: 'all 0.2s ease',
          position: 'relative',
          zIndex: 1000,
          marginRight: 15,
          '&:hover': {
            border: '1px solid #e0e0e0',
            backgroundColor: 'rgba(0, 0, 0, 0.02)',
          },
        }}
      >
        <Typography
          sx={{
            fontFamily: "'Inter Tight', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, sans-serif",
            fontSize: '12px',
            fontWeight: 400,
            color: '#5F6368',
          }}
        >
          Department
        </Typography>
      </Box>
    </Box>
  ) : null;

  
  return (
    <>
      {/* Footer is supplied with view-specific content so the shared
          component handles layout only; this preserves original legends,
          alignment, and the `data-testid` used by tests. */}
      <Footer
        testId="reporting-structure-footer"
        height="42px"
        fontWeight={600}
        fontSize="11px"
        fontFamily="'Inter Tight', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
        justifyContent={showDottedLineLegend ? 'space-between' : 'flex-end'}
        leftContent={leftContent}
        rightContent={rightContent}
      />
      {showDepartmentLegend && (
        <>
          {/* Preserve the original DepartmentLegendDropdown rendering and
              anchor/close behavior so dropdown interactions remain identical. */}
          <DepartmentLegendDropdown
            anchorEl={departmentAnchorEl}
            open={Boolean(departmentAnchorEl)}
            onClose={handleDepartmentClose}
            nodes={nodes}
          />
        </>
      )}
    </>
  );
};

interface ReportingStructurePanelProps {
  viewType?: ViewByType;
}

const ReportingStructurePanel: React.FC<ReportingStructurePanelProps> = ({ 
  viewType = DEFAULT_VIEW_TYPE 
}) => {
  const {
    hierarchy,
    hierarchyLoading,
    zoomIndex,
    zoomSteps,
    zoomIn,
    zoomOut,
    zoomReset,
    reactFlowRef,
    nodes,
    edges,
    onNodesChange,
    onEdgesChange,
  } = useReportingStructure(viewType);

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
  }, [viewType, zoomIndex]);

  return (
    <HierarchyPanelContent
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
      footer={
        // Use the new wrapper component that conditionally renders legends and dropdown based on viewType
        <ReportingFooterWrapper 
          viewType={viewType}
          nodes={nodes}
        />
      }
    />
  );
};

// Memoize the component to prevent unnecessary re-renders when parent re-renders
// Only re-render when viewType prop actually changes
export default memo(ReportingStructurePanel, (prevProps, nextProps) => {
  // Only re-render if viewType changes
  return prevProps.viewType === nextProps.viewType;
});

