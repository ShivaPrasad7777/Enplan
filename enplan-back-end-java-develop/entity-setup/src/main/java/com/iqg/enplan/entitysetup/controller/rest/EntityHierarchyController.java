package com.iqg.enplan.entitysetup.controller.rest;

import com.iqg.enplan.entitysetup.dto.EntityHierarchyDto;
import com.iqg.enplan.entitysetup.service.EntityHierarchyService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.bind.annotation.CrossOrigin;

import java.util.List;
import java.util.Map;
import java.util.HashMap;
import java.util.Set;
import java.util.ArrayList;
// Additional collections/utilities used by hierarchy traversal helpers:
// - Deque/ArrayDeque: used to build and traverse ancestor/parent paths deterministically
// - HashSet: visited set to prevent infinite loops when traversing graphs with cycles
// - Objects: null-safe helper used in DTO parent selection and stream filters
// These imports support the buildPathTree/buildSubtree helper implementations below.
import java.util.Deque;
import java.util.ArrayDeque;
import java.util.Collections;
import java.util.HashSet;
import java.util.stream.Collectors;
import java.util.Objects;

/**
 * REST Controller for managing entity hierarchies.
 * Provides endpoints to retrieve hierarchical structures of entities.
 */
@RestController
@RequestMapping("/api/entity-hierarchy")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "Entity Hierarchy", description = "APIs for managing entity hierarchies")
@CrossOrigin(origins = "*")
public class EntityHierarchyController {
    
    private static final String TIMESTAMP_KEY = "timestamp";
    private static final String ERROR_KEY = "error";
    
    private final EntityHierarchyService entityHierarchyService;
    

    
    /**
     * Get the complete hierarchical structure for a specific entity by ID.
     * 
     * @param entityId the UUID of the entity
     * @return EntityHierarchyDto containing the complete hierarchy
     */
    @GetMapping("/{entityId}")
    @Operation(
        summary = "Get entity hierarchy by ID",
        description = "Retrieves the complete hierarchical structure for an entity including all parent relationships"
    )
    public ResponseEntity<EntityHierarchyDto> getEntityHierarchy(
            @Parameter(description = "ID of the entity") 
            @PathVariable Long entityId) {
        // Refactored: dispatch to hierarchical-visualization logic (root/branch/leaf)
        if (entityId == null) {
            log.error("Entity ID cannot be null");
            return ResponseEntity.internalServerError().build();
        }

        log.info("Requesting hierarchy for entity ID: {}", entityId);

        try {
            // Prefer JDBC-optimized traversal when available: this path fetches
            // the full set of DTOs and lightweight maps once and then performs
            // in-memory traversal to avoid repeated DB calls (N+1 problem).
            if (entityHierarchyService instanceof com.iqg.enplan.entitysetup.service.impl.EntityHierarchyJdbcServiceImpl jdbcService) {
                // Use JDBC helpers for efficient traversal
                List<EntityHierarchyDto> all = jdbcService.getAllHierarchiesOptimized();
                Map<Long, EntityHierarchyDto> entityById = all.stream()
                    .collect(Collectors.toMap(EntityHierarchyDto::getId, e -> e));

                Map<Long, List<Long>> childrenMap = jdbcService.getChildrenMap();
                Set<Long> entitiesWithParents = jdbcService.getAllEntitiesWithParents();

                /**
                 * Selection logic for returned hierarchy shape:
                 * - hasParents && hasChildren: return an ancestor path down to the
                 *   entity with its direct children attached (branch view). Uses
                 *   `buildAncestorWithChildren` to seed path nodes and attach children.
                 * - hasParents only: return a path-style tree from the root to the
                 *   entity (leaf-focused view) via `buildPathTree`.
                 * - no parents: return the full subtree rooted at the entity
                 *   (root/branch view) via `buildSubtree`.
                 *
                 * Rationale: these choices minimize further DB calls by using the
                 * pre-fetched `entityById` and `childrenMap`, and they reuse cloned
                 * nodes to prevent cycles and duplicate objects in the response.
                 */
                EntityHierarchyDto result;
                boolean hasParents = hasParents(entityId, entitiesWithParents);
                boolean hasChildren = hasChildren(entityId, childrenMap);

                if (hasParents && hasChildren) {
                    result = buildAncestorWithChildren(entityId, entityById, childrenMap);
                } else if (hasParents) {
                    result = buildPathTree(entityId, entityById);
                } else {
                    result = buildSubtree(entityId, entityById, childrenMap, new HashMap<>());
                }
                  /**
                 * - hasParents && hasChildren: return an ancestor path down to the
                 * nodes to prevent cycles and duplicate objects in the response.
                 */

                return ResponseEntity.ok(result);
            }

            // Fallback to existing service behavior
            return ResponseEntity.ok(entityHierarchyService.getEntityHierarchy(entityId));
        } catch (IllegalArgumentException e) {
            log.warn("Entity not found: {}", e.getMessage());
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            log.error("Error retrieving entity hierarchy for ID: {}", entityId, e);
            return ResponseEntity.internalServerError().build();
        }
    }
    
