package com.iqg.enplan.usermanagement.converter;

import com.iqg.enplan.commons.dto.GenericHierarchyDto;
import com.iqg.enplan.usermanagement.dto.UserCombinedHierarchyDto;
import com.iqg.enplan.usermanagement.service.UserHierarchyConverter;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.Set;

/**
 * Converter for UserCombinedHierarchyDto.
 * Handles conversion for combined hierarchies (both reporting and dotted/project manager).
 * Follows Single Responsibility Principle - only handles combined hierarchy conversion.
 */
@Component
@RequiredArgsConstructor
public class UserCombinedHierarchyConverter {
    
    private final UserHierarchyConverter userHierarchyConverter;
    
    /**
     * Converts to UserCombinedHierarchyDto for a specific hierarchy type.
     * Delegates to UserHierarchyConverter to avoid duplication.
     */
    public UserCombinedHierarchyDto convert(GenericHierarchyDto genericDto, String hierarchyType, Set<Long> visited) {
        return userHierarchyConverter.convertToCombinedHierarchy(genericDto, hierarchyType, visited);
    }
    
    /**
     * Creates a simple DTO without hierarchy relationships (for cycle breaking).
     * Delegates to UserHierarchyConverter to avoid duplication.
     */
    public UserCombinedHierarchyDto createSimpleDto(Long userId) {
        return userHierarchyConverter.createSimpleDto(userId, (id, firstName, lastName, fullName, role, department) ->
            UserCombinedHierarchyDto.builder()
                .id(id)
                .firstName(firstName)
                .lastName(lastName)
                .fullName(fullName)
                .role(role)
                .department(department)
                .reportingManager(new ArrayList<>())
                .dottedProjectManager(new ArrayList<>())
                .build()
        );
    }
}

