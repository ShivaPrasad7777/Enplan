package com.iqg.enplan.usermanagement.service;

import com.iqg.enplan.commons.dto.GenericHierarchyDto;
import com.iqg.enplan.commons.util.ValueExtractor;
import com.iqg.enplan.usermanagement.dto.UserCombinedHierarchyDto;
import com.iqg.enplan.usermanagement.dto.UserDottedProjectManagerHierarchyDto;
import com.iqg.enplan.usermanagement.dto.UserReportingHierarchyDto;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.BiFunction;
import java.util.function.LongFunction;

/**
 * Reusable converter for transforming GenericHierarchyDto to user-specific simplified hierarchy DTOs.
 * Handles common conversion logic, cycle detection, and user data fetching..
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class UserHierarchyConverter {

    private final JdbcTemplate jdbcTemplate;

    // Common SQL query for simplified user data (excludes unnecessary fields)
    // Only includes Active users, excludes Inactive users
    private static final String SIMPLIFIED_USER_SQL = 
        "SELECT id, firstname, lastname, role, department " +
        "FROM user_management WHERE id = ? AND status = 'Active'";

    /**
     * Common interface for creating simplified DTOs from user data.
     */
    @FunctionalInterface
    public interface DtoBuilder<T> {
        T build(Long id, String firstName, String lastName, String fullName, String role, String department);
    }

    /**
     * Common interface for adding parent to DTO.
     */
    @FunctionalInterface
    public interface ParentAdder<T> {
        void add(T dto, T parent);
    }

    /**
     * Fetches user data from database and returns a map with common fields.
     */
    public Map<String, Object> fetchUserData(Long userId) {
        return jdbcTemplate.queryForMap(SIMPLIFIED_USER_SQL, userId);
    }

    /**
     * Extracts common user fields from database row.
     */
    public UserData extractUserData(Map<String, Object> userRow) {
        String firstName = getStringValue(userRow.get("firstname"));
        String lastName = getStringValue(userRow.get("lastname"));
        String fullName = (firstName + " " + lastName).trim();
        String role = getStringValue(userRow.get("role"));
        String department = getStringValue(userRow.get("department"));
        
        return new UserData(userRow.get("id"), firstName, lastName, fullName, role, department);
    }

    /**
     * Generic method to convert GenericHierarchyDto to any simplified hierarchy DTO.
     * Handles cycle detection and recursive parent conversion.
     * 
     * @param genericDto the generic DTO to convert
     * @param visited set of visited IDs for cycle detection
     * @param builder function to build the DTO from user data
     * @param parentAdder function to add parent to DTO
     * @param simpleDtoCreator function to create simple DTO for cycle breaking
     * @param parentConverter recursive converter for parents
     * @return converted DTO
     */
    public <T> T convertToSimplifiedHierarchy(
            GenericHierarchyDto genericDto,
            Set<Long> visited,
            DtoBuilder<T> builder,
            ParentAdder<T> parentAdder,
            LongFunction<T> simpleDtoCreator,
            BiFunction<GenericHierarchyDto, Set<Long>, T> parentConverter) {
        
        if (genericDto == null || genericDto.getId() == null) {
            return null;
        }

        // Check for cycles
        if (visited.contains(genericDto.getId())) {
            log.debug("Cycle detected for user ID: {}, returning simple DTO", genericDto.getId());
            return simpleDtoCreator.apply(genericDto.getId());
        }

        // Mark as visited
        visited.add(genericDto.getId());

        try {
            Map<String, Object> userRow = fetchUserData(genericDto.getId());
            UserData userData = extractUserData(userRow);
            
            Long userId = getLongValue(userRow.get("id"));
            T userDto = builder.build(userId, userData.firstName, userData.lastName, 
                                     userData.fullName, userData.role, userData.department);

            // Convert parents recursively
            for (GenericHierarchyDto parent : genericDto.getParents()) {
                if (parent != null && parent.getId() != null) {
                    T parentDto = parentConverter.apply(parent, visited);
                    if (parentDto != null) {
                        parentAdder.add(userDto, parentDto);
                    }
                }
            }

            return userDto;
        } catch (Exception e) {
            log.warn("Error converting hierarchy DTO for user ID: {}", genericDto.getId(), e);
            return null;
        } finally {
            visited.remove(genericDto.getId());
        }
    }

    /**
     * Creates a simple DTO without hierarchy relationships (for cycle breaking).
     */
    public <T> T createSimpleDto(
            Long userId,
            DtoBuilder<T> builder) {
        try {
            Map<String, Object> userRow = fetchUserData(userId);
            UserData userData = extractUserData(userRow);
            Long id = getLongValue(userRow.get("id"));
            return builder.build(id, userData.firstName, userData.lastName, 
                               userData.fullName, userData.role, userData.department);
        } catch (Exception e) {
            log.warn("Error creating simple DTO for user ID: {}", userId, e);
            return null;
        }
    }

    /**
     * Converts to UserReportingHierarchyDto using the generic converter.
     */
    public UserReportingHierarchyDto convertToReportingHierarchy(
            GenericHierarchyDto genericDto,
            Set<Long> visited) {
        
        return convertToSimplifiedHierarchy(
            genericDto,
            visited,
            (id, firstName, lastName, fullName, role, department) -> 
                UserReportingHierarchyDto.builder()
                    .id(id)
                    .firstName(firstName)
                    .lastName(lastName)
                    .fullName(fullName)
                    .role(role)
                    .department(department)
                    .reportingManager(new ArrayList<>())
                    .build(),
            (dto, parent) -> dto.getReportingManager().add(parent),
            this::createSimpleReportingHierarchyDto,
            this::convertToReportingHierarchy
        );
    }

    /**
     * Converts to UserDottedProjectManagerHierarchyDto using the generic converter.
     */
    public UserDottedProjectManagerHierarchyDto convertToDottedProjectManagerHierarchy(
            GenericHierarchyDto genericDto,
            Set<Long> visited) {
        
        return convertToSimplifiedHierarchy(
            genericDto,
            visited,
            (id, firstName, lastName, fullName, role, department) -> 
                UserDottedProjectManagerHierarchyDto.builder()
                    .id(id)
                    .firstName(firstName)
                    .lastName(lastName)
                    .fullName(fullName)
                    .role(role)
                    .department(department)
                    .dottedProjectManager(new ArrayList<>())
                    .build(),
            (dto, parent) -> dto.getDottedProjectManager().add(parent),
            this::createSimpleDottedProjectManagerHierarchyDto,
            this::convertToDottedProjectManagerHierarchy
        );
    }

    /**
     * Converts to UserCombinedHierarchyDto for a specific hierarchy type.
     */
    public UserCombinedHierarchyDto convertToCombinedHierarchy(
            GenericHierarchyDto genericDto,
            String hierarchyType,
            Set<Long> visited) {
        
        if (genericDto == null || genericDto.getId() == null) {
            return null;
        }

        if (visited.contains(genericDto.getId())) {
            log.debug("Cycle detected for user ID: {}, returning simple DTO", genericDto.getId());
            return createSimpleCombinedHierarchyDto(genericDto.getId());
        }

        visited.add(genericDto.getId());

        try {
            Map<String, Object> userRow = fetchUserData(genericDto.getId());
            UserData userData = extractUserData(userRow);
            Long userId = getLongValue(userRow.get("id"));
            
            UserCombinedHierarchyDto userDto = buildCombinedHierarchyDto(userId, userData);
            addParentsToCombinedHierarchy(genericDto, hierarchyType, visited, userDto);

            return userDto;
        } catch (Exception e) {
            log.warn("Error converting to combined hierarchy DTO for user ID: {}", genericDto.getId(), e);
            return null;
        } finally {
            visited.remove(genericDto.getId());
        }
    }
    
    /**
     * Builds UserCombinedHierarchyDto from user data.
     */
    private UserCombinedHierarchyDto buildCombinedHierarchyDto(Long userId, UserData userData) {
        return UserCombinedHierarchyDto.builder()
                .id(userId)
                .firstName(userData.firstName)
                .lastName(userData.lastName)
                .fullName(userData.fullName)
                .role(userData.role)
                .department(userData.department)
                .reportingManager(new ArrayList<>())
                .dottedProjectManager(new ArrayList<>())
                .build();
    }
    
    /**
     * Adds parents to combined hierarchy DTO based on hierarchy type.
     */
    private void addParentsToCombinedHierarchy(GenericHierarchyDto genericDto, String hierarchyType, 
                                               Set<Long> visited, UserCombinedHierarchyDto userDto) {
        for (GenericHierarchyDto parent : genericDto.getParents()) {
            if (parent != null && parent.getId() != null) {
                UserCombinedHierarchyDto parentDto = convertToCombinedHierarchy(parent, hierarchyType, visited);
                if (parentDto != null) {
                    addParentToCombinedHierarchy(userDto, parentDto, hierarchyType);
                }
            }
        }
    }
    
    /**
     * Adds a parent DTO to the appropriate list based on hierarchy type.
     */
    private void addParentToCombinedHierarchy(UserCombinedHierarchyDto userDto, 
                                             UserCombinedHierarchyDto parentDto, 
                                             String hierarchyType) {
        if ("reportingmanager".equals(hierarchyType)) {
            userDto.getReportingManager().add(parentDto);
        } else if ("dottedorprojectmanager".equals(hierarchyType)) {
            userDto.getDottedProjectManager().add(parentDto);
        }
    }

    // Simple DTO creators for cycle breaking
    private UserReportingHierarchyDto createSimpleReportingHierarchyDto(Long userId) {
        return createSimpleDto(userId, (id, firstName, lastName, fullName, role, department) ->
            UserReportingHierarchyDto.builder()
                .id(id)
                .firstName(firstName)
                .lastName(lastName)
                .fullName(fullName)
                .role(role)
                .department(department)
                .reportingManager(new ArrayList<>())
                .build()
        );
    }

    private UserDottedProjectManagerHierarchyDto createSimpleDottedProjectManagerHierarchyDto(Long userId) {
        return createSimpleDto(userId, (id, firstName, lastName, fullName, role, department) ->
            UserDottedProjectManagerHierarchyDto.builder()
                .id(id)
                .firstName(firstName)
                .lastName(lastName)
                .fullName(fullName)
                .role(role)
                .department(department)
                .dottedProjectManager(new ArrayList<>())
                .build()
        );
    }

    private UserCombinedHierarchyDto createSimpleCombinedHierarchyDto(Long userId) {
        return createSimpleDto(userId, (id, firstName, lastName, fullName, role, department) ->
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

    // Utility methods - delegate to ValueExtractor to avoid duplication
    private String getStringValue(Object value) {
        return ValueExtractor.getStringValue(value);
    }

    private Long getLongValue(Object value) {
        return ValueExtractor.getLongValue(value);
    }

    /**
     * Data class to hold extracted user information.
     */
    public static class UserData {
        public final Object id;
        public final String firstName;
        public final String lastName;
        public final String fullName;
        public final String role;
        public final String department;

        public UserData(Object id, String firstName, String lastName, String fullName, String role, String department) {
            this.id = id;
            this.firstName = firstName;
            this.lastName = lastName;
            this.fullName = fullName;
            this.role = role;
            this.department = department;
        }
    }
}