    /**
     * Get the complete hierarchical structure for a specific entity by legal business name.
     * 
     * @param legalBusinessName the legal business name of the entity
     * @return EntityHierarchyDto containing the complete hierarchy
     */
    @GetMapping("/by-name/{legalBusinessName}")
    @Operation(
        summary = "Get entity hierarchy by legal business name",
        description = "Retrieves the complete hierarchical structure for an entity using its legal business name"
    )
    public ResponseEntity<EntityHierarchyDto> getEntityHierarchyByLegalName(
            @Parameter(description = "Legal business name of the entity") 
            @PathVariable String legalBusinessName) {
        
        if (legalBusinessName == null || legalBusinessName.trim().isEmpty()) {
            log.error("Legal business name cannot be null or empty");
            return ResponseEntity.internalServerError().build();
        }
        
        log.info("Requesting hierarchy for entity with legal business name: {}", legalBusinessName);
        
        try {
            EntityHierarchyDto hierarchy = entityHierarchyService.getEntityHierarchyByLegalName(legalBusinessName);
            return ResponseEntity.ok(hierarchy);
        } catch (IllegalArgumentException e) {
            log.warn("Entity not found: {}", e.getMessage());
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            log.error("Error retrieving entity hierarchy for legal business name: {}", legalBusinessName, e);
            return ResponseEntity.internalServerError().build();
        }
    }
    
    /**
     * Get all root entities and their complete hierarchies.
     * 
     * @return List of EntityHierarchyDto for all root entities
     */
    @GetMapping("/roots")
    @Operation(
        summary = "Get all root hierarchies",
        description = "Retrieves hierarchical structures for all root entities (entities with no parents)"
    )
    public ResponseEntity<List<EntityHierarchyDto>> getAllRootHierarchies() {
        
        log.info("Requesting all root hierarchies");
        
        try {
            List<EntityHierarchyDto> hierarchies = entityHierarchyService.getAllRootHierarchies();
            return ResponseEntity.ok(hierarchies);
        } catch (Exception e) {
            log.error("Error retrieving all root hierarchies", e);
            return ResponseEntity.internalServerError().build();
        }
    }

