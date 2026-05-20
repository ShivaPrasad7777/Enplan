package com.iqg.enplan.entitysetup.service;

import com.iqg.enplan.entitysetup.dto.EntityHierarchyDto;

/**
 * Service interface for managing entity hierarchies.
 */
public interface EntityHierarchyService {
    
    /**
     * Get the complete hierarchical structure for a specific entity.
     * 
     * @param entityId the ID of the entity to get hierarchy for
     * @return EntityHierarchyDto containing the complete hierarchy
     */
    EntityHierarchyDto getEntityHierarchy(Long entityId);
    
    /**
     * Get the complete hierarchical structure for a specific entity by legal business name.
     * 
     * @param legalBusinessName the legal business name of the entity
     * @return EntityHierarchyDto containing the complete hierarchy
     */
    EntityHierarchyDto getEntityHierarchyByLegalName(String legalBusinessName);
    
    /**
     * Get all root entities (entities with no parents) and their hierarchies.
     * 
     * @return List of EntityHierarchyDto for all root entities
     */
    java.util.List<EntityHierarchyDto> getAllRootHierarchies();
    
    /**
     * Get the total count of entities.
     * 
     * @return total entity count
     */
    long getEntityCount();
}
