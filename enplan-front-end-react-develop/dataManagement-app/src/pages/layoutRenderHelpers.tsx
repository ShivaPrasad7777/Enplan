// Helper components for Layout rendering - extracted to reduce cognitive complexity
// Helper components for Layout rendering - extracted to reduce cognitive complexity
import React from 'react';
import { Box } from '@mui/material';
import ProcessGroupBox from '../components/ProcessGroupBox/ProcessGroupBox';
import ConnectionRenderer from '../components/ConnectionRenderer/ConnectionRenderer';
import GridBoard from '../components/Grid';
import CircularLoader from 'commonApp/CircularLoader';
import ControllerServices from './ControllerServices';
import HorizontalNavBar from '../components/HorizontalNavBar';
import Footer from '../components/Footer';
import {
  FLEX_COLUMN_LAYOUT,
  FLEX_AUTO_ITEM,
  FLEX_FIXED_ITEM,
} from '../constants/layoutStyles';
import { NavItem } from '../components/NavDropdownMenu';

// Top-level component for rendering a single processor/process-group box.
export type ProcessBoxWrapperProps = {
  item: any;
  isProcessorConfigurationOpen: boolean;
  setSelectedBoxId: (id: string | undefined) => void;
  setSelectedBoxName: (name: string | undefined) => void;
  onProcessGroupDoubleClick?: (groupId: string, groupName: string) => void;
  selectedBoxId: string | undefined;
  parentGroupId: string | null;
  setDraggingConnection: (connection: any) => void;
  connectionEndHandler: (targetProcessorId: string) => void;
  highlightedProcessorId: string | null;
  draggingConnection: any;
  setHighlightedProcessorId: (id: string | null) => void;
  setIsProcessorConfigurationOpen: (open: boolean) => void;
  triggerConfigure: number | undefined;
  handleCopyProcessor: () => Promise<void>;
  setCopyResponse?: (response: any) => void;
  onDelete?: (deletedId?: string) => void;
  setProcessorsWithReposition?: (processors: any[] | ((prev: any[]) => any[])) => void;
};

// Wrapper component to render either a processor or process group box based on the item type, and handle interactions like double-click, connection creation, and highlighting during connection drag.
export const ProcessBoxWrapper: React.FC<ProcessBoxWrapperProps> = ({
  item,
  isProcessorConfigurationOpen,
  setSelectedBoxId,
  setSelectedBoxName,
  onProcessGroupDoubleClick,
  selectedBoxId,
  parentGroupId,
  setDraggingConnection,
  connectionEndHandler,
  highlightedProcessorId,
  draggingConnection,
  setHighlightedProcessorId,
  setIsProcessorConfigurationOpen,
  triggerConfigure,
  handleCopyProcessor,
  setCopyResponse,
  onDelete,
  setProcessorsWithReposition,
}) => {
  const isProcessorItem = item.isProcessor === true;
// Debug logging for wrapper component
  const handleDoubleClick = React.useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      if (!isProcessorItem && onProcessGroupDoubleClick) {
        onProcessGroupDoubleClick(item.id, item.name);
      }
    },
    [isProcessorItem, onProcessGroupDoubleClick, item.id, item.name]
  );

  const handleConnectionStart = React.useCallback(
    (processorId: string, position: { x: number; y: number }) => {
      setDraggingConnection({
        sourceId: processorId,
        sourcePosition: position,
        currentPosition: position,
      });
    },
    [setDraggingConnection]
  );
