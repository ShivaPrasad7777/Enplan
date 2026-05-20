package com.iqg.enplan.entitysetup.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;
import com.fasterxml.jackson.annotation.JsonIgnore;

import java.util.List;

/**
 * DTO representing the hierarchical structure of an entity.
 * This class is used for API responses to show entity relationships.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class EntityHierarchyDto {
    
    private Long id;
    private String legalBusinessName;
    private String entityType;
    private String displayName;
    @SuppressWarnings("unused")  // Used via Lombok-generated getters/setters in EntityHierarchyJdbcServiceImpl
    private List<EntityHierarchyDto> parent;  // Changed from children to parent
    
    @JsonIgnore
    @SuppressWarnings("unused")  // Used via Lombok-generated getters/setters in EntityHierarchyJdbcServiceImpl
    private List<EntityHierarchyDto> parents;
    
    /**
     * Creates a simplified version of the DTO without parent and parents
     * to avoid infinite recursion in JSON serialization.
     */
    public EntityHierarchyDto toSimpleDto() {
        return EntityHierarchyDto.builder()
                .id(this.id)
                .legalBusinessName(this.legalBusinessName)
                .entityType(this.entityType)
                .displayName(this.displayName)
                .parent(List.of())  // Changed from children to parent
                .parents(List.of())
                .build();
    }
}
