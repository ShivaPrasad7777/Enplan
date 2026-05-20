import React, { useMemo, Suspense, useEffect } from 'react';
import { Box, Drawer, Typography } from '@mui/material';
const CloseIcon = React.lazy(() => import('commonApp/CloseIcon'));
// Replaced EntityStructureFooter with shared `Footer` to remove duplicate
// footer implementations. We supply `leftContent` and `rightContent`
// so the shared Footer renders the exact same "Total Entity" text and
// legends without moving domain logic into the layout component.
import Footer from 'commonApp/Footer';
const HierarchyFlowRenderer = React.lazy(() => import('commonApp/HierarchyFlowRenderer'));
import { EntityHierarchyModel } from '../../services/entitySetupService';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store/configureStore';
import CustomNode from '../CustomNode';
import { processData, getLayoutedElements, EntityData } from '../../utils/graphUtils';
import { useHierarchyZoom } from 'commonApp/useHierarchyZoom';
import { useHierarchyDataProcessing, calculateHierarchyCount } from 'commonApp/useHierarchyDataProcessing';
import {
  DRAWER_STYLES,
  HEADER_STYLES,
  ADMIN_HEADER_STYLES
} from '../../constants/structureStyles';

interface EntityStructurePanelProps {
  open: boolean;
  onClose: () => void;
  selectedEntityName?: string | null;
}

const nodeTypes = {
  custom: CustomNode,
};

const EntityStructurePanel: React.FC<EntityStructurePanelProps> = ({ open, onClose, selectedEntityName = null }) => {
  const isInAdminApp = window.location.pathname.includes('/admin/entity-setup');

  // Track whether admin left-sidebar is expanded (body.sidebar-expanded)
  const [sidebarExpanded, setSidebarExpanded] = React.useState<boolean>(() => {
    return typeof document !== 'undefined' && document.body.classList.contains('sidebar-expanded');
  });

  React.useEffect(() => {
    if (typeof document === 'undefined') return;
    const obs = new MutationObserver(() => {
      setSidebarExpanded(document.body.classList.contains('sidebar-expanded'));
    });
    obs.observe(document.body, { attributes: true, attributeFilter: ['class'] });
    return () => obs.disconnect();
  }, []);

  // Calculate left offset and paper width so the Drawer doesn't sit under the admin sidebar
  let leftOffset = 0;
  if (isInAdminApp) {
    leftOffset = sidebarExpanded ? 240 : 42;
  }
  const paperWidth = isInAdminApp ? `calc(100% - ${leftOffset}px)` : '100%';

  // Get hierarchy data from Redux
  const hierarchy = useSelector((state: RootState) => state.entities.hierarchy);
  const hierarchyLoading = useSelector((state: RootState) => state.entities.hierarchyLoading);

  // Use shared zoom hook
  const { zoomIndex, zoomSteps, zoomIn, zoomOut, zoomReset, reactFlowRef } = useHierarchyZoom();

  useEffect(() => {
    if (reactFlowRef.current) {
      // Use double RAF to ensure DOM updates from zoom styles are applied
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (reactFlowRef.current) {
            reactFlowRef.current.fitView();
          }
        });
      });
    }
  }, [zoomIndex]);

  const closeAndReset = () => {
    // Reset zoom when closing
    zoomReset();
    onClose();
  };

  // Memoize processor to prevent recreation on every render
  const processor = useMemo(() => ({
    mapData: (entity: EntityHierarchyModel) => ({
      id: entity.id,
      displayName: entity.displayName,
      legalBusinessName: entity.legalBusinessName,
      entityType: entity.entityType,
      parent: entity.parent ?? []
    } as EntityData),
    processData: (entityData: EntityData[]) => processData(entityData),
    applyLayout: (nodes: any, edges: any) => getLayoutedElements(nodes, edges, 'LR')
  }), []);

  // Use shared hierarchy data processing hook
  const { nodes, edges, onNodesChange, onEdgesChange } = useHierarchyDataProcessing({
    hierarchy,
    hierarchyLoading,
    processor,
    layoutDirection: 'LR',
    reactFlowRef,
    preserveZoomOnViewChange: false,
    fitViewDelay: 0,
    logPrefix: 'EntityStructurePanel'
  });

  // Calculate total entity count using shared utility
  const totalCount = useMemo(() => calculateHierarchyCount(hierarchy), [hierarchy]);

  // Track when the HierarchyFlowRenderer reports it's ready after initial fit
  const [rendererReady, setRendererReady] = React.useState(false);

  // For admin app keep the Drawer mounted to avoid layout/tooltip/footer flashes.
  // While hierarchy is loading, render an empty content area; actual renderer will
  // reveal content when data & fit are ready.
  const shouldShowContent = !isInAdminApp || (hierarchy && !hierarchyLoading);


  return (
    <Drawer
      anchor="bottom"
      open={open}
      onClose={closeAndReset}
      variant="temporary"
      hideBackdrop={isInAdminApp}
      ModalProps={isInAdminApp ? {
        keepMounted: false,
        disablePortal: true,
      } : {}}
      sx={{
        ...DRAWER_STYLES,
          pointerEvents: 'none',
          '& .MuiDrawer-paper': {
          ...DRAWER_STYLES['& .MuiDrawer-paper'],
          left: `${leftOffset}px`,
          width: paperWidth,
          paddingTop: '0px',
          paddingLeft: '0px',
          margin: 0,
          pointerEvents: 'auto',
        }
      }}
    >
      <Box sx={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        overflow: 'hidden',
      }}>
        <Box sx={{
          ...HEADER_STYLES,
          ...(isInAdminApp && ADMIN_HEADER_STYLES),
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          px: 2,
        }}>
          <Typography variant="h6" sx={{ fontWeight: 600, color: '#3C4043', fontSize: '16.596px' }}>
            {selectedEntityName ? `Entity Structure – ${selectedEntityName}` : 'Entity Structure'}
          </Typography>
          <Suspense fallback={<div />}> 
            <CloseIcon onClick={closeAndReset} disableHover />
          </Suspense>
        </Box>

        {/* Main content area with scrollbars */}
        {shouldShowContent ? (
          <Suspense fallback={<div></div>}>
            <HierarchyFlowRenderer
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
              nodeTypes={nodeTypes}
              onInitialFitComplete={() => setRendererReady(true)}
            />
          </Suspense>
        ) : (
          <Box sx={{ flex: 1 }} />
        )}
{/*Footer is rendered once renderer reports ready to avoid flashes of footer content before initial fit*/}
        {shouldShowContent && rendererReady && (
          <>
            {/* Use shared Footer: leftContent shows total count; rightContent
                reproduces the rollup/planning legends. This preserves the
                original UI while centralizing layout logic. */}
            <Footer 
              height="42px"
              fontWeight={600}
              fontSize="11px"
              fontFamily="'InterTight-Regular', 'Inter Tight', sans-serif"
              justifyContent="space-between"
              leftContent={<Box> Total Entity: {totalCount} </Box>}
              rightContent={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, pr: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <Typography sx={{ fontSize: '12px', color: '#5B6061', fontWeight: 400 }}>Rollup Entity:</Typography>
                    <Box sx={{ width: 22, height: 22, borderRadius: '50%', backgroundColor: '#006fe6' }} />
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <Typography sx={{ fontSize: '12px', color: '#5B6061', fontWeight: 400 }}>Planning Entity:</Typography>
                    <Box sx={{ width: 22, height: 22, borderRadius: '50%', backgroundColor: '#5d2370' }} />
                  </Box>
                </Box>
              }
            />
          </>
        )}
      </Box>
    </Drawer>
  );
};

export default EntityStructurePanel;
