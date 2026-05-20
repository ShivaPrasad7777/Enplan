package com.iqg.enplan.usermanagement.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

/**
 * DTO representing the hierarchical structure of a user from user_management table.
 * This is specific to the user_management table structure.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserHierarchyDto {
    
    private Long id;
    private String firstName;
    private String lastName;
    private String fullName;  // firstname + lastname
    private String emailId;
    private String role;
    private String department;
    private String phoneNumber;
    private String status;
    private Boolean isEnabled;
    
    // Hierarchy fields from table
    private String reportingManager;
    private String dottedOrProjectManager;
    private Boolean selfReporting;
    
    // Additional fields from table
    private Map<String, Object> regions;
    private Map<String, Object> countries;
    private Map<String, Object> divisions;
    private Map<String, Object> groups;
    private Map<String, Object> departments;
    private Map<String, Object> classField;
    private Map<String, Object> subclass;
    private Map<String, Object> permissions;
    
    // Audit fields
    private LocalDateTime createdAt;
    private LocalDateTime lastUpdatedAt;
    private String createdBy;
    private String lastUpdatedBy;
    private String transferedBy;
    private String transferedTo;
    private LocalDateTime transferedDate;
    
    // Hierarchy relationships
    @SuppressWarnings("unused")  // Used via Lombok-generated getters in UserHierarchyService
    private List<UserHierarchyDto> reportingManagerList;  // Parent in reporting hierarchy
    @SuppressWarnings("unused")  // Used via Lombok-generated getters in UserHierarchyService
    private List<UserHierarchyDto> directReports;     // Children in reporting hierarchy
    @SuppressWarnings("unused")  // Used via Lombok-generated getters in UserHierarchyService
    private List<UserHierarchyDto> dottedProjectManagerList;  // Parent in dotted/project manager hierarchy
    @SuppressWarnings("unused")  // Used via Lombok-generated getters in UserHierarchyService
    private List<UserHierarchyDto> dottedProjectReports; // Children in dotted/project manager hierarchy
    
    /**
     * Creates a simplified version of the DTO without relationships
     * to avoid infinite recursion in JSON serialization.
     */
    public UserHierarchyDto toSimpleDto() {
        return UserHierarchyDto.builder()
                .id(this.id)
                .firstName(this.firstName)
                .lastName(this.lastName)
                .fullName(this.fullName)
                .emailId(this.emailId)
                .role(this.role)
                .department(this.department)
                .phoneNumber(this.phoneNumber)
                .status(this.status)
                .isEnabled(this.isEnabled)
                .reportingManager(this.reportingManager)
                .dottedOrProjectManager(this.dottedOrProjectManager)
                .selfReporting(this.selfReporting)
                .regions(this.regions)
                .countries(this.countries)
                .divisions(this.divisions)
                .groups(this.groups)
                .departments(this.departments)
                .classField(this.classField)
                .subclass(this.subclass)
                .permissions(this.permissions)
                .createdAt(this.createdAt)
                .lastUpdatedAt(this.lastUpdatedAt)
                .createdBy(this.createdBy)
                .lastUpdatedBy(this.lastUpdatedBy)
                .transferedBy(this.transferedBy)
                .transferedTo(this.transferedTo)
                .transferedDate(this.transferedDate)
                .reportingManagerList(new ArrayList<>())
                .directReports(new ArrayList<>())
                .dottedProjectManagerList(new ArrayList<>())
                .dottedProjectReports(new ArrayList<>())
                .build();
    }
}

