import React, { useEffect, useState, useRef } from "react";
import ConnectionDropdownMenu from "../ConnectionDropdownMenu";
import nifiApiService from "../../api/nifi/nifiApiService";
import NotificationAlert from "commonApp/NotificationAlert";
import { createPortal } from "react-dom";

interface ConnectionRendererProps {
  connections: Array<{
    id: string;
    sourceId: string;
    targetId: string;
    relationships?: string[];
  }>;
  processors: Array<{
    id: string;
    name: string;
    position: { x: number; y: number };
  }>;
  onConnectionUpdate?: () => void;
}

type ConnectionPosition = {
  connectionId: string;
  relationship: string;
  sourceX: number;
  sourceY: number;
  targetX: number;
  targetY: number;
  midX: number;
  midY: number;
};

const calculateFallbackPositions = (
  connection: { id: string; relationships?: string[] },
  sourceProcessor: { position: { x: number; y: number } },
  targetProcessor: { position: { x: number; y: number } },
  positions: ConnectionPosition[],
): void => {
  // Fallback to center-to-center anchors
  // Assume processor card size: width 360, height 200
  const sourceX = sourceProcessor.position.x + 360 / 2; // horizontal center
  const sourceY = sourceProcessor.position.y + 200 / 2; // vertical center
  const targetX = targetProcessor.position.x + 360 / 2; // horizontal center
  const targetY = targetProcessor.position.y + 200 / 2; // vertical center

  connection.relationships?.forEach((relationship) => {
    positions.push({
      connectionId: connection.id,
      relationship,
      sourceX,
      sourceY,
      targetX,
      targetY,
      midX: (sourceX + targetX) / 2,
      midY: (sourceY + targetY) / 2,
    });
  });
};

const calculateDomPositions = (
  connection: { id: string; relationships?: string[] },
  sourceElement: Element,
  targetElement: Element,
  container: Element,
  positions: ConnectionPosition[],
): void => {
  const sourceRect = sourceElement.getBoundingClientRect();
  const targetRect = targetElement.getBoundingClientRect();

  // Compute container rect and scroll offsets so coordinates are stable
  // relative to the container's content (not just the visible viewport).
  const containerRect = container.getBoundingClientRect();
  const scrollLeft = (container as HTMLElement).scrollLeft || 0;
  const scrollTop = (container as HTMLElement).scrollTop || 0;

  // Use card centers for anchors and include scroll offsets so anchors
  // remain locked to cards while the container scrolls.
  const sourceX = sourceRect.left + sourceRect.width / 2 - containerRect.left + scrollLeft;
  const sourceY = sourceRect.top + sourceRect.height / 2 - containerRect.top + scrollTop;
  const targetX = targetRect.left + targetRect.width / 2 - containerRect.left + scrollLeft;
  const targetY = targetRect.top + targetRect.height / 2 - containerRect.top + scrollTop;

  connection.relationships?.forEach((relationship) => {
    positions.push({
      connectionId: connection.id,
      relationship,
      sourceX,
      sourceY,
      targetX,
      targetY,
      midX: (sourceX + targetX) / 2,
      midY: (sourceY + targetY) / 2,
    });
  });
};

const processConnection = (
  connection: {
    id: string;
    sourceId: string;
    targetId: string;
    relationships?: string[];
  },
  processors: Array<{ id: string; position: { x: number; y: number } }> ,
  container: Element,
  positions: ConnectionPosition[],
): void => {
  const sourceProcessor = processors.find((p) => p.id === connection.sourceId);
  const targetProcessor = processors.find((p) => p.id === connection.targetId);

  if (
    !sourceProcessor ||
    !targetProcessor ||
    !connection.relationships ||
    connection.relationships.length === 0
  ) {
    return;
  }

  const sourceElement = container.querySelector(
    `[data-processor-id="${connection.sourceId}"]`,
  );
  const targetElement = container.querySelector(
    `[data-processor-id="${connection.targetId}"]`,
  );

  if (!sourceElement || !targetElement) {
    calculateFallbackPositions(
      connection,
      sourceProcessor,
      targetProcessor,
      positions,
    );
    return;
  }

  calculateDomPositions(
    connection,
    sourceElement,
    targetElement,
    container,
    positions,
  );
};

