package com.iqg.enplan.usermanagement.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.ArrayList;
import java.util.List;

/**
 * Combined DTO for both reporting and dotted/project manager hierarchy response.
 * Follows the same pattern as EntityHierarchyDto with parent array structure.
 * Includes both reportingManager (solid line) and dottedProjectManager (dotted line) hierarchies.
 * Excludes: directReports, dottedProjectReports, isEnabled, emailId, status, phoneNumber
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserCombinedHierarchyDto {
    
    private Long id;
    private String firstName;
    private String lastName;
    private String fullName;
    private String role;
    private String department;
    
    // Reporting Manager hierarchy (solid line) - direct reporting relationship
    @JsonProperty("reportingManager")
    private List<UserCombinedHierarchyDto> reportingManager;
    
    // Dotted/Project Manager hierarchy (dotted line) - dotted line reporting relationship
    @JsonProperty("dottedProjectManager")
    private List<UserCombinedHierarchyDto> dottedProjectManager;
    
    /**
     * Creates a simplified version without relationships to avoid infinite recursion.
     */
    public UserCombinedHierarchyDto toSimpleDto() {
        return UserCombinedHierarchyDto.builder()
                .id(this.id)
                .firstName(this.firstName)
                .lastName(this.lastName)
                .fullName(this.fullName)
                .role(this.role)
                .department(this.department)
                .reportingManager(new ArrayList<>())
                .dottedProjectManager(new ArrayList<>())
                .build();
    }
}

