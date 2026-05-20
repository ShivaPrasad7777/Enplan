package com.iqg.enplan.commons.converter;

import com.iqg.enplan.commons.dto.GenericHierarchyDto;

import java.util.Set;

/**
 * Generic interface for converting GenericHierarchyDto to domain-specific DTOs.
 * Follows Dependency Inversion Principle - depends on abstraction.
 * 
 * @param <T> the target DTO type
 */
public interface HierarchyConverter<T> {
    
    /**
     * Converts a GenericHierarchyDto to a domain-specific DTO.
     * 
     * @param genericDto the generic hierarchy DTO
     * @param visited set of visited IDs for cycle detection
     * @return the converted domain-specific DTO
     */
    T convert(GenericHierarchyDto genericDto, Set<Long> visited);
    
    /**
     * Creates a simple DTO without hierarchy relationships (for cycle breaking).
     * 
     * @param entityId the entity ID
     * @return a simple DTO without relationships
     */
    T createSimpleDto(Long entityId);
}