// Debug logging for connection start and end
  const handleMouseEnterForConnection = React.useCallback(
    (processorId: string) => {
      if (draggingConnection) setHighlightedProcessorId(processorId);
    },
    [draggingConnection, setHighlightedProcessorId]
  );

  const handleMouseLeaveForConnection = React.useCallback(() => {
    if (draggingConnection) setHighlightedProcessorId(null);
  }, [draggingConnection, setHighlightedProcessorId]);

  const triggerConfigureProp = selectedBoxId === item.id ? triggerConfigure : undefined;

  return (
    <Box
      sx={{
        width: '440px',
        zIndex: isProcessorConfigurationOpen ? 0 : 10,
        pointerEvents: 'auto',
      }}
    >
      <ProcessGroupBox
        id={item.id}
        name={item.name}
        position={item.position || { x: 0, y: 0 }}
        runningCount={item.runningCount}
        stoppedCount={item.stoppedCount}
        invalidCount={item.invalidCount}
        disabledCount={item.disabledCount}
        activeRemotePortCount={item.activeRemotePortCount}
        inactiveRemotePortCount={item.inactiveRemotePortCount}
        queued={item.queued}
        input={item.input}
        read={item.read}
        written={item.written}
        output={item.output}
        upToDateCount={item.upToDateCount}
        locallyModifiedCount={item.locallyModifiedCount}
        staleCount={item.staleCount}
        locallyModifiedAndStaleCount={item.locallyModifiedAndStaleCount}
        syncFailureCount={item.syncFailureCount}
        onMouseDown={(e) => e.stopPropagation()}
        onClick={(id, name) => {
          setSelectedBoxId(id);
          setSelectedBoxName(name);
        }}
        onDoubleClick={!isProcessorItem && onProcessGroupDoubleClick ? handleDoubleClick : undefined}
        isDragging={false}
        isSelected={selectedBoxId === item.id}
        parentGroupId={parentGroupId ?? undefined}
        isProcessor={item.isProcessor}
        processorType={item.processorType}
        bundleGroup={item.bundleGroup}
        bundleArtifact={item.bundleArtifact}
        bundleVersion={item.bundleVersion}
        taskTime={item.taskTime}
        onConnectionStart={isProcessorItem ? handleConnectionStart : undefined}
        onConnectionEnd={isProcessorItem ? connectionEndHandler : undefined}
        isHighlighted={highlightedProcessorId === item.id}
        onMouseEnterForConnection={isProcessorItem ? handleMouseEnterForConnection : undefined}
        onMouseLeaveForConnection={isProcessorItem ? handleMouseLeaveForConnection : undefined}
        onConfigurationSliderStateChange={(isOpen) => {
          setIsProcessorConfigurationOpen(isOpen);
        }}
        triggerConfigure={triggerConfigureProp}
        onCopy={handleCopyProcessor}
        setCopyResponse={setCopyResponse}
        onDelete={onDelete}
        setProcessorsWithReposition={setProcessorsWithReposition}
        initialDisabledState={item.initialDisabledState ?? false}
        relationships={item.relationships || []}
      />
    </Box>
  );
};

interface ProcessorsViewProps {
  // [CHANGE] 2026-04-16: Added for processor copy-paste fix
  setCopyResponse?: (response: any) => void;
  processors: any[]; // Contains both processors and nested process groups
  connections: any[];
  selectedBoxId: string | undefined;
  triggerConfigure: number | undefined;
  parentGroupId: string | null;
  draggingConnection: any;
  highlightedProcessorId: string | null;
  setSelectedBoxId: (id: string | undefined) => void;
  setSelectedBoxName: (name: string | undefined) => void;
  setDraggingConnection: (connection: any) => void;
  setHighlightedProcessorId: (id: string | null) => void;
  setIsProcessorConfigurationOpen: (open: boolean) => void;
  handleCopyProcessor: () => Promise<void>;
  connectionEndHandler: (targetProcessorId: string) => void;
  isProcessorConfigurationOpen: boolean;
  onConnectionUpdate?: () => Promise<void>;
  onDelete?: (deletedId?: string) => void;
  setProcessorsWithReposition?: (processors: any[] | ((prev: any[]) => any[])) => void;
  onProcessGroupDoubleClick?: (groupId: string, groupName: string) => void; // For navigating into nested process groups
}

