package com.iqg.enplan.commons.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.ArrayList;
import java.util.List;

/**
 * Generic DTO representing hierarchical structure for any entity.
 * This class is used for API responses to show entity relationships.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class GenericHierarchyDto {
    
    private Long id;
    private String displayName;  // Can be firstname + lastname, or any display field
    private String identifier;    // Can be email, legalBusinessName, etc.
    private String type;          // Optional: role, entityType, etc.
    @SuppressWarnings("unused")  // Used via Lombok-generated getters in GenericHierarchyService and AbstractHierarchyConverter
    private List<GenericHierarchyDto> parents;  // Parent entities
    @SuppressWarnings("unused")  // Used via Lombok-generated getters in GenericHierarchyService
    private List<GenericHierarchyDto> children;  // Child entities
    
    /**
     * Creates a simplified version of the DTO without parent and children
     * to avoid infinite recursion in JSON serialization.
     */
    public GenericHierarchyDto toSimpleDto() {
        return GenericHierarchyDto.builder()
                .id(this.id)
                .displayName(this.displayName)
                .identifier(this.identifier)
                .type(this.type)
                .parents(new ArrayList<>())
                .children(new ArrayList<>())
                .build();
    }
}

