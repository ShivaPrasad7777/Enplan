import React, { useEffect, useState, useRef } from "react";

interface HorizontalConnectorsProps {
  processors: Array<{
    id: string;
    name: string;
    position: { x: number; y: number };
  }>;
}

interface ConnectorLine {
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  topLine: boolean;
}

const HorizontalConnectors: React.FC<HorizontalConnectorsProps> = ({
  processors,
}) => {
  const [connectorLines, setConnectorLines] = useState<ConnectorLine[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const updateConnectors = () => {
      if (!containerRef.current) return;

      const container = containerRef.current.closest(".processor-container");
      if (!container) return;

      const containerRect = container.getBoundingClientRect();
      const lines: ConnectorLine[] = [];

      // Get all processor elements sorted by position
      const processorElements: Array<{
        id: string;
        element: Element;
        rect: DOMRect;
      }> = [];

      processors.forEach((processor) => {
        const element = container.querySelector(
          `[data-processor-id="${processor.id}"]`,
        );
        if (element) {
          const rect = element.getBoundingClientRect();
          processorElements.push({
            id: processor.id,
            element,
            rect,
          });
        }
      });

      // Sort by left position to find adjacent cards
      processorElements.sort((a, b) => a.rect.left - b.rect.left);

      // Create horizontal lines between adjacent processors
      for (let i = 0; i < processorElements.length - 1; i++) {
        const current = processorElements[i];
        const next = processorElements[i + 1];

        // Check if they're on the same row (similar vertical position)
        const verticalDiff = Math.abs(
          current.rect.top - next.rect.top,
        );
        if (verticalDiff < 20) {
          // Same row threshold
          // Top connector line
          const topStartX = current.rect.right - containerRect.left;
          const topStartY =
            current.rect.top - containerRect.top + 15; // Near top of card
          const topEndX = next.rect.left - containerRect.left;
          const topEndY =
            next.rect.top - containerRect.top + 15; // Near top of card

          lines.push({
            startX: topStartX,
            startY: topStartY,
            endX: topEndX,
            endY: topEndY,
            topLine: true,
          });

          // Bottom connector line
          const bottomStartX = current.rect.right - containerRect.left;
          const bottomStartY =
            current.rect.bottom - containerRect.top - 15; // Near bottom of card
          const bottomEndX = next.rect.left - containerRect.left;
          const bottomEndY =
            next.rect.bottom - containerRect.top - 15; // Near bottom of card

          lines.push({
            startX: bottomStartX,
            startY: bottomStartY,
            endX: bottomEndX,
            endY: bottomEndY,
            topLine: false,
          });
        }
      }

      setConnectorLines(lines);
    };

    updateConnectors();

    window.addEventListener("resize", updateConnectors);
    window.addEventListener("scroll", updateConnectors, true);

    const observer = new MutationObserver(updateConnectors);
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
      window.removeEventListener("resize", updateConnectors);
      window.removeEventListener("scroll", updateConnectors, true);
      observer.disconnect();
    };
  }, [processors]);

  return (
    <div
      ref={containerRef}
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: 5,
      }}
    >
      <svg
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: "100%",
          height: "100%",
          pointerEvents: "none",
          zIndex: 5,
          overflow: "visible",
        }}
      >
        <defs>
          {/* Left arrow head for start of lines */}
          <marker
            id="arrowhead-left"
            markerWidth="10"
            markerHeight="10"
            refX="1"
            refY="3"
            orient="auto"
          >
            <polygon points="10 0, 0 3, 10 6" fill="#b3b3b3" />
          </marker>

          {/* Right arrow head for end of lines */}
          <marker
            id="arrowhead-right"
            markerWidth="10"
            markerHeight="10"
            refX="9"
            refY="3"
            orient="auto"
          >
            <polygon points="0 0, 10 3, 0 6" fill="#b3b3b3" />
          </marker>
        </defs>

        {/* Horizontal connector lines */}
        {connectorLines.map((line) => (
          <g key={`connector-line-${line.startX}-${line.startY}-${line.endX}-${line.endY}`}>
            {/* Main line */}
            <line
              x1={line.startX}
              y1={line.startY}
              x2={line.endX}
              y2={line.endY}
              stroke="#b3b3b3"
              strokeWidth="2"
              strokeDasharray="0"
              opacity="0.6"
              markerStart="url(#arrowhead-left)"
              markerEnd="url(#arrowhead-right)"
              style={{
                pointerEvents: "none",
              }}
            />

            {/* Subtle glow effect */}
            <line
              x1={line.startX}
              y1={line.startY}
              x2={line.endX}
              y2={line.endY}
              stroke="#b3b3b3"
              strokeWidth="4"
              strokeDasharray="0"
              opacity="0.1"
              style={{
                pointerEvents: "none",
              }}
            />
          </g>
        ))}
      </svg>
    </div>
  );
};

export default HorizontalConnectors;
