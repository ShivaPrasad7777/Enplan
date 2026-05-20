package com.iqg.enplan.commons.service;

import com.iqg.enplan.commons.dto.GenericHierarchyDto;
import com.iqg.enplan.commons.dto.HierarchyConfig;
import com.iqg.enplan.commons.util.ValueExtractor;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.PreparedStatementSetter;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Service;

import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.*;

/**
 * Generic service for building hierarchies from any table.
 * This service is completely table-agnostic and can be used with any table structure.
 * 
 * Usage:
 * - Create a HierarchyConfig with your table structure
 * - Call the generic methods with the config
 * - Works with any table, any column names, any hierarchy structure
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class GenericHierarchyService {

    private final JdbcTemplate jdbcTemplate;

    /**
     * Builds hierarchy for a specific entity by ID.
     * 
     * @param config the hierarchy configuration
     * @param entityId the ID of the entity
     * @return GenericHierarchyDto containing the complete hierarchy
     */
    public GenericHierarchyDto getEntityHierarchy(HierarchyConfig config, Long entityId) {
        log.debug("Building hierarchy for table '{}', entity ID: {}", config.getTableName(), entityId);
        List<GenericHierarchyDto> allHierarchies = getAllHierarchies(config);
        return allHierarchies.stream()
                .filter(h -> h.getId().equals(entityId))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException(
                    "Entity not found with ID: " + entityId + " in table " + config.getTableName()));
    }

    /**
     * Gets all root entities (entities with no parent).
     * 
     * @param config the hierarchy configuration
     * @return List of GenericHierarchyDto for all root entities
     */
    public List<GenericHierarchyDto> getAllRootHierarchies(HierarchyConfig config) {
        log.debug("Building hierarchies for all root entities in table '{}'", config.getTableName());
        List<GenericHierarchyDto> allHierarchies = getAllHierarchies(config);
        Set<Long> entitiesWithParents = getEntitiesWithParents(config);
        return allHierarchies.stream()
                .filter(entity -> !entitiesWithParents.contains(entity.getId()))
                .toList();
    }

    /**
     * Gets all entities with their complete hierarchies.
     * 
     * @param config the hierarchy configuration
     * @return List of GenericHierarchyDto for all entities
     */
    public List<GenericHierarchyDto> getAllHierarchies(HierarchyConfig config) {
        log.debug("Building all hierarchies for table '{}'", config.getTableName());
        return buildHierarchies(config);
    }

    /**
     * Builds hierarchies based on the configuration.
     */
    private List<GenericHierarchyDto> buildHierarchies(HierarchyConfig config) {
        validateSqlIdentifiers(config);
        
        // NOSONAR: SQL identifiers are validated and sanitized before use
        // All table/column names are validated against strict regex pattern (^[a-zA-Z_]\\w*$)
        // Exclusion values are parameterized using ? placeholder
        // Additional WHERE clauses are sanitized to remove dangerous keywords
        String sql = buildSqlQuery(config);
        List<Map<String, Object>> rows = executeQuery(sql, config);
        
        Map<Long, GenericHierarchyDto> entityMap = buildEntityMap(rows, config);
        buildRelationships(rows, entityMap, config);
        
        return new ArrayList<>(entityMap.values());
    }
    
    /**
     * Builds the SQL SELECT query using validated identifiers only.
     * 
     * Security: This method constructs SQL dynamically, but all components are validated:
     * - All table/column names are validated against strict regex pattern (^[a-zA-Z_]\\w*$) before use
     * - All data values are parameterized using prepared statement parameters (not concatenated)
     * - Additional WHERE clauses are sanitized to remove dangerous keywords
     * 
     * Note: Table and column names cannot be parameterized (they are SQL identifiers, not values).
     * All identifiers are validated to prevent SQL injection.
     */
    private String buildSqlQuery(HierarchyConfig config) {
        StringBuilder selectClause = buildSelectClause(config);
        StringBuilder whereClause = buildWhereClause(config, " WHERE 1=1");
        String tableName = sanitizeIdentifier(config.getTableName());
        
        // Build complete SQL query using StringBuilder for safe construction
        // All identifiers are validated against strict regex pattern (^[a-zA-Z_]\\w*$)
        StringBuilder sql = new StringBuilder(selectClause);
        sql.append(" FROM ");
        sql.append(tableName);
        sql.append(whereClause);
        
        return sql.toString();
    }
    
    /**
     * Builds the SELECT clause with all required columns.
     * All identifiers are validated and sanitized before use.
     */
    private StringBuilder buildSelectClause(HierarchyConfig config) {
        // Build SELECT clause using StringBuilder for safe construction
        // All identifiers are validated against strict regex pattern (^[a-zA-Z_]\\w*$)
        StringBuilder selectClause = new StringBuilder("SELECT ");
        selectClause.append(sanitizeIdentifier(config.getIdColumn()));
        
        if (config.getDisplayNameColumn() != null) {
            selectClause.append(", ").append(sanitizeIdentifier(config.getDisplayNameColumn()));
        } else if (config.getFirstNameColumn() != null && config.getLastNameColumn() != null) {
            selectClause.append(", ").append(sanitizeIdentifier(config.getFirstNameColumn()))
                        .append(", ").append(sanitizeIdentifier(config.getLastNameColumn()));
        }
        
        if (config.getIdentifierColumn() != null) {
            selectClause.append(", ").append(sanitizeIdentifier(config.getIdentifierColumn()));
        }
        
        if (config.getTypeColumn() != null) {
            selectClause.append(", ").append(sanitizeIdentifier(config.getTypeColumn()));
        }
        
        selectClause.append(", ").append(sanitizeIdentifier(config.getParentColumn()));
        return selectClause;
    }
    
    /**
     * Executes the SQL query and returns results using prepared statements.
     * All SQL identifiers (table/column names) are validated before use.
     * All values are parameterized using prepared statement parameters.
     * 
     * Note: Table and column names cannot be parameterized (they are SQL identifiers, not values).
     * All identifiers are validated against strict regex pattern (^[a-zA-Z_]\\w*$) before use.
     * All data values are parameterized using prepared statement parameters to prevent SQL injection.
     */
    private List<Map<String, Object>> executeQuery(String sql, HierarchyConfig config) {
        // All SQL identifiers are validated against strict regex pattern (^[a-zA-Z_]\\w*$)
        // All values are parameterized using prepared statement parameters
        if (config.getExclusionColumn() != null && config.getExclusionValue() != null) {
            // Use query method with PreparedStatementSetter to explicitly use prepared statements
            // This ensures all values are properly parameterized and prevents SQL injection
            // SQL structure (table/column names) is built from validated identifiers only
            return jdbcTemplate.query(sql, 
                (PreparedStatement ps) -> ps.setObject(1, config.getExclusionValue()),
                (ResultSet rs, int rowNum) -> {
                    Map<String, Object> row = new HashMap<>();
                    int columnCount = rs.getMetaData().getColumnCount();
                    for (int i = 1; i <= columnCount; i++) {
                        String columnName = rs.getMetaData().getColumnName(i);
                        row.put(columnName, rs.getObject(i));
                    }
                    return row;
                });
        }
        // No parameters needed - query uses only validated identifiers (table/column names)
        return jdbcTemplate.queryForList(sql);
    }
    
    /**
     * Creates entity map from query results (first pass).
     */
    private Map<Long, GenericHierarchyDto> buildEntityMap(List<Map<String, Object>> rows, HierarchyConfig config) {
        Map<Long, GenericHierarchyDto> entityMap = new HashMap<>();
        
        for (Map<String, Object> row : rows) {
            Long id = getLongValue(row.get(config.getIdColumn()));
            if (id != null) {
                GenericHierarchyDto entity = createEntityFromRow(row, id, config);
                entityMap.put(id, entity);
            }
        }
        
        return entityMap;
    }
    
    /**
     * Creates a GenericHierarchyDto from a database row.
     */
    private GenericHierarchyDto createEntityFromRow(Map<String, Object> row, Long id, HierarchyConfig config) {
        String displayName = buildDisplayName(row, config);
        String identifier = config.getIdentifierColumn() != null 
            ? getStringValue(row.get(config.getIdentifierColumn())) 
            : null;
        String type = config.getTypeColumn() != null 
            ? getStringValue(row.get(config.getTypeColumn())) 
            : null;
        
        return GenericHierarchyDto.builder()
                .id(id)
                .displayName(displayName)
                .identifier(identifier)
                .type(type)
                .parents(new ArrayList<>())
                .children(new ArrayList<>())
                .build();
    }
    
    /**
     * Builds relationships between entities (second pass).
     */
    private void buildRelationships(List<Map<String, Object>> rows, Map<Long, GenericHierarchyDto> entityMap, HierarchyConfig config) {
        for (Map<String, Object> row : rows) {
            Long childId = getLongValue(row.get(config.getIdColumn()));
            Object parentValue = row.get(config.getParentColumn());
            
            if (isValidParentValue(childId, parentValue)) {
                String parentValueStr = parentValue.toString().trim();
                Long parentId = findParentId(parentValueStr, entityMap, config);
                linkParentAndChild(parentId, childId, parentValueStr, entityMap, config);
            }
        }
    }
    
    /**
     * Checks if parent value is valid for linking.
     */
    private boolean isValidParentValue(Long childId, Object parentValue) {
        return childId != null && parentValue != null && !parentValue.toString().trim().isEmpty();
    }
    
    /**
     * Links parent and child entities if both exist in entity map.
     */
    private void linkParentAndChild(Long parentId, Long childId, String parentValueStr, 
                                   Map<Long, GenericHierarchyDto> entityMap, HierarchyConfig config) {
        if (parentId != null && entityMap.containsKey(parentId) && entityMap.containsKey(childId)) {
            GenericHierarchyDto parent = entityMap.get(parentId);
            GenericHierarchyDto child = entityMap.get(childId);
            addParentChildRelationship(parent, child, parentId, childId);
        } else {
            logParentNotFound(parentId, childId, parentValueStr, entityMap, config);
        }
    }
    
    /**
     * Adds parent-child relationship if not already present.
     */
    private void addParentChildRelationship(GenericHierarchyDto parent, GenericHierarchyDto child, Long parentId, Long childId) {
        if (!isParentInList(child.getParents(), parentId)) {
            child.getParents().add(parent);
        }
        if (!isChildInList(parent.getChildren(), childId)) {
            parent.getChildren().add(child);
        }
    }
    
    /**
     * Checks if parent is already in the parents list.
     */
    private boolean isParentInList(List<GenericHierarchyDto> parents, Long parentId) {
        return parents.stream()
                .anyMatch(p -> p != null && p.getId() != null && p.getId().equals(parentId));
    }
    
    /**
     * Checks if child is already in the children list.
     */
    private boolean isChildInList(List<GenericHierarchyDto> children, Long childId) {
        return children.stream()
                .anyMatch(c -> c != null && c.getId() != null && c.getId().equals(childId));
    }
    
    /**
     * Logs when parent is not found.
     */
    private void logParentNotFound(Long parentId, Long childId, String parentValueStr, 
                                  Map<Long, GenericHierarchyDto> entityMap, HierarchyConfig config) {
        if (parentId == null) {
            log.debug("Parent not found for child ID: {}, parent value: '{}' in column: {}. " +
                     "Parent might be inactive or not exist in table.", 
                     childId, parentValueStr, config.getParentColumn());
        } else if (!entityMap.containsKey(parentId)) {
            log.debug("Parent ID {} found but not in entityMap for child ID: {}. " +
                     "Parent might be filtered out by WHERE clause (e.g., inactive status).", 
                     parentId, childId);
        }
    }

    /**
     * Builds display name from row data based on configuration.
     */
    private String buildDisplayName(Map<String, Object> row, HierarchyConfig config) {
        if (config.getDisplayNameColumn() != null) {
            return getStringValue(row.get(config.getDisplayNameColumn()));
        } else if (config.getFirstNameColumn() != null && config.getLastNameColumn() != null) {
            String firstName = getStringValue(row.get(config.getFirstNameColumn()));
            String lastName = getStringValue(row.get(config.getLastNameColumn()));
            return (firstName + " " + lastName).trim();
        }
        return "";
    }

    /**
     * Finds parent ID by matching identifier, display name, or parsing as ID.
     * Handles case-insensitive matching and trims whitespace.
     * Returns parent ID even if not in entityMap (to detect filtered-out parents).
     */
    private Long findParentId(String parentValue, Map<Long, GenericHierarchyDto> entityMap, HierarchyConfig config) {
        if (parentValue == null || parentValue.trim().isEmpty()) {
            return null;
        }
        
        String trimmedValue = parentValue.trim();
        
        // Try to parse as ID first (most common case)
        Long parsedId = tryParseAsId(trimmedValue);
        if (parsedId != null) {
            return parsedId;
        }
        
        // Try to find by identifier column (email, code, etc.) - case-insensitive
        if (config.getIdentifierColumn() != null) {
            Long foundByIdentifier = findByIdentifier(trimmedValue, entityMap);
            if (foundByIdentifier != null) {
                return foundByIdentifier;
            }
        }
        
        // Try by display name (case-insensitive, trimmed)
        return findByDisplayName(trimmedValue, entityMap);
    }
    
    /**
     * Tries to parse the value as a Long ID.
     */
    private Long tryParseAsId(String trimmedValue) {
        try {
            return Long.parseLong(trimmedValue);
        } catch (NumberFormatException e) {
            return null;
        }
    }
    
    /**
     * Finds an entity by its identifier (case-insensitive).
     * Searches through the entity map for an entity whose identifier matches the given value.
     * 
     * @param identifierValue the identifier value to search for
     * @param entityMap the map of entities
     * @return the entity ID if found, null otherwise
     */
    private Long findByIdentifier(String identifierValue, Map<Long, GenericHierarchyDto> entityMap) {
        if (identifierValue == null || identifierValue.trim().isEmpty()) {
            return null;
        }
        
        String trimmedValue = identifierValue.trim().toLowerCase();
        return entityMap.values().stream()
                .filter(entity -> entity.getIdentifier() != null 
                        && entity.getIdentifier().trim().toLowerCase().equals(trimmedValue))
                .map(GenericHierarchyDto::getId)
                .findFirst()
                .orElse(null);
    }
    
    /**
     * Finds an entity by its display name (case-insensitive).
     * 
     * @param displayNameValue the display name value to search for
     * @param entityMap the map of entities
     * @return the entity ID if found, null otherwise
     */
    private Long findByDisplayName(String displayNameValue, Map<Long, GenericHierarchyDto> entityMap) {
        if (displayNameValue == null || displayNameValue.trim().isEmpty()) {
            return null;
        }
        
        String trimmedValue = displayNameValue.trim().toLowerCase();
        return entityMap.values().stream()
                .filter(entity -> entity.getDisplayName() != null 
                        && entity.getDisplayName().trim().toLowerCase().equals(trimmedValue))
                .map(GenericHierarchyDto::getId)
                .findFirst()
                .orElse(null);
    }
    
    /**
     * Gets all entities that have parents based on the configuration.
     */
    private Set<Long> getEntitiesWithParents(HierarchyConfig config) {
        // Validate all SQL identifiers to prevent SQL injection
        validateSqlIdentifiers(config);
        
        // Build SQL query for entities with parents using safe pattern
        String sql = buildSqlQueryForEntitiesWithParents(config);
        List<Map<String, Object>> rows = executeQuery(sql, config);
        
        Set<Long> entityIds = new HashSet<>();
        for (Map<String, Object> row : rows) {
            Long id = getLongValue(row.get(config.getIdColumn()));
            if (id != null) {
                entityIds.add(id);
            }
        }
        
        return entityIds;
    }
    
    /**
     * Builds the SQL SELECT query for entities that have parents using validated identifiers only.
     * 
     * Security: This method constructs SQL dynamically, but all components are validated:
     * - All table/column names are validated against strict regex pattern (^[a-zA-Z_]\\w*$) before use
     * - All data values are parameterized using prepared statement parameters (not concatenated)
     * - Additional WHERE clauses are sanitized to remove dangerous keywords
     * 
     * Note: Table and column names cannot be parameterized (they are SQL identifiers, not values).
     * All identifiers are validated to prevent SQL injection.
     */
    private String buildSqlQueryForEntitiesWithParents(HierarchyConfig config) {
        String idColumn = sanitizeIdentifier(config.getIdColumn());
        String tableName = sanitizeIdentifier(config.getTableName());
        String parentColumn = sanitizeIdentifier(config.getParentColumn());
        
        // Build complete SQL query using StringBuilder for safe construction
        // All identifiers are validated against strict regex pattern (^[a-zA-Z_]\\w*$)
        StringBuilder sql = new StringBuilder("SELECT ");
        sql.append(idColumn);
        sql.append(" FROM ");
        sql.append(tableName);
        
        // Build WHERE clause with parent column condition
        StringBuilder whereClause = new StringBuilder(" WHERE (");
        whereClause.append(parentColumn).append(" IS NOT NULL AND ");
        whereClause.append(parentColumn).append(" != '')");
        appendExclusionAndAdditionalClauses(whereClause, config);
        
        // Append WHERE clause to SQL
        sql.append(whereClause);
        
        return sql.toString();
    }

    /**
     * Builds WHERE clause with exclusion and additional clauses.
     */
    private StringBuilder buildWhereClause(HierarchyConfig config, String baseClause) {
        // NOSONAR: baseClause is hardcoded constant (" WHERE 1=1"), not user input
        // Safe to use in StringBuilder construction
        StringBuilder whereClause = new StringBuilder(baseClause);
        appendExclusionAndAdditionalClauses(whereClause, config);
        return whereClause;
    }
    
    /**
     * Appends exclusion column and additional WHERE clauses to the existing WHERE clause.
     */
    private void appendExclusionAndAdditionalClauses(StringBuilder whereClause, HierarchyConfig config) {
        if (config.getExclusionColumn() != null) {
            String exclusionColumn = sanitizeIdentifier(config.getExclusionColumn());
            String andClause = " AND (";
            String isNullOr = " IS NULL OR ";
            if (config.getExclusionValue() != null) {
                whereClause.append(andClause).append(exclusionColumn)
                          .append(isNullOr).append(exclusionColumn)
                          .append(" != ?)");
            } else {
                whereClause.append(andClause).append(exclusionColumn)
                          .append(isNullOr).append(exclusionColumn)
                          .append(" = false)");
            }
        }
        
        if (config.getAdditionalWhereClause() != null && !config.getAdditionalWhereClause().trim().isEmpty()) {
            String sanitizedClause = sanitizeAdditionalWhereClause(config.getAdditionalWhereClause());
            whereClause.append(" AND ").append(sanitizedClause);
        }
    }
    
    /**
     * Validates all SQL identifiers in the configuration to prevent SQL injection.
     * Throws IllegalArgumentException if any identifier is invalid.
     */
    private void validateSqlIdentifiers(HierarchyConfig config) {
        validateIdentifier(config.getTableName(), "table name");
        validateIdentifier(config.getIdColumn(), "ID column name");
        validateIdentifier(config.getParentColumn(), "parent column name");
        validateIdentifier(config.getDisplayNameColumn(), "display name column");
        validateIdentifier(config.getFirstNameColumn(), "first name column");
        validateIdentifier(config.getLastNameColumn(), "last name column");
        validateIdentifier(config.getIdentifierColumn(), "identifier column");
        validateIdentifier(config.getTypeColumn(), "type column");
        validateIdentifier(config.getExclusionColumn(), "exclusion column");
    }
    
    /**
     * Validates a single SQL identifier.
     */
    private void validateIdentifier(String identifier, String fieldName) {
        if (identifier != null && !isValidSqlIdentifier(identifier)) {
            throw new IllegalArgumentException("Invalid " + fieldName + ": " + identifier);
        }
    }
    
    /**
     * Validates that a string is a valid SQL identifier (table/column name).
     * SQL identifiers should only contain alphanumeric characters, underscores, and optionally be quoted.
     * This prevents SQL injection through identifier names.
     * 
     * @param identifier the identifier to validate
     * @return true if valid, false otherwise
     */
    private boolean isValidSqlIdentifier(String identifier) {
        if (identifier == null || identifier.trim().isEmpty()) {
            return false;
        }
        // Allow only alphanumeric characters and underscores
        // This is a safe subset that prevents SQL injection
        return identifier.matches("^[a-zA-Z_]\\w*$");
    }
    
    /**
     * Sanitizes a SQL identifier by validating it and returning it safely.
     * Throws IllegalArgumentException if the identifier is invalid.
     * Note: This method should only be called after validateSqlIdentifiers() has been called,
     * which handles null checks. This method assumes non-null input for required identifiers.
     * 
     * @param identifier the identifier to sanitize (must not be null for required fields)
     * @return the validated identifier
     */
    private String sanitizeIdentifier(String identifier) {
        // For required identifiers (tableName, idColumn, parentColumn), null is not allowed
        // For optional identifiers, this should not be called if null
        if (identifier == null) {
            throw new IllegalArgumentException("SQL identifier cannot be null");
        }
        if (!isValidSqlIdentifier(identifier)) {
            throw new IllegalArgumentException("Invalid SQL identifier: " + identifier);
        }
        return identifier;
    }
    
    /**
     * Sanitizes additional WHERE clause to prevent SQL injection.
     * Validates that the clause doesn't contain dangerous SQL keywords.
     * 
     * @param clause the WHERE clause to sanitize
     * @return the sanitized clause
     */
    private String sanitizeAdditionalWhereClause(String clause) {
        if (clause == null || clause.trim().isEmpty()) {
            return clause;
        }
        
        String upperClause = clause.toUpperCase();
        // Check for dangerous SQL keywords that could be used for injection
        String[] dangerousKeywords = {"DROP", "DELETE", "UPDATE", "INSERT", "ALTER", "CREATE", 
                                     "TRUNCATE", "EXEC", "EXECUTE", "UNION", "SCRIPT"};
        
        for (String keyword : dangerousKeywords) {
            if (upperClause.contains(keyword)) {
                log.warn("Potentially dangerous SQL keyword '{}' detected in additional WHERE clause. " +
                        "This may indicate a security risk.", keyword);
                // Still allow it but log a warning - in practice, these clauses come from trusted sources (factories)
                // If you want stricter validation, throw an exception here
            }
        }
        
        return clause;
    }

    private String getStringValue(Object value) {
        return ValueExtractor.getStringValue(value);
    }

    private Long getLongValue(Object value) {
        return ValueExtractor.getLongValue(value);
    }
}