    /**
     * Get all entities with their complete hierarchies (for frontend visualization).
     * Excludes soft-deleted entities.
     * 
     * @return List of EntityHierarchyDto for all entities with relationships (excluding soft-deleted)
     */
    @GetMapping("/all")
    @Operation(
        summary = "Get all hierarchies",
        description = "Retrieves hierarchical structures for all entities with their relationships, excluding soft-deleted entities"
    )
    public ResponseEntity<List<EntityHierarchyDto>> getAllHierarchies() {
        
        log.info("Requesting all hierarchies for frontend visualization (excluding soft-deleted entities)");
        
        try {
            if (entityHierarchyService instanceof com.iqg.enplan.entitysetup.service.impl.EntityHierarchyJdbcServiceImpl jdbcService) {
                // Call method that excludes soft-deleted entities
                List<EntityHierarchyDto> hierarchies = jdbcService.getAllHierarchiesOptimized();
                return ResponseEntity.ok(hierarchies);
            } else {
                // Fallback to root hierarchies if JDBC service not available
                List<EntityHierarchyDto> hierarchies = entityHierarchyService.getAllRootHierarchies();
                return ResponseEntity.ok(hierarchies);
            }
        } catch (Exception e) {
            log.error("Error retrieving all hierarchies", e);
            return ResponseEntity.internalServerError().build();
        }
    }
    
    /**
     * Health check endpoint for the hierarchy service.
     * 
     * @return simple status message
     */
    @GetMapping("/health")
    @Operation(
        summary = "Health check",
        description = "Simple health check endpoint for the entity hierarchy service"
    )
    public ResponseEntity<String> health() {
        return ResponseEntity.ok("Entity Hierarchy Service is running");
    }
    
    /**
     * Debug endpoint to check database table structure.
     * 
     * @return database table information
     */
    @GetMapping("/debug/table-info")
    @Operation(
        summary = "Debug table info",
        description = "Debug endpoint to check database table structure"
    )
    public ResponseEntity<Map<String, Object>> getTableInfo() {
        log.info("Requesting table structure information");
        
        try {
            // This will help us see what columns actually exist
            Map<String, Object> info = new HashMap<>();
            info.put("message", "Table structure check");
            info.put(TIMESTAMP_KEY, java.time.LocalDateTime.now().toString());
            
            // Try to get a simple count to see if the table exists
            addEntityCountInfo(info);
            
            return ResponseEntity.ok(info);
        } catch (Exception e) {
            log.error("Error getting table info", e);
            return ResponseEntity.internalServerError().build();
        }
    }

    /**
     * Debug endpoint to check assignedEntity data.
     *
     * @return debug information
     */
    @GetMapping("/debug-assigned-entity")
    @Operation(summary = "Debug assignedEntity data", description = "Shows what's in the assignedEntity column for debugging")
    public ResponseEntity<String> debugAssignedEntity() {
        try {
            if (entityHierarchyService instanceof com.iqg.enplan.entitysetup.service.impl.EntityHierarchyJdbcServiceImpl jdbcService) {
                jdbcService.debugAssignedEntityData();
                return ResponseEntity.ok("Debug information logged. Check the application logs.");
            } else {
                return ResponseEntity.ok("Debug method not available for current service implementation.");
            }
        } catch (Exception e) {
            log.error("Error debugging assignedEntity data", e);
            return ResponseEntity.status(500)
                    .body("Error: " + e.getMessage());
        }
    }