/**
 * Creates a constrained path:
 * - If both cards are in the same lane (x nearly equal), draw a vertical line within that lane.
 * - Otherwise, keep the horizontal segment at the source row (y1) and only drop vertically at target x.
 */
const getConstrainedPath = (
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): string => {
  // Create a path that always contains an explicit middle vertex
  // at the geometric midpoint. This guarantees `markerMid` will
  // be applied and allows us to display an arrow in the center
  // of the visual connection line.
  const midX = (x1 + x2) / 2;
  const midY = (y1 + y2) / 2;
  return `M ${x1} ${y1} L ${midX} ${midY} L ${x2} ${y2}`;
};

const ConnectionRenderer: React.FC<ConnectionRendererProps> = ({
  connections,
  processors,
  onConnectionUpdate,
}) => {
  const [connectionPositions, setConnectionPositions] = useState<
    ConnectionPosition[]
  >([]);
  // Toolbar action handlers - extracted to reduce complexity
  const [containerOffset, setContainerOffset] = useState<{ left: number; top: number }>({ left: 0, top: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  
  // State for dropdown menu
  const [menuAnchorPosition, setMenuAnchorPosition] = useState<{
    top: number;
    left: number;
  } | null>(null);
  const [selectedConnectionId, setSelectedConnectionId] = useState<string | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  
  // Notification states
  const [showDeleteWarning, setShowDeleteWarning] = useState(false);
  const [connectionToDelete, setConnectionToDelete] = useState<string | null>(null);
  const [showSuccessNotification, setShowSuccessNotification] = useState(false);
  const [showErrorNotification, setShowErrorNotification] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState('');

  // Handler for connection line right-click (context menu)
  const handleConnectionRightClick = (event: React.MouseEvent, connectionId: string) => {
    console.log('=== handleConnectionRightClick called ===');
    console.log('Event type:', event.type);
    console.log('Connection ID:', connectionId);
    console.log('Click position:', { x: event.clientX, y: event.clientY });
    
    event.preventDefault();
    event.stopPropagation();
    
    setSelectedConnectionId(connectionId);
    setMenuAnchorPosition({
      top: event.clientY,
      left: event.clientX,
    });
    setIsMenuOpen(true);
    
    console.log('Menu should now be open');
  };

  // Handler to close menu
  const handleMenuClose = () => {
    setIsMenuOpen(false);
    setMenuAnchorPosition(null);
    setSelectedConnectionId(null);
  };

  // Handler for Configure action
  const handleConfigure = async () => {
    if (!selectedConnectionId) return;
    
    handleMenuClose();
    setNotificationMessage('Configure connection feature coming soon');
    setShowSuccessNotification(true);
  };

  // Handler for Delete action - shows warning dialog
  const handleDelete = () => {
    if (!selectedConnectionId) return;
    setConnectionToDelete(selectedConnectionId);
    handleMenuClose();
    setShowDeleteWarning(true);
  };

  // Confirm delete action
  const confirmDelete = async () => {
    if (!connectionToDelete) return;
    
    setShowDeleteWarning(false);
    
    try {
      console.log('Deleting connection:', connectionToDelete);
      
      // Find the connection to get source and target processor IDs
      const connection = connections.find(conn => conn.id === connectionToDelete);
      
      // 1. Delete the connection first
      await nifiApiService.deleteConnection(connectionToDelete);
      
      // 2. Immediately refresh connections list for instant visual update
      if (onConnectionUpdate) {
        onConnectionUpdate();
      }
      
      // 3. Refresh source and target processors in background (don't wait)
      if (connection?.sourceId && connection?.targetId) {
        console.log('Refreshing processors after connection deletion...');
        Promise.all([
          nifiApiService.getProcessor(connection.sourceId),
          nifiApiService.getProcessor(connection.targetId)
        ]).then(() => {
          console.log('Processors refreshed successfully');
        }).catch((err) => {
          console.error('Failed to refresh processors:', err);
        });
      }
      
      setNotificationMessage('Connection deleted successfully');
      setShowSuccessNotification(true);
      setConnectionToDelete(null);
    } catch (error) {
      console.error('Failed to delete connection:', error);
      setNotificationMessage('Failed to delete connection');
      setShowErrorNotification(true);
      setConnectionToDelete(null);
    }
  };

  // Cancel delete action
  const cancelDelete = () => {
    setShowDeleteWarning(false);
    setConnectionToDelete(null);
  };

  // Handler for Empty Queue action
  const handleEmptyQueue = async () => {
    if (!selectedConnectionId) return;
    
    handleMenuClose();
    
    try {
      console.log('Emptying queue for connection:', selectedConnectionId);
      await nifiApiService.emptyConnectionQueue(selectedConnectionId);
      
      setNotificationMessage('Queue emptying process started');
      setShowSuccessNotification(true);
    } catch (error) {
      console.error('Failed to empty queue:', error);
      setNotificationMessage('Failed to empty queue');
      setShowErrorNotification(true);
    }
  };

  useEffect(() => {
    const updatePositions = () => {
      if (!containerRef.current) return;

      // Ensure the overlay div retains absolute positioning even when global
      // stylesheet rules attempt to force direct children to `position: relative`.
      // We apply styles using `setProperty(..., 'important')` so they win over
      // aggressive rules in `ProcessGroupBox.scss`.
      const overlayEl = containerRef.current;
      try {
        overlayEl.style.setProperty('position', 'absolute', 'important');
        overlayEl.style.setProperty('left', '0', 'important');
        overlayEl.style.setProperty('top', '0', 'important');
        overlayEl.style.setProperty('width', '100%', 'important');
        overlayEl.style.setProperty('height', '100%', 'important');
        // Keep overlay low so visible SVG renders behind cards
        overlayEl.style.setProperty('pointer-events', 'none', 'important');
        overlayEl.style.setProperty('z-index', '0', 'important');

        const svgEl = overlayEl.querySelector('svg');
        if (svgEl && svgEl instanceof HTMLElement) {
          svgEl.style.setProperty('position', 'absolute', 'important');
          svgEl.style.setProperty('left', '0', 'important');
          svgEl.style.setProperty('top', '0', 'important');
          svgEl.style.setProperty('width', '100%', 'important');
          svgEl.style.setProperty('height', '100%', 'important');
          // Visible SVG should be visually present but not intercept events
          svgEl.style.setProperty('pointer-events', 'none', 'important');
          svgEl.style.setProperty('z-index', '0', 'important');
        }
      } catch (err) {
        // setProperty may fail in some test environments; ignore safely
        // and continue with the position calculation logic.
      }

      const container = containerRef.current.closest(".processor-container");
      if (!container) return;
    // Calculate container offset for correct coordinate translation in the hit-testing SVG
      const containerRect = container.getBoundingClientRect();
      setContainerOffset({ left: containerRect.left, top: containerRect.top });

      const positions: ConnectionPosition[] = [];

      connections.forEach((connection) => {
        processConnection(
          connection,
          processors,
          container,
          positions,
        );
      });

      setConnectionPositions(positions);
    };

    updatePositions();

    window.addEventListener("resize", updatePositions);
    window.addEventListener("scroll", updatePositions, true);

    const observer = new MutationObserver(updatePositions);
    const container = containerRef.current?.closest(".processor-container");
    if (container) {
      observer.observe(container, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["style", "class"],
      });
    }

    return () => {
      window.removeEventListener("resize", updatePositions);
      window.removeEventListener("scroll", updatePositions, true);
      observer.disconnect();
    };
  }, [connections, processors]);

  return (
    <div
      ref={containerRef}
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "auto",
        zIndex: 10,
      }}
    >
      {/* Connection Lines without Arrow Heads */}
      <svg
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: "100%",
          height: "100%",
          pointerEvents: "none",
          zIndex: 0,
          overflow: "visible",
        }}
      >
        {/* Global defs retained for fallback; per-connection markers are defined inside each group to allow dynamic color */}
        {/* No arrowhead markers; lines only */}

        {connectionPositions.map((pos, index) => {
          // Determine line color and style based on relationship
          const getLineConfig = (
            relationship: string,
          ): { color: string; strokeDasharray: string } => {
            const rel = relationship.toLowerCase();
            // Use dashed lines for all relationships by default
            if (rel === "success") {
              return {
                color: "#4caf50",
                strokeDasharray: "0",
              };
            } else if (rel === "failure") {
              return {
                color: "#f44336",
                strokeDasharray: "0",
              };
            }
            return {
              color: "#8a8a8a",
              strokeDasharray: "0",
            };
          };

          const config = getLineConfig(pos.relationship);

          // Calculate orthogonal (stepped) path to use the horizontal gap cleanly
          const linePath = getConstrainedPath(
            pos.sourceX,
            pos.sourceY,
            pos.targetX,
            pos.targetY,
          );

          const markerId = `arrow-mid-${pos.connectionId}-${index}`;

          return (
            <g 
              key={`connection-${pos.connectionId}-${pos.relationship}-${index}`}
            >
              {/* Per-connection marker so the arrow fill can match the line color */}
              <defs>
                <marker id={markerId} viewBox="0 0 10 10" refX="10" refY="5" markerWidth="8" markerHeight="8" orient="auto" markerUnits="strokeWidth">
                  <path d="M 0 0 L 10 5 L 0 10 z" fill={config.color} />
                </marker>
              </defs>
              {/* Main visible connection line (renders behind cards; not interactive) */}
              <path
                d={linePath}
                stroke={config.color}
                strokeWidth="2.5"
                fill="none"
                strokeDasharray={config.strokeDasharray}
                markerMid={`url(#${markerId})`}
                style={{
                  opacity: 0.8,
                  visibility: "visible",
                  cursor: "default",
                  pointerEvents: "none",
                }}
              />

              {/* glow removed: only solid line and arrowhead render now */}
            </g>
          );
        })}

        {/* Relationship labels removed to keep only lines between processors */}
      </svg>

      {/* Top-layer invisible SVG portal used solely for hit-testing and context-menu */}
      {createPortal(
        <svg
          style={{
            position: 'fixed',
            left: 0,
            top: 0,
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
            zIndex: 20,
            overflow: 'visible',
          }}
        >
          <g transform={`translate(${containerOffset.left}, ${containerOffset.top})`}>
            {connectionPositions.map((pos, index) => {
              const linePath = getConstrainedPath(
                pos.sourceX,
                pos.sourceY,
                pos.targetX,
                pos.targetY,
              );

              return (
                <path
                  key={`hit-${pos.connectionId}-${pos.relationship}-${index}`}
                  d={linePath}
                  stroke="transparent"
                  strokeWidth={15}
                  fill="none"
                  style={{ cursor: 'pointer', pointerEvents: 'all' }}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleConnectionRightClick(e, pos.connectionId);
                  }}
                />
              );
            })}
          </g>
        </svg>,
        document.body,
      )}

      {/* Connection Dropdown Menu */}
      <ConnectionDropdownMenu
        anchorPosition={menuAnchorPosition}
        isOpen={isMenuOpen}
        onClose={handleMenuClose}
        onConfigure={handleConfigure}
        onDelete={handleDelete}
        onEmptyQueue={handleEmptyQueue}
      />
      {createPortal(
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          pointerEvents: 'none',
          zIndex: 9999,
        }}>
          <div style={{ pointerEvents: 'auto' }}>
            {/* Delete Warning Notification */}
            <NotificationAlert
              open={showDeleteWarning}
              variant="warning"
              title="Delete Connection"
              message="Are you sure you want to delete this connection? This action cannot be undone."
              onClose={cancelDelete}
              actions={[
                {
                  label: 'Cancel',
                  onClick: cancelDelete,
                  emphasis: 'secondary',
                },
                {
                  label: 'Delete',
                  onClick: confirmDelete,
                  emphasis: 'primary',
                },
              ]}
              showBackdrop={true}
            />

            {/* Success Notification */}
            <NotificationAlert
              open={showSuccessNotification}
              variant="success"
              message={notificationMessage}
              onClose={() => setShowSuccessNotification(false)}
              autoHideDuration={3000}
            />

            {/* Error Notification */}
            <NotificationAlert
              open={showErrorNotification}
              variant="error"
              message={notificationMessage}
              onClose={() => setShowErrorNotification(false)}
              autoHideDuration={5000}
            />
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};

export default ConnectionRenderer;