export const ProcessorsView: React.FC<ProcessorsViewProps> = ({
  processors,
  connections,
  selectedBoxId,
  triggerConfigure,
  parentGroupId,
  draggingConnection,
  highlightedProcessorId,
  setSelectedBoxId,
  setSelectedBoxName,
  setDraggingConnection,
  setHighlightedProcessorId,
  setIsProcessorConfigurationOpen,
  handleCopyProcessor,
  connectionEndHandler,
  isProcessorConfigurationOpen,
  onConnectionUpdate,
  onDelete,
  setProcessorsWithReposition,
  onProcessGroupDoubleClick,
  // [CHANGE] 2026-04-16: Propagate setCopyResponse to each ProcessGroupBox for dropdown copy-paste
  setCopyResponse,
}) => {
  const sortedProcessors = [...processors].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  // Render helper: map each item to a top-level `ProcessBoxWrapper` component (moved to module scope)

  return (
    <div
      className="processor-container"
      style={{
        // [CHANGE] 2026-04-16: Updated styles to use a grid layout for better organization of processors and nested process groups, with consistent spacing. Also added a subtle background pattern to help visually separate the layout area.
        width: '100%',
        height: '100%',
        minHeight: 'calc(100vh - 200px)',
        backgroundColor: '#fff',
        backgroundSize: '10px 10px',
        backgroundImage:
          'linear-gradient(to right, rgba(220, 220, 220, 0.2) 0.5px, transparent 0.5px), linear-gradient(to bottom, rgba(220, 220, 220, 0.2) 0.5px, transparent 0.5px)',
        position: 'relative',
        overflowY: 'auto',
        overflowX: 'hidden',
        padding: '15px',
        pointerEvents: isProcessorConfigurationOpen ? 'none' : 'auto',
        zIndex: 1,
      }}
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 440px)',
          columnGap: '80px',
          rowGap: '80px',
          alignItems: 'start',
          justifyContent: 'start',
          width: '100%',
        }}
      >
        {sortedProcessors.map(item => (
          <ProcessBoxWrapper
            key={item.id}
            item={item}
            isProcessorConfigurationOpen={isProcessorConfigurationOpen}
            setSelectedBoxId={setSelectedBoxId}
            setSelectedBoxName={setSelectedBoxName}
            onProcessGroupDoubleClick={onProcessGroupDoubleClick}
            selectedBoxId={selectedBoxId}
            parentGroupId={parentGroupId}
            setDraggingConnection={setDraggingConnection}
            connectionEndHandler={connectionEndHandler}
            highlightedProcessorId={highlightedProcessorId}
            draggingConnection={draggingConnection}
            setHighlightedProcessorId={setHighlightedProcessorId}
            setIsProcessorConfigurationOpen={setIsProcessorConfigurationOpen}
            triggerConfigure={triggerConfigure}
            handleCopyProcessor={handleCopyProcessor}
            setCopyResponse={setCopyResponse}
            onDelete={onDelete}
            setProcessorsWithReposition={setProcessorsWithReposition}
          />
        ))}
      </div>
      <ConnectionRenderer connections={connections} processors={processors} onConnectionUpdate={onConnectionUpdate} />
    </div>
  );
};

interface ProcessGroupsViewProps {
  processGroups: any[];
  onBoxClick: (boxId: string, boxName: string) => void;
  onBoxDoubleClick: (boxId: string, boxName: string) => void;
  onDelete: (deletedId?: string) => Promise<void>;
  onCopy: () => Promise<void>;
  setCopyResponse: (response: any) => void;
  parentGroupId: string | undefined;
  selectedBoxId: string | undefined;
  triggerConfigure: number | undefined;
}

export const ProcessGroupsView: React.FC<ProcessGroupsViewProps> = ({
  processGroups,
  onBoxClick,
  onBoxDoubleClick,
  onDelete,
  onCopy,
  setCopyResponse,
  parentGroupId,
  selectedBoxId,
  triggerConfigure,
}) => {
  return (
    <GridBoard
      processGroups={processGroups}
      onBoxClick={onBoxClick}
      onBoxDoubleClick={onBoxDoubleClick}
      onDelete={onDelete}
      onCopy={onCopy}
      setCopyResponse={setCopyResponse}
      onConfigure={() => {
        // ProcessGroupBox handles its own configuration slider
      }}
      parentGroupId={parentGroupId}
      selectedBoxId={selectedBoxId}
      triggerConfigure={triggerConfigure}
    />
  );
};

/**
 * Renders loading screen
 */
// [CHANGE] 2026-04-16: Replaced placeholder text with CircularLoader component for better UX during loading states
export const renderLoadingScreen = (isInAdminApp: boolean): React.ReactElement => {
  return (
    <div
      style={{
        // [CHANGE] 2026-04-16: Updated styles to center the loader and ensure it fills the available space, with a light background for better visibility of the spinner.
        position: 'relative',
        width: '100%',
        height: isInAdminApp ? '100%' : '100vh',
      }}
    >
      <CircularLoader variant="content" backgroundColor="#e0f2ff" activeColor="#007bff" speed={1} />
    </div>
  );
};

/**
 * Renders Controller Services view
 */
export const renderControllerServicesView = (
  isInAdminApp: boolean,
  navItems: NavItem[],
  setCurrentView: (view: "main" | "controller-services") => void,
): React.ReactElement => {
  return (
    <div
      style={{
        ...FLEX_COLUMN_LAYOUT,
        height: isInAdminApp ? "100%" : "100vh",
        maxHeight: isInAdminApp ? "100%" : "100vh",
      }}
    >
      <HorizontalNavBar navItems={navItems} visibleCount={6} />
      <div style={FLEX_AUTO_ITEM}>
        <ControllerServices onBack={() => setCurrentView("main")} />
      </div>
      <div style={FLEX_FIXED_ITEM} className="controller-services-main-footer">
        <Footer />
      </div>
    </div>
  );
};