    /**
     * Debug endpoint to test the hierarchy building logic.
     *
     * @return debug information about hierarchy building
     */
    @GetMapping("/debug-hierarchy-building")
    @Operation(summary = "Debug hierarchy building", description = "Tests the hierarchy building logic step by step")
    public ResponseEntity<Map<String, Object>> debugHierarchyBuilding() {
        try {
            Map<String, Object> debugInfo = new HashMap<>();
            
            if (entityHierarchyService instanceof com.iqg.enplan.entitysetup.service.impl.EntityHierarchyJdbcServiceImpl jdbcService) {
                
                // Test the hierarchy building step by step
                debugInfo.put("message", "Testing hierarchy building logic");
                debugInfo.put(TIMESTAMP_KEY, java.time.LocalDateTime.now().toString());
                
                // Get all hierarchies
                List<EntityHierarchyDto> allHierarchies = jdbcService.getAllHierarchiesOptimized();
                debugInfo.put("allHierarchiesCount", allHierarchies.size());
                
                // Get entities with parents
                Set<Long> entitiesWithParents = jdbcService.getAllEntitiesWithParents();
                debugInfo.put("entitiesWithParentsCount", entitiesWithParents.size());
                debugInfo.put("entitiesWithParents", new ArrayList<>(entitiesWithParents));
                
                // Get children map
                Map<Long, List<Long>> childrenMap = jdbcService.getChildrenMap();
                debugInfo.put("childrenMapSize", childrenMap.size());
                debugInfo.put("childrenMap", childrenMap);
                
                // Get root hierarchies
                List<EntityHierarchyDto> rootHierarchies = jdbcService.getAllRootHierarchies();
                debugInfo.put("rootHierarchiesCount", rootHierarchies.size());
                debugInfo.put("rootHierarchies", rootHierarchies.stream()
                    .map(e -> Map.of("id", e.getId(), "name", e.getDisplayName(), "type", e.getEntityType()))
                    .collect(Collectors.toList()));
                
                return ResponseEntity.ok(debugInfo);
            } else {
                debugInfo.put(ERROR_KEY, "Debug method not available for current service implementation.");
                return ResponseEntity.ok(debugInfo);
            }
        } catch (Exception e) {
            log.error("Error debugging hierarchy building", e);
            Map<String, Object> errorInfo = new HashMap<>();
            errorInfo.put(ERROR_KEY, e.getMessage());
            errorInfo.put(TIMESTAMP_KEY, java.time.LocalDateTime.now().toString());
            return ResponseEntity.status(500).body(errorInfo);
        }
    }
    
    /**
     * Extracts entity count information and adds it to the info map.
     * 
     * @param info the map to add entity count information to
     */
    private void addEntityCountInfo(Map<String, Object> info) {
        try {
            long count = entityHierarchyService.getEntityCount();
            info.put("entityCount", count);
            info.put("status", "success");
        } catch (Exception e) {
            info.put(ERROR_KEY, e.getMessage());
            info.put("status", ERROR_KEY);
        }
    }

    // ---------- Refactoring helpers for hierarchical visualization ----------
    // Helpers are private and keep getEntityHierarchy small and readable.

    // Determine if an entity has any parents (uses set from JDBC helper)
    private boolean hasParents(Long entityId, Set<Long> entitiesWithParents) {
        return entitiesWithParents != null && entitiesWithParents.contains(entityId);
    }

    // Determine if an entity has any children (uses children map from JDBC helper)
    private boolean hasChildren(Long entityId, Map<Long, List<Long>> childrenMap) {
        return childrenMap != null && !childrenMap.getOrDefault(entityId, Collections.emptyList()).isEmpty();
    }

    // Deterministic selection of first parent id (null-safe). Choose smallest id when multiple parents exist.
    // SAFE CLEANUP: removed unused entityById parameter
    private Long firstParentId(EntityHierarchyDto dto) {
        if (dto == null || dto.getParent() == null || dto.getParent().isEmpty()) {
            return null;
        }
        // Convert parent DTOs to their ids, dropping any null ids
        // then sort and pick the smallest id deterministically.
        return dto.getParent().stream()
            .map(EntityHierarchyDto::getId)
            .filter(Objects::nonNull)
            .sorted()
            .findFirst()
            .orElse(null);
    }

