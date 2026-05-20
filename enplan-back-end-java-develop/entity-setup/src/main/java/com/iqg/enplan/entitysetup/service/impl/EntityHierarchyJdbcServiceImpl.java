package com.iqg.enplan.entitysetup.service.impl;

import com.iqg.enplan.entitysetup.dto.EntityHierarchyDto;
import com.iqg.enplan.entitysetup.service.EntityHierarchyService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Service;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.*;
import java.util.stream.Collectors;

/**
 * JDBC service implementation using advanced SQL with CTEs.
 * Provides the best performance by fetching all hierarchies in a single query.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class EntityHierarchyJdbcServiceImpl implements EntityHierarchyService {

    // Constants to avoid duplication
    private static final String LEGAL_BUSINESS_NAME = "legalbusinessname";
    private static final String DISPLAY_NAME = "displayname";
    private static final String ASSIGNED_ENTITY = "assignedEntity";
    private static final String ROLLUP = "rollup";
    private static final String ENTITY_TYPE = "entitytype";
    private static final String SELECT_ID = "SELECT id, ";

    private final JdbcTemplate jdbcTemplate;

    @Override
    public EntityHierarchyDto getEntityHierarchy(Long entityId) {
        log.debug("Building hierarchy for entity ID: {} using JDBC", entityId);
        
        // Use the optimized query to get all hierarchies and find the specific one
        List<EntityHierarchyDto> allHierarchies = getAllHierarchiesOptimized();
        
        return allHierarchies.stream()
                .filter(h -> h.getId().equals(entityId))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("Entity not found with ID: " + entityId));
    }

    @Override
    public EntityHierarchyDto getEntityHierarchyByLegalName(String legalBusinessName) {
        log.debug("Building hierarchy for entity with legal business name: {} using JDBC", legalBusinessName);
        
        // First get the entity ID, excluding soft-deleted entities
        String getEntityIdSql = "SELECT id FROM entity WHERE legalbusinessname = ? AND softdeleted = false";
        List<Long> entityIds = jdbcTemplate.queryForList(getEntityIdSql, Long.class, legalBusinessName);

        if (entityIds.isEmpty()) {
            throw new IllegalArgumentException("Entity not found with legal business name: " + legalBusinessName);
        }

        Long entityId = entityIds.get(0);
        return getEntityHierarchy(entityId);
    }

    @Override
    public List<EntityHierarchyDto> getAllRootHierarchies() {
        log.debug("Building hierarchies for all root entities using JDBC");

        // Get all hierarchies and filter for root entities
        List<EntityHierarchyDto> allHierarchies = getAllHierarchiesOptimized();
        log.debug("Retrieved {} total hierarchies", allHierarchies.size());

        // Find root entities (entities with no parents)
        Set<Long> entitiesWithParents = getAllEntitiesWithParents();
        log.debug("Found {} entities with parents: {}", entitiesWithParents.size(), entitiesWithParents);

        // Filter for root entities (entities with no parents)
        List<EntityHierarchyDto> rootEntities = allHierarchies.stream()
                .filter(entity -> !entitiesWithParents.contains(entity.getId()))
                .toList();

        log.info("Found {} root entities out of {} total entities", rootEntities.size(), allHierarchies.size());
        log.debug("Root entities: {}", rootEntities.stream()
            .map(e -> String.format("ID:%d, Name:%s, Type:%s", e.getId(), e.getDisplayName(), e.getEntityType()))
            .collect(Collectors.joining(", ")));

        return rootEntities;
    }

    @Override
    public long getEntityCount() {
        String countSql = "SELECT COUNT(*) FROM entity WHERE softdeleted = false";
        Long result = jdbcTemplate.queryForObject(countSql, Long.class);
        return result != null ? result : 0L;
    }

    /**
     * Gets all hierarchies by parsing the assignedEntity JSON column.
     * This method extracts relationships from the JSON data stored in each entity.
     * Excludes soft-deleted entities.
     */
    public List<EntityHierarchyDto> getAllHierarchiesOptimized() {
        log.debug("Building all hierarchies using JSON parsing from assignedEntity column (excluding soft-deleted entities)");

        // Debug: Check what's in the assignedEntity column
        debugAssignedEntityData();

        // Query to get all entities with their assignedEntity JSON data, excluding soft-deleted entities
        String jsonHierarchySql = """
            SELECT 
                e.id, 
                e.legalbusinessname, 
                e.entitytype, 
                e.displayname,
                e.assignedEntity
            FROM entity e
            WHERE e.softdeleted = false
            ORDER BY e.id
            """;

        try {
            List<EntityJsonRow> entityRows = jdbcTemplate.query(jsonHierarchySql, new EntityJsonRowMapper());
            log.debug("Retrieved {} entities with JSON data (excluding soft-deleted)", entityRows.size());

            if (!entityRows.isEmpty()) {
                log.debug("Sample entity: id={}, assignedEntity={}",
                    entityRows.get(0).getId(),
                    entityRows.get(0).getAssignedEntity());
            }

            return buildHierarchyFromJsonRows(entityRows);

        } catch (Exception e) {
            log.warn("JSON parsing failed, falling back to standard method", e);
            return fallbackToStandardMethod();
        }
    }

    /**
     * Gets all hierarchies excluding soft-deleted entities.
     * This is the main method called by the controller for the /all endpoint.
     */
    public List<EntityHierarchyDto> getAllHierarchiesExcludingSoftDeleted() {
        log.debug("Building all hierarchies excluding soft-deleted entities");
        return getAllHierarchiesOptimized();
    }

    /**
     * Simple method to test relationships directly - useful for debugging
     */
    public List<EntityHierarchyDto> getAllHierarchiesSimple() {
        log.debug("Building hierarchies using simple method");
        return fallbackToStandardMethod();
    }

    /**
     * Debug method to check what's in the assignedEntity column
     */
    public void debugAssignedEntityData() {
        String debugSql = SELECT_ID + LEGAL_BUSINESS_NAME + ", " + DISPLAY_NAME + ", " + ASSIGNED_ENTITY + " FROM entity WHERE softdeleted = false LIMIT 10";

        try {
            List<Map<String, Object>> results = jdbcTemplate.queryForList(debugSql);
            log.info("=== DEBUG: Checking assignedEntity column data (excluding soft-deleted entities) ===");
            log.info("Found {} entities to check", results.size());

            for (Map<String, Object> row : results) {
                // Handle both Integer and Long types from database
                Object idObj = row.get("id");
                Long id = (idObj instanceof Integer integer) ? integer.longValue() : (Long) idObj;
                String legalName = (String) row.get(LEGAL_BUSINESS_NAME);
                String displayName = (String) row.get(DISPLAY_NAME);

                // Handle PostgreSQL JSON type
                Object assignedEntityObj = row.get(ASSIGNED_ENTITY);
                String assignedEntity = null;
                if (assignedEntityObj instanceof String string) {
                    assignedEntity = string;
                } else if (assignedEntityObj != null) {
                    // Handle PGobject or other types
                    assignedEntity = assignedEntityObj.toString();
                }

                log.info("Entity ID: {}, Legal: '{}', Display: '{}'", id, legalName, displayName);
                if (assignedEntity == null) {
                    log.info("  assignedEntity: NULL");
                } else if (assignedEntity.trim().isEmpty()) {
                    log.info("  assignedEntity: EMPTY");
                } else {
                    log.info("  assignedEntity: {}", assignedEntity);
                    Set<Long> parsedIds = parseAssignedEntityJson(assignedEntity);
                    log.info("  parsed IDs: {}", parsedIds);
                }
            }

            // Also check what entity names actually exist in the database
            log.info("=== Checking existing entity names (excluding soft-deleted entities) ===");
            String legalNamesSql = "SELECT DISTINCT " + LEGAL_BUSINESS_NAME + " FROM entity WHERE softdeleted = false ORDER BY " + LEGAL_BUSINESS_NAME;
            List<String> existingLegalNames = jdbcTemplate.queryForList(legalNamesSql, String.class);
            log.info("Found {} unique legal business names: {}", existingLegalNames.size(), existingLegalNames);

            String displayNamesSql = "SELECT DISTINCT " + DISPLAY_NAME + " FROM entity WHERE softdeleted = false ORDER BY " + DISPLAY_NAME;
            List<String> existingDisplayNames = jdbcTemplate.queryForList(displayNamesSql, String.class);
            log.info("Found {} unique display names: {}", existingDisplayNames.size(), existingDisplayNames);

            log.info("=== END DEBUG ===");

        } catch (Exception e) {
            log.error("Error debugging assignedEntity data: {}", e.getMessage());
        }
    }

    /**
     * Builds the complete hierarchy structure from JSON data in assignedEntity column.
     * Business Rules:
     * - Rollup Entities can have multiple entities connected to them (they become parents)
     * - Planning Entities cannot have children (they are always leaves)
     * - The assignedEntity JSON represents entities that this entity is connected TO
     */
    private List<EntityHierarchyDto> buildHierarchyFromJsonRows(List<EntityJsonRow> rows) {
        Map<Long, EntityHierarchyDto> entityMap = new HashMap<>();
        Map<Long, Set<Long>> childrenMap = new HashMap<>();

        // First pass: create all entities
        for (EntityJsonRow row : rows) {
            EntityHierarchyDto entity = EntityHierarchyDto.builder()
                    .id(row.getId())
                    .legalBusinessName(row.getLegalBusinessName())
                    .entityType(row.getEntityType())
                    .displayName(row.getDisplayName())
                    .parent(new ArrayList<>())  // This will store the entities this entity is connected TO
                    .parents(new ArrayList<>()) // Keep this for internal logic
                    .build();

            entityMap.put(row.getId(), entity);
            childrenMap.put(row.getId(), new HashSet<>());
        }

        // Second pass: parse JSON and build relationships
        int relationshipCount = buildRelationshipsFromJson(rows, entityMap, childrenMap);

        log.debug("Built {} relationships from JSON data", relationshipCount);
        log.debug("Children map: {}", childrenMap);

        // Return all entities with their relationships built
        return new ArrayList<>(entityMap.values());
    }

    /**
     * Builds relationships from JSON data in assignedEntity column.
     */
    private int buildRelationshipsFromJson(List<EntityJsonRow> rows, Map<Long, EntityHierarchyDto> entityMap, Map<Long, Set<Long>> childrenMap) {
        int relationshipCount = 0;
        for (EntityJsonRow row : rows) {
            if (row.getAssignedEntity() != null && !row.getAssignedEntity().trim().isEmpty()) {
                try {
                    relationshipCount += processEntityRelationships(row, entityMap, childrenMap);
                } catch (Exception e) {
                    log.warn("Failed to parse JSON for entity {}: {}", row.getId(), e.getMessage());
                }
            }
        }
        return relationshipCount;
    }

    /**
     * Processes relationships for a single entity.
     */
    private int processEntityRelationships(EntityJsonRow row, Map<Long, EntityHierarchyDto> entityMap, Map<Long, Set<Long>> childrenMap) {
        int relationshipCount = 0;
        Set<Long> relatedIds = parseAssignedEntityJson(row.getAssignedEntity());

        for (Long relatedId : relatedIds) {
            if (entityMap.containsKey(relatedId)) {
                EntityHierarchyDto currentEntity = entityMap.get(row.getId());
                EntityHierarchyDto relatedEntity = entityMap.get(relatedId);

                if (currentEntity != null && relatedEntity != null && isRollupEntity(relatedEntity)) {
                    if (!currentEntity.getParent().contains(relatedEntity)) {
                        currentEntity.getParent().add(relatedEntity);
                        relationshipCount++;
                    }
                    childrenMap.get(relatedId).add(row.getId());
                } else if (relatedEntity != null) {
                    log.debug("Skipping relationship: {} is not a Rollup entity, cannot be parent",
                             relatedEntity.getDisplayName());
                }
            }
        }
        return relationshipCount;
    }

    /**
     * Checks if an entity is a Rollup entity.
     */
    private boolean isRollupEntity(EntityHierarchyDto entity) {
        return entity.getEntityType() != null && entity.getEntityType().toLowerCase().contains(ROLLUP);
    }

    /**
     * Parses a string as a numeric ID.
     */
    private Long parseNumericId(String item) {
        try {
            return Long.parseLong(item);
        } catch (NumberFormatException e) {
            return null;
        }
    }

    /**
     * Checks if an entity is a Rollup type by querying the database.
     */
    private boolean isEntityRollupType(Long entityId) {
        String entityTypeSql = "SELECT " + ENTITY_TYPE + " FROM entity WHERE id = ? AND softdeleted = false";
        try {
            String entityType = jdbcTemplate.queryForObject(entityTypeSql, String.class, entityId);
            return entityType != null && entityType.toLowerCase().contains(ROLLUP);
        } catch (Exception e) {
            log.debug("Could not determine entity type for ID {}: {}", entityId, e.getMessage());
            return false;
        }
    }

    /**
     * Parses the assignedEntity JSON column to extract related entity IDs.
     * Based on the structure: ["entityName1", "entityName2"] or [123, 456]
     */
    private Set<Long> parseAssignedEntityJson(String jsonData) {
        Set<Long> relatedIds = new HashSet<>();

        try {
            String cleanJson = jsonData.trim();
            log.debug("Parsing JSON: {}", cleanJson);

            if (isArrayFormat(cleanJson)) {
                parseArrayFormat(cleanJson, relatedIds);
            } else if (isObjectFormat(cleanJson)) {
                parseObjectFormat(cleanJson, relatedIds);
            }

        } catch (Exception e) {
            log.warn("Error parsing JSON data '{}': {}", jsonData, e.getMessage());
        }

        log.debug("Extracted {} IDs from JSON: {}", relatedIds.size(), relatedIds);
        return relatedIds;
    }

    /**
     * Checks if the JSON is in array format.
     */
    private boolean isArrayFormat(String cleanJson) {
        return cleanJson.startsWith("[") && cleanJson.endsWith("]");
    }

    /**
     * Checks if the JSON is in object format.
     */
    private boolean isObjectFormat(String cleanJson) {
        return cleanJson.startsWith("{") && cleanJson.endsWith("}");
    }

    /**
     * Parses array format JSON: ["name1", "name2"] or [123, 456].
     */
    private void parseArrayFormat(String cleanJson, Set<Long> relatedIds) {
        String content = cleanJson.substring(1, cleanJson.length() - 1);
        if (content.trim().isEmpty()) {
            return;
        }

        String[] items = content.split(",");
        for (String item : items) {
            String cleanItem = cleanQuotes(item.trim());
            processItem(cleanItem, relatedIds);
        }
    }

    /**
     * Parses object format JSON: {"ids": [1,2,3]} or {"names": ["name1", "name2"]}.
     */
    private void parseObjectFormat(String cleanJson, Set<Long> relatedIds) {
        if (!isValidObjectFormat(cleanJson)) {
            return;
        }

        String[] parts = cleanJson.split("[\\[\\],]");
        for (String part : parts) {
            String cleanPart = part.trim().replaceAll("[\"{}:]", "");
            if (isValidNumericPart(cleanPart)) {
                Long id = parseNumericId(cleanPart);
                if (id != null) {
                    relatedIds.add(id);
                    log.debug("Parsed ID from object: {}", id);
                } else {
                    log.debug("Could not parse ID: {}", cleanPart);
                }
            }
        }
    }

    /**
     * Checks if the object format JSON is valid for parsing.
     */
    private boolean isValidObjectFormat(String cleanJson) {
        return (cleanJson.contains("\"id\"") || cleanJson.contains("ids")) && !cleanJson.trim().isEmpty();
    }

    /**
     * Checks if a part is a valid numeric string.
     */
    private boolean isValidNumericPart(String part) {
        return !part.isEmpty() && part.matches("\\d+");
    }

    /**
     * Cleans quotes from a string.
     */
    private String cleanQuotes(String item) {
        if (item.startsWith("\"") && item.endsWith("\"")) {
            return item.substring(1, item.length() - 1);
        }
        return item;
    }

    /**
     * Processes a single item from JSON array.
     */
    private void processItem(String cleanItem, Set<Long> relatedIds) {
        Long id = parseNumericId(cleanItem);
        if (id != null) {
            relatedIds.add(id);
            log.debug("Parsed numeric ID: {}", id);
        } else {
            Long entityId = findEntityIdByName(cleanItem);
            if (entityId != null) {
                relatedIds.add(entityId);
                log.debug("Found entity ID {} for name: {}", entityId, cleanItem);
            } else {
                log.debug("Could not find entity with name: {}", cleanItem);
            }
        }
    }

    /**
     * Helper method to find entity ID by name (displayname or legalbusinessname).
     * Excludes soft-deleted entities.
     */
    private Long findEntityIdByName(String entityName) {
        try {
            // First try to find by displayname (what's in the JSON), excluding soft-deleted entities
            String sql = "SELECT id FROM entity WHERE displayname = ? AND softdeleted = false";
            List<Map<String, Object>> results = jdbcTemplate.queryForList(sql, entityName);

            if (!results.isEmpty()) {
                Object idObj = results.get(0).get("id");
                return (idObj instanceof Integer integer) ? integer.longValue() : (Long) idObj;
            }

            // If not found by displayname, try legalbusinessname as fallback, excluding soft-deleted entities
            sql = "SELECT id FROM entity WHERE legalbusinessname = ? AND softdeleted = false";
            results = jdbcTemplate.queryForList(sql, entityName);

            if (!results.isEmpty()) {
                Object idObj = results.get(0).get("id");
                return (idObj instanceof Integer integer) ? integer.longValue() : (Long) idObj;
            }

        } catch (Exception e) {
            log.debug("Error finding entity by name '{}': {}", entityName, e.getMessage());
        }
        return null;
    }

    /**
     * Gets all entities that have parent relationships by parsing JSON data.
     * This method identifies which entities are children of other entities.
     * Excludes soft-deleted entities.
     */
    public Set<Long> getAllEntitiesWithParents() {
        Set<Long> entitiesWithParents = new HashSet<>();

        // Query to get all entities with their assignedEntity JSON data, excluding soft-deleted entities
        String jsonSql = SELECT_ID + ASSIGNED_ENTITY + " FROM entity WHERE softdeleted = false AND " + ASSIGNED_ENTITY + " IS NOT NULL";

        try {
            List<Map<String, Object>> results = jdbcTemplate.queryForList(jsonSql);
            processEntitiesWithParents(results, entitiesWithParents);
            log.debug("Found {} entities with parents from JSON data (excluding soft-deleted): {}", entitiesWithParents.size(), entitiesWithParents);
        } catch (Exception e) {
            log.warn("Failed to get entities with parents from JSON: {}", e.getMessage());
        }

        return entitiesWithParents;
    }

    /**
     * Processes entities to find those with parents.
     */
    private void processEntitiesWithParents(List<Map<String, Object>> results, Set<Long> entitiesWithParents) {
        for (Map<String, Object> row : results) {
            Long entityId = extractEntityId(row);
            String assignedEntity = extractAssignedEntity(row);

            if (hasValidAssignedEntity(assignedEntity)) {
                Set<Long> relatedIds = parseAssignedEntityJson(assignedEntity);
                if (hasRollupParent(relatedIds)) {
                    entitiesWithParents.add(entityId);
                }
            }
        }
    }

    /**
     * Extracts entity ID from a database row.
     */
    private Long extractEntityId(Map<String, Object> row) {
        Object idObj = row.get("id");
        return (idObj instanceof Integer integer) ? integer.longValue() : (Long) idObj;
    }

    /**
     * Extracts assigned entity from a database row.
     */
    private String extractAssignedEntity(Map<String, Object> row) {
        Object assignedEntityObj = row.get(ASSIGNED_ENTITY);
        if (assignedEntityObj instanceof String string) {
            return string;
        } else if (assignedEntityObj != null) {
            return assignedEntityObj.toString();
        }
        return null;
    }

    /**
     * Checks if assigned entity is valid for processing.
     */
    private boolean hasValidAssignedEntity(String assignedEntity) {
        return assignedEntity != null && !assignedEntity.trim().isEmpty();
    }

    /**
     * Checks if any of the related IDs are Rollup entities.
     */
    private boolean hasRollupParent(Set<Long> relatedIds) {
        for (Long relatedId : relatedIds) {
            if (isEntityRollupType(relatedId)) {
                return true;
            }
        }
        return false;
    }

    /**
     * Gets the children map for debugging purposes.
     * This shows which entities have children and what those children are.
     * Excludes soft-deleted entities.
     */
    public Map<Long, List<Long>> getChildrenMap() {
        Map<Long, List<Long>> childrenMap = new HashMap<>();

        // Query to get all entities with their assignedEntity JSON data, excluding soft-deleted entities
        String jsonSql = SELECT_ID + ASSIGNED_ENTITY + " FROM entity WHERE softdeleted = false AND " + ASSIGNED_ENTITY + " IS NOT NULL";

        try {
            List<Map<String, Object>> results = jdbcTemplate.queryForList(jsonSql);
            processChildrenMap(results, childrenMap);
            log.debug("Built children map (excluding soft-deleted entities): {} parent entities with children", childrenMap.size());
        } catch (Exception e) {
            log.warn("Failed to build children map from JSON: {}", e.getMessage());
        }

        return childrenMap;
    }

    /**
     * Processes entities to build children map.
     */
    private void processChildrenMap(List<Map<String, Object>> results, Map<Long, List<Long>> childrenMap) {
        for (Map<String, Object> row : results) {
            Long entityId = extractEntityId(row);
            String assignedEntity = extractAssignedEntity(row);

            if (hasValidAssignedEntity(assignedEntity)) {
                Set<Long> relatedIds = parseAssignedEntityJson(assignedEntity);
                addToChildrenMap(relatedIds, entityId, childrenMap);
            }
        }
    }

    /**
     * Adds entity to children map for Rollup parents.
     */
    private void addToChildrenMap(Set<Long> relatedIds, Long entityId, Map<Long, List<Long>> childrenMap) {
        for (Long relatedId : relatedIds) {
            if (isEntityRollupType(relatedId)) {
                childrenMap.computeIfAbsent(relatedId, k -> new ArrayList<>()).add(entityId);
            }
        }
    }

    /**
     * Fallback method when the optimized query fails.
     * Excludes soft-deleted entities.
     */
    private List<EntityHierarchyDto> fallbackToStandardMethod() {
        log.info("Using fallback method for hierarchy building (excluding soft-deleted entities)");

        // Simple approach: get all entities and build relationships, excluding soft-deleted entities
        String allEntitiesSql = SELECT_ID + LEGAL_BUSINESS_NAME + ", " + ENTITY_TYPE + ", " + DISPLAY_NAME + " FROM entity WHERE softdeleted = false";
        List<EntityHierarchyDto> allEntities = jdbcTemplate.query(allEntitiesSql, new EntityRowMapper());
        log.debug("Fallback: Retrieved {} entities (excluding soft-deleted)", allEntities.size());
        
        // Get all relationships
        String allRelationshipsSql = "SELECT parent_entity_id, child_entity_id FROM entity_relationship";
        List<RelationshipRow> relationships = jdbcTemplate.query(allRelationshipsSql, new RelationshipRowMapper());
        log.debug("Fallback: Retrieved {} relationships", relationships.size());
        
        // Build the hierarchy
        Map<Long, EntityHierarchyDto> entityMap = allEntities.stream()
                .collect(Collectors.toMap(EntityHierarchyDto::getId, entity -> entity));
        
        int relationshipCount = 0;
        for (RelationshipRow rel : relationships) {
            EntityHierarchyDto parent = entityMap.get(rel.getParentEntityId());
            EntityHierarchyDto child = entityMap.get(rel.getChildEntityId());
            
            if (parent != null && child != null) {
                parent.getParent().add(child);
                child.getParents().add(parent);
                relationshipCount++;
            }
        }
        log.debug("Fallback: Built {} relationships", relationshipCount);
        
        // Return all entities with relationships built
        return new ArrayList<>(entityMap.values());
    }

    /**
     * Row mapper for JSON-based entity queries.
     */
            private static class EntityJsonRowMapper implements RowMapper<EntityJsonRow> {
            @Override
            public EntityJsonRow mapRow(ResultSet rs, int rowNum) throws SQLException {
                // Handle PostgreSQL JSON type
                Object assignedEntityObj = rs.getObject(ASSIGNED_ENTITY);
                String assignedEntity = null;
                if (assignedEntityObj instanceof String string) {
                    assignedEntity = string;
                } else if (assignedEntityObj != null) {
                    // Handle PGobject or other types
                    assignedEntity = assignedEntityObj.toString();
                }
                
                return EntityJsonRow.builder()
                        .id(rs.getLong("id"))
                        .legalBusinessName(rs.getString(LEGAL_BUSINESS_NAME))
                        .entityType(rs.getString(ENTITY_TYPE))
                        .displayName(rs.getString(DISPLAY_NAME))
                        .assignedEntity(assignedEntity)
                        .build();
            }
        }



    /**
     * Row mapper for entity queries.
     */
    private static class EntityRowMapper implements RowMapper<EntityHierarchyDto> {
        @Override
        public EntityHierarchyDto mapRow(ResultSet rs, int rowNum) throws SQLException {
            return EntityHierarchyDto.builder()
                    .id(rs.getLong("id"))
                    .legalBusinessName(rs.getString(LEGAL_BUSINESS_NAME))
                    .entityType(rs.getString(ENTITY_TYPE))
                    .displayName(rs.getString(DISPLAY_NAME))
                    .parent(new ArrayList<>())
                    .parents(new ArrayList<>())
                    .build();
        }
    }

    /**
     * Row mapper for relationship queries.
     */
    private static class RelationshipRowMapper implements RowMapper<RelationshipRow> {
        @Override
        public RelationshipRow mapRow(ResultSet rs, int rowNum) throws SQLException {
            return RelationshipRow.builder()
                    .parentEntityId(rs.getLong("parent_entity_id"))
                    .childEntityId(rs.getLong("child_entity_id"))
                    .build();
        }
    }

    /**
     * Data class for JSON-based entity rows.
     */
    private static class EntityJsonRow {
        private Long id;
        private String legalBusinessName;
        private String entityType;
        private String displayName;
        private String assignedEntity;

        // Getters and setters
        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getLegalBusinessName() { return legalBusinessName; }
        public void setLegalBusinessName(String legalBusinessName) { this.legalBusinessName = legalBusinessName; }
        public String getEntityType() { return entityType; }
        public void setEntityType(String entityType) { this.entityType = entityType; }
        public String getDisplayName() { return displayName; }
        public void setDisplayName(String displayName) { this.displayName = displayName; }
        public String getAssignedEntity() { return assignedEntity; }
        public void setAssignedEntity(String assignedEntity) { this.assignedEntity = assignedEntity; }

        public static EntityJsonRowBuilder builder() {
            return new EntityJsonRowBuilder();
        }

        public static class EntityJsonRowBuilder {
            private EntityJsonRow row = new EntityJsonRow();

            public EntityJsonRowBuilder id(Long id) { row.setId(id); return this; }
            public EntityJsonRowBuilder legalBusinessName(String name) { row.setLegalBusinessName(name); return this; }
            public EntityJsonRowBuilder entityType(String type) { row.setEntityType(type); return this; }
            public EntityJsonRowBuilder displayName(String name) { row.setDisplayName(name); return this; }
            public EntityJsonRowBuilder assignedEntity(String assignedEntity) { row.setAssignedEntity(assignedEntity); return this; }
            public EntityJsonRow build() { return row; }
        }
    }



    /**
     * Data class for relationship rows.
     */
    private static class RelationshipRow {
        private Long parentEntityId;
        private Long childEntityId;

        public Long getParentEntityId() { return parentEntityId; }
        public void setParentEntityId(Long parentEntityId) { this.parentEntityId = parentEntityId; }
        public Long getChildEntityId() { return childEntityId; }
        public void setChildEntityId(Long childEntityId) { this.childEntityId = childEntityId; }

        public static RelationshipRowBuilder builder() {
            return new RelationshipRowBuilder();
        }

        public static class RelationshipRowBuilder {
            private RelationshipRow row = new RelationshipRow();

            public RelationshipRowBuilder parentEntityId(Long id) { row.setParentEntityId(id); return this; }
            public RelationshipRowBuilder childEntityId(Long id) { row.setChildEntityId(id); return this; }
            public RelationshipRow build() { return row; }
        }
    }
}
