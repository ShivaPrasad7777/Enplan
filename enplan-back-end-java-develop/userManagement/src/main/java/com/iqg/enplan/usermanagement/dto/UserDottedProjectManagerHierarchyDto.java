package com.iqg.enplan.usermanagement.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.ArrayList;
import java.util.List;

/**
 * Simplified DTO for dotted/project manager hierarchy response.
 * Follows the same pattern as EntityHierarchyDto with parent array structure.
 * Excludes: directReports, reportingManager, dottedProjectReports, isEnabled, emailId, status, phoneNumber
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserDottedProjectManagerHierarchyDto {
    
    private Long id;
    private String firstName;
    private String lastName;
    private String fullName;
    private String role;
    private String department;
    
    // Parent hierarchy (dotted/project manager chain) - similar to EntityHierarchyDto.parent
    @JsonProperty("dottedProjectManager")
    private List<UserDottedProjectManagerHierarchyDto> dottedProjectManager;
    
    /**
     * Creates a simplified version without relationships to avoid infinite recursion.
     */
    public UserDottedProjectManagerHierarchyDto toSimpleDto() {
        return UserDottedProjectManagerHierarchyDto.builder()
                .id(this.id)
                .firstName(this.firstName)
                .lastName(this.lastName)
                .fullName(this.fullName)
                .role(this.role)
                .department(this.department)
                .dottedProjectManager(new ArrayList<>())
                .build();
    }
}