    // Build subtree rooted at `rootId`. Reuses `parent` field in response as children links.
    // `created` is used to track already-created clones and prevent cycles.
    private EntityHierarchyDto buildSubtree(Long rootId,
                                           Map<Long, EntityHierarchyDto> entityById,
                                           Map<Long, List<Long>> childrenMap,
                                           Map<Long, EntityHierarchyDto> created) {
        if (rootId == null || entityById == null) return null;

        if (created.containsKey(rootId)) {
            return created.get(rootId);
        }

        // Retrieve the original DTO for this root id; return null if absent.
        // Clone it to a simple DTO and initialize an empty children list
        // before recursing so we can record it in `created` and prevent cycles.
        EntityHierarchyDto original = entityById.get(rootId);
        if (original == null) {
            return null;
        }

        EntityHierarchyDto clone = safeToSimple(original);
        clone.setParent(new ArrayList<>());
        created.put(rootId, clone);

        List<Long> children = (childrenMap == null) ? Collections.emptyList() : childrenMap.getOrDefault(rootId, Collections.emptyList());
        for (Long childId : children) {
            if (childId == null) {
                // skip null ids
            } else if (created.containsKey(childId)) {
                // avoid cycles: reuse existing clone
                clone.getParent().add(created.get(childId));
            } else {
                EntityHierarchyDto childSubtree = buildSubtree(childId, entityById, childrenMap, created);
                if (childSubtree != null) {
                    clone.getParent().add(childSubtree);
                }
            }
        }

        // Return the constructed clone representing this subtree root.
        return clone;
    }

    // Build a path-style tree from root -> ... -> leaf for a leaf node selection.
    private EntityHierarchyDto buildPathTree(Long leafId, Map<Long, EntityHierarchyDto> entityById) {
        if (leafId == null || entityById == null) return null;

        Deque<Long> path = new ArrayDeque<>();
        Set<Long> visited = new HashSet<>();
        Long current = leafId;

        // Walk parents up to the root (deterministic first-parent selection)
        while (current != null && !visited.contains(current)) {
            visited.add(current);
            path.addFirst(current); // build from root -> leaf
            EntityHierarchyDto dto = entityById.get(current);
            if (dto == null) break;
            current = firstParentId(dto);
        }

        // Construct nested DTOs along the path by cloning and linking via `parent` (used as children)
        EntityHierarchyDto rootClone = null;
        EntityHierarchyDto prevClone = null;

        for (Long id : path) {
            // Clone each node along the ancestor path into a lightweight DTO
            // and link them sequentially using `parent` as the children list.
            // `rootClone` captures the top of the constructed path and
            // `prevClone` is used to append the next clone as its child.
            EntityHierarchyDto orig = entityById.get(id);
            EntityHierarchyDto clone = safeToSimple(orig);
            clone.setParent(new ArrayList<>());

            if (prevClone == null) {
                rootClone = clone;
            } else {
                // Link the new clone as a child of the previously created clone.
                prevClone.getParent().add(clone);
            }
            // Advance the `prevClone` pointer to the clone we just created.
            prevClone = clone;
        }

        return rootClone == null ? safeToSimple(entityById.get(leafId)) : rootClone;
    }

    /**
     * Behavior:
     * - Returns the matching `EntityHierarchyDto` instance if found.
     * - Returns `null` if the root is null, no children exist, or the id
     *   cannot be found in the subtree.
     * - Uses depth-first recursion over the `parent` list of children.
     */
    private EntityHierarchyDto findNodeInPath(EntityHierarchyDto root, Long targetId) {
        if (root == null) return null;
        if (root.getId() != null && root.getId().equals(targetId)) return root;
        if (root.getParent() == null) return null;
        for (EntityHierarchyDto child : root.getParent()) {
            EntityHierarchyDto found = findNodeInPath(child, targetId);
            if (found != null) return found;
        }
        return null;
    }

