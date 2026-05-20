package com.iqg.enplan.usermanagement.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.ArrayList;
import java.util.List;

/**
 * Simplified DTO for reporting hierarchy response.
 * Follows the same pattern as EntityHierarchyDto with parent array structure.
 * Excludes: directReports, dottedProjectManager, dottedProjectReports, isEnabled, emailId, status, phoneNumber
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserReportingHierarchyDto {
    
    private Long id;
    private String firstName;
    private String lastName;
    private String fullName;
    private String role;
    private String department;
    
    // Parent hierarchy (reporting manager chain) - similar to EntityHierarchyDto.parent
    @JsonProperty("reportingManager")
    private List<UserReportingHierarchyDto> reportingManager;
    
    /**
     * Creates a simplified version without relationships to avoid infinite recursion.
     */
    public UserReportingHierarchyDto toSimpleDto() {
        return UserReportingHierarchyDto.builder()
                .id(this.id)
                .firstName(this.firstName)
                .lastName(this.lastName)
                .fullName(this.fullName)
                .role(this.role)
                .department(this.department)
                .reportingManager(new ArrayList<>())
                .build();
    }
}

