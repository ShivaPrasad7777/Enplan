import { Node } from 'reactflow';
import { applyDagreLayout } from 'commonApp/graphLayoutUtils';

export interface EntityData {
  id: number;
  displayName?: string;
  legalBusinessName?: string;
  entityType?: string;
  parent?: EntityData[];
}

export interface ProcessedNode extends Node {
  id: string;
  data: {
    label: string;
    entityType: string;
    displayName: string;
    totalDescendantsCount: number; // Changed to reflect total descendants count
  };
}

export interface ProcessedEdge {
  id: string;
  source: string;
  target: string;
  type?: string;
  style?: any;
  markerEnd?: any;
}

/**
 * Convert your JSON hierarchy data into React Flow nodes and edges
 */
export function processData(entities: EntityData[]): { nodes: ProcessedNode[]; edges: ProcessedEdge[] } {
  const nodes: ProcessedNode[] = [];
  const edges: ProcessedEdge[] = [];
  const processedIds = new Set<number>();

  // Track created edges to avoid duplicates (redundant lines in the UI)
  const edgeSet = new Set<string>();

  // First pass: create all nodes and build a map for children counting
  const entityMap = new Map<number, EntityData>();
  entities.forEach(entity => entityMap.set(entity.id, entity));

  // Helper function to count total descendants (direct + indirect) for an entity
  // Count direct children for the current screen/context. This avoids double-counting
  // and ensures badge numbers reflect the current subtree shown to the user.
  const countDirectChildren = (entityId: number): number => {
    if (!Array.isArray(entities) || entities.length === 0) return 0;
    return entities.filter(e => {
      const parents = e.parent ?? [];
      // Direct parent is the last element in the ancestor array (if present).
      // We compare the last ancestor's id to `entityId` to determine whether
      // the current entity is an immediate child of `entityId`. This avoids
      // counting indirect ancestors when computing direct-children counts
      // for the current view/subtree.
      if (parents.length === 0) {
        return false;
      }

      // the current entity is an immediate child of `entityId`. This avoids
      // counting indirect ancestors when computing direct-children counts
      // for the current view/subtree.
      const lastParent = parents[parents.length - 1];
      return lastParent?.id === entityId;
    }).length;
  };

  // Helper function to process entities recursively
  const processEntity = (entity: EntityData) => {
    if (processedIds.has(entity.id)) return;
    processedIds.add(entity.id);

    // Create node
    const node: ProcessedNode = {
      id: entity.id.toString(),
      type: 'custom',
      position: { x: 0, y: 0 }, // Will be set by Dagre
      data: {
        label: entity.displayName ?? entity.legalBusinessName ?? `Entity ${entity.id}`,
        entityType: entity.entityType ?? 'Unknown',
        displayName: entity.displayName ?? entity.legalBusinessName ?? `Entity ${entity.id}`,
        totalDescendantsCount: countDirectChildren(entity.id) // Show direct children count for badge
      }
    };
    nodes.push(node);

    // Process parent relationships and create a single edge from the immediate parent
    // (last item in the ancestor array) to avoid drawing redundant ancestor->descendant
    // links that cause overlapping/duplicate lines in the UI.
    if (entity.parent?.length) {
      const immediateParent = entity.parent[entity.parent.length - 1];
      if (immediateParent?.id != null) {
        const edgeKey = `${immediateParent.id}-${entity.id}`;
        if (!edgeSet.has(edgeKey)) {
          edgeSet.add(edgeKey);
          const edge: ProcessedEdge = {
            id: edgeKey,
            source: String(immediateParent.id),
            target: String(entity.id),
            type: 'step',
            style: {
              stroke: '#666666',
              strokeWidth: 1,
              strokeDasharray: 'none'
            },
            markerEnd: {
              type: 'arrow',
              width: 30,
              height: 30,
              color: '#666666'
            }
          };
          edges.push(edge);
        }
      }
      // Do not recursively process ancestor objects here; each entity in `entities`
      // will be handled by the top-level loop which prevents duplicate node/edge creation.
    }
  };

  // Process all entities
  entities.forEach(processEntity);

  return { nodes, edges };
}

/**
 * Apply Dagre layout to position nodes in a left-to-right tree structure
 */
export function getLayoutedElements(
  nodes: ProcessedNode[],
  edges: ProcessedEdge[],
  direction: 'TB' | 'LR' = 'LR'
): { nodes: ProcessedNode[]; edges: ProcessedEdge[] } {
  return applyDagreLayout(nodes, edges, { direction });
}

/**
 * Get the color scheme for different entity types
 */
export function getEntityColors(entityType: string): { border: string; title: string } {
  if (entityType?.toLowerCase().includes('rollup')) {
    return { border: '#4285F4', title: '#4285F4' };
  } else if (entityType?.toLowerCase().includes('planning')) {
    return { border: '#8E44AD', title: '#8E44AD' };
  }
  return { border: '#666666', title: '#666666' };
}