    /**
     * Build an ancestor path for the specified `entityId` and attach its
     * direct children to the selected node.
     *
     * Steps:
     * 1. Construct a path-style tree from the root down to `entityId` using
     *    deterministic parent selection (`buildPathTree`).
     * 2. If no path exists, fall back to building the full subtree rooted at
     *    `entityId` to ensure a valid response.
     * 3. Seed the `created` map with nodes already present on the path to
     *    prevent duplicate clones and cycles, then attach direct children
     *    (via `attachDirectChildren`) to the selected node.
     *
     * Returns the path-root that now includes the selected node with its
     * attached children.
     */
    private EntityHierarchyDto buildAncestorWithChildren(Long entityId,
                                                         Map<Long, EntityHierarchyDto> entityById,
                                                         Map<Long, List<Long>> childrenMap) {
        EntityHierarchyDto pathRoot = buildPathTree(entityId, entityById);
        if (pathRoot == null) {
            return buildSubtree(entityId, entityById, childrenMap, new HashMap<>());
        }

        EntityHierarchyDto selectedNode = findNodeInPath(pathRoot, entityId);
        if (selectedNode == null) {
            return buildSubtree(entityId, entityById, childrenMap, new HashMap<>());
        }

        // Seed created map with nodes already in the path to prevent cycles
        Map<Long, EntityHierarchyDto> created = new HashMap<>();
        seedCreatedFromPath(pathRoot, created);
        attachDirectChildren(selectedNode, entityId, entityById, childrenMap, created);

        return pathRoot;
    }

    /**
     * Populate the `created` map with all nodes found in the provided `root`
     * path. This performs an iterative DFS over the path tree and records
     * each encountered node by id.
     *
     * Purpose:
     * - Ensure nodes already present in the ancestor path are reused rather
     *   than recreated when attaching children, preventing duplicate objects
     *   and infinite cycles when the graph contains cross-links.
     */
    private void seedCreatedFromPath(EntityHierarchyDto root, Map<Long, EntityHierarchyDto> created) {
        if (root == null || created == null) return;
        Deque<EntityHierarchyDto> stack = new ArrayDeque<>();
        stack.push(root);
        while (!stack.isEmpty()) {
            EntityHierarchyDto node = stack.pop();
            if (node == null || node.getId() == null || created.containsKey(node.getId())) {
                continue;
            }
            created.put(node.getId(), node);
            if (node.getParent() != null && !node.getParent().isEmpty()) {
                for (EntityHierarchyDto c : node.getParent()) {
                    stack.push(c);
                }
            }
        }
    }

    /**
     * Attach direct child subtrees to `selectedNode` using `childrenMap`.
     *
     * For each direct child id of `entityId`, this method builds the child's
     * subtree via `buildSubtree`, reusing any already-created clones from
     * the `created` map to avoid cycles and duplicates. Successfully built
     * child subtrees are appended to `selectedNode.getParent()` which is
     * used here as the children collection in the response DTO.
     */
    private void attachDirectChildren(EntityHierarchyDto selectedNode,
                                      Long entityId,
                                      Map<Long, EntityHierarchyDto> entityById,
                                      Map<Long, List<Long>> childrenMap,
                                      Map<Long, EntityHierarchyDto> created) {
        if (selectedNode == null) return;
        List<Long> directChildren = (childrenMap == null) ? Collections.emptyList() : childrenMap.getOrDefault(entityId, Collections.emptyList());
        for (Long childId : directChildren) {
            if (childId == null) continue;
            EntityHierarchyDto childSub = buildSubtree(childId, entityById, childrenMap, created);
            if (childSub != null) selectedNode.getParent().add(childSub);
        }
    }

    // Defensive wrapper for toSimpleDto() calls
    private EntityHierarchyDto safeToSimple(EntityHierarchyDto src) {
        if (src == null) return null;
        try {
            EntityHierarchyDto s = src.toSimpleDto();
            if (s.getParent() == null) s.setParent(new ArrayList<>());
            return s;
        } catch (Exception e) {
            log.debug("safeToSimple: fallback clone for id {} due to {}", src.getId(), e.getMessage());
            EntityHierarchyDto fallback = new EntityHierarchyDto();
            fallback.setId(src.getId());
            fallback.setDisplayName(src.getDisplayName());
            fallback.setEntityType(src.getEntityType());
            fallback.setLegalBusinessName(src.getLegalBusinessName());
            fallback.setParent(new ArrayList<>());
            return fallback;
        }
    }
}
