package com.iqg.enplan.commons.converter;

import com.iqg.enplan.commons.dto.GenericHierarchyDto;
import com.iqg.enplan.commons.util.ValueExtractor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.jdbc.core.JdbcTemplate;

import java.util.Map;
import java.util.Set;

/**
 * Abstract base class for hierarchy converters.
 * Provides common functionality for fetching entity data and cycle detection.
 * Follows Template Method pattern and Single Responsibility Principle.
 * 
 * @param <T> the target DTO type
 */
@Slf4j
public abstract class AbstractHierarchyConverter<T> implements HierarchyConverter<T> {
    
    protected final JdbcTemplate jdbcTemplate;
    protected final String entityDataSql;
    
    /**
     * Constructor for AbstractHierarchyConverter.
     * 
     * @param jdbcTemplate the JDBC template for database access
     * @param entityDataSql the SQL query to fetch entity data (must return id, and other required fields)
     */
    protected AbstractHierarchyConverter(JdbcTemplate jdbcTemplate, String entityDataSql) {
        this.jdbcTemplate = jdbcTemplate;
        this.entityDataSql = entityDataSql;
    }
    
    /**
     * Fetches entity data from database.
     * 
     * @param entityId the entity ID
     * @return map containing entity data
     */
    protected Map<String, Object> fetchEntityData(Long entityId) {
        return jdbcTemplate.queryForMap(entityDataSql, entityId);
    }
    
    /**
     * Checks if entity ID has been visited (cycle detection).
     * 
     * @param entityId the entity ID
     * @param visited set of visited IDs
     * @return true if already visited (cycle detected)
     */
    protected boolean isCycleDetected(Long entityId, Set<Long> visited) {
        return visited.contains(entityId);
    }
    
    /**
     * Marks entity as visited.
     * 
     * @param entityId the entity ID
     * @param visited set of visited IDs
     */
    protected void markVisited(Long entityId, Set<Long> visited) {
        visited.add(entityId);
    }
    
    /**
     * Removes entity from visited set (allows same entity in different branches).
     * 
     * @param entityId the entity ID
     * @param visited set of visited IDs
     */
    protected void unmarkVisited(Long entityId, Set<Long> visited) {
        visited.remove(entityId);
    }
    
    /**
     * Extracts string value from map, handling nulls.
     * Delegates to ValueExtractor utility class.
     * 
     * @param value the value to extract
     * @return string representation or empty string
     */
    protected String getStringValue(Object value) {
        return ValueExtractor.getStringValue(value);
    }
    
    /**
     * Extracts long value from map, handling various types.
     * Delegates to ValueExtractor utility class.
     * 
     * @param value the value to extract
     * @return Long value or null
     */
    protected Long getLongValue(Object value) {
        return ValueExtractor.getLongValue(value);
    }
    
    /**
     * Extracts boolean value from map, handling various types.
     * Delegates to ValueExtractor utility class.
     * 
     * @param value the value to extract
     * @return Boolean value or false
     */
    protected Boolean getBooleanValue(Object value) {
        return ValueExtractor.getBooleanValue(value);
    }
    
    /**
     * Template method for converting with cycle detection.
     * Subclasses implement buildDto and addParent methods.
     */
    @Override
    public T convert(GenericHierarchyDto genericDto, Set<Long> visited) {
        if (genericDto == null || genericDto.getId() == null) {
            return null;
        }
        
        // Check for cycles
        if (isCycleDetected(genericDto.getId(), visited)) {
            log.debug("Cycle detected for entity ID: {}, returning simple DTO", genericDto.getId());
            return createSimpleDto(genericDto.getId());
        }
        
        // Mark as visited
        markVisited(genericDto.getId(), visited);
        
        try {
            Map<String, Object> entityRow = fetchEntityData(genericDto.getId());
            T dto = buildDto(entityRow);
            
            // Convert parents recursively
            for (GenericHierarchyDto parent : genericDto.getParents()) {
                if (parent != null && parent.getId() != null) {
                    T parentDto = convert(parent, visited);
                    if (parentDto != null) {
                        addParent(dto, parentDto);
                    }
                }
            }
            
            return dto;
        } catch (Exception e) {
            log.warn("Error converting hierarchy DTO for entity ID: {}", genericDto.getId(), e);
            return null;
        } finally {
            unmarkVisited(genericDto.getId(), visited);
        }
    }
    
    /**
     * Builds the DTO from entity data.
     * Must be implemented by subclasses.
     * 
     * @param entityRow the entity data from database
     * @return the built DTO
     */
    protected abstract T buildDto(Map<String, Object> entityRow);
    
    /**
     * Adds a parent DTO to the current DTO.
     * Must be implemented by subclasses.
     * 
     * @param dto the current DTO
     * @param parent the parent DTO to add
     */
    protected abstract void addParent(T dto, T parent);
}

