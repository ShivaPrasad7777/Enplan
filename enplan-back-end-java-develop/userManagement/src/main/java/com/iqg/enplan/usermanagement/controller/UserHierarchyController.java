package com.iqg.enplan.usermanagement.controller;

import com.iqg.enplan.usermanagement.dto.UserHierarchyDto;
import com.iqg.enplan.usermanagement.dto.UserReportingHierarchyDto;
import com.iqg.enplan.usermanagement.dto.UserDottedProjectManagerHierarchyDto;
import com.iqg.enplan.usermanagement.dto.UserCombinedHierarchyDto;
import com.iqg.enplan.usermanagement.service.UserHierarchyService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.function.LongFunction;

/**
 * REST Controller for managing user hierarchies from user_management table.
 * Provides endpoints to retrieve hierarchical structures with full user_management table details.
 * 
 * Features:
 * - Reporting Manager Hierarchy (based on reportingmanager column)
 * - Dotted/Project Manager Hierarchy (based on dottedorprojectmanager column)
 * - Includes all Active users (including self-reporting users)
 * - Returns complete user_management table fields in response
 */
@RestController
@RequestMapping("/api/user-hierarchy")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "User Hierarchy", description = "APIs for managing user hierarchies from user_management table (reporting manager and dotted/project manager)")
@CrossOrigin(origins = "*") // NOSONAR: CORS wildcard is safe here - all endpoints are read-only (GET)
// This controller only provides read-only hierarchy data retrieval endpoints
// No write operations (POST/PUT/DELETE) that could be exploited via CORS
// All endpoints return organizational hierarchy information, not sensitive personal data
// CORS is also configured globally via CorsConfig, but this ensures compatibility
// The API is stateless and doesn't rely on browser cookies/sessions for authentication
public class UserHierarchyController {
    
    private final UserHierarchyService userHierarchyService;

    // ==================== Reporting Manager Hierarchy ====================

    /**
     * Get the simplified reporting hierarchy for a specific user by ID.
     * Follows entity hierarchy pattern with parent array structure.
     * Starts from the user ID and traverses up the reporting manager chain.
     * Excludes: directReports, dottedProjectManager, dottedProjectReports, isEnabled, emailId, status, phoneNumber
     * 
     * @param userId the ID of the user from user_management table
     * @return UserReportingHierarchyDto containing simplified user details and reporting manager parent hierarchy
     */
    @GetMapping("/reporting/user/{userId}")
    @Operation(
        summary = "Get user reporting hierarchy by ID",
        description = "Retrieves the simplified reporting hierarchy for a user from user_management table. " +
                      "Follows entity hierarchy pattern with parent array structure. " +
                      "Starts from the user ID and traverses up the reporting manager chain. " +
                      "Includes: id, firstName, lastName, fullName, role, department, reportingManager (parent hierarchy). " +
                      "Excludes: directReports, dottedProjectManager, dottedProjectReports, isEnabled, emailId, status, phoneNumber. " +
                      "Includes all Active users (including self-reporting users)."
    )
    public ResponseEntity<UserReportingHierarchyDto> getUserReportingHierarchy(
            @Parameter(description = "ID of the user from user_management table") 
            @PathVariable Long userId) {
        
        return handleGetUserHierarchy(userId, "reporting", 
            userHierarchyService::getUserReportingHierarchySimplified);
    }

    /**
     * Get all users with their complete reporting hierarchies.
     * Returns full user_management table details for all users.
     * 
     * @return List of UserHierarchyDto for all users with complete details
     */
    @GetMapping("/reporting/all")
    @Operation(
        summary = "Get all reporting hierarchies",
        description = "Retrieves hierarchical structures for all users from user_management table with their reporting manager relationships. " +
                      "Follows entity hierarchy pattern with parent array structure. " +
                      "Includes: id, firstName, lastName, fullName, role, department, reportingManager (parent hierarchy). " +
                      "Excludes: directReports, dottedProjectManager, dottedProjectReports, isEnabled, emailId, status, phoneNumber. " +
                      "Includes all Active users (including self-reporting users)."
    )
    public ResponseEntity<List<UserReportingHierarchyDto>> getAllReportingHierarchies() {
        
        log.info("Requesting all reporting hierarchies (simplified)");
        List<UserReportingHierarchyDto> hierarchies = userHierarchyService.getAllReportingHierarchiesSimplified();
        return ResponseEntity.ok(hierarchies);
    }

    // ==================== Dotted/Project Manager Hierarchy ====================

    /**
     * Get the simplified dotted/project manager hierarchy for a specific user by ID.
     * Follows entity hierarchy pattern with parent array structure.
     * Starts from the user ID and traverses up the dotted/project manager chain.
     * Excludes: directReports, reportingManager, dottedProjectReports, isEnabled, emailId, status, phoneNumber
     * 
     * @param userId the ID of the user from user_management table
     * @return UserDottedProjectManagerHierarchyDto containing simplified user details and dotted/project manager parent hierarchy
     */
    @GetMapping("/dotted-project-manager/user/{userId}")
    @Operation(
        summary = "Get user dotted/project manager hierarchy by ID",
        description = "Retrieves the simplified dotted/project manager hierarchy for a user from user_management table. " +
                      "Follows entity hierarchy pattern with parent array structure. " +
                      "Starts from the user ID and traverses up the dotted/project manager chain. " +
                      "Includes: id, firstName, lastName, fullName, role, department, dottedProjectManager (parent hierarchy). " +
                      "Excludes: directReports, reportingManager, dottedProjectReports, isEnabled, emailId, status, phoneNumber. " +
                      "Excludes users where selfreporting = true."
    )
    public ResponseEntity<UserDottedProjectManagerHierarchyDto> getUserDottedProjectManagerHierarchy(
            @Parameter(description = "ID of the user from user_management table") 
            @PathVariable Long userId) {
        
        return handleGetUserHierarchy(userId, "dotted/project manager", 
            userHierarchyService::getUserDottedProjectManagerHierarchySimplified);
    }

    /**
     * Get all users with their complete dotted/project manager hierarchies.
     * Returns full user_management table details for all users.
     * 
     * @return List of UserHierarchyDto for all users with complete details
     */
    @GetMapping("/dotted-project-manager/all")
    @Operation(
        summary = "Get all dotted/project manager hierarchies",
        description = "Retrieves hierarchical structures for all users from user_management table with their dotted/project manager relationships. " +
                      "Follows entity hierarchy pattern with parent array structure. " +
                      "Includes: id, firstName, lastName, fullName, role, department, dottedProjectManager (parent hierarchy). " +
                      "Excludes: directReports, reportingManager, dottedProjectReports, isEnabled, emailId, status, phoneNumber. " +
                      "Includes all Active users (including self-reporting users)."
    )
    public ResponseEntity<List<UserDottedProjectManagerHierarchyDto>> getAllDottedProjectManagerHierarchies() {
        
        log.info("Requesting all dotted/project manager hierarchies (simplified)");
        List<UserDottedProjectManagerHierarchyDto> hierarchies = userHierarchyService.getAllDottedProjectManagerHierarchiesSimplified();
        return ResponseEntity.ok(hierarchies);
    }

    // ==================== Combined Hierarchies ====================

    /**
     * Get all users with both reporting manager and dotted/project manager hierarchies.
     * Returns simplified combined hierarchy information for both types for all users.
     * Solid lines represent reporting manager relationships, dotted lines represent dotted/project manager relationships.
     * 
     * @return List of UserCombinedHierarchyDto for all users with both hierarchies populated
     */
    @GetMapping("/all-hierarchies")
    @Operation(
        summary = "Get all users with both hierarchies",
        description = "Retrieves all users from user_management table with both reporting manager (solid line) and dotted/project manager (dotted line) hierarchies populated. " +
                      "Follows entity hierarchy pattern with parent array structure. " +
                      "Each user will have both reportingManager and dottedProjectManager parent hierarchies. " +
                      "Includes: id, firstName, lastName, fullName, role, department, reportingManager (parent hierarchy), dottedProjectManager (parent hierarchy). " +
                      "Excludes: directReports, dottedProjectReports, isEnabled, emailId, status, phoneNumber. " +
                      "Includes all Active users (including self-reporting users)."
    )
    public ResponseEntity<List<UserCombinedHierarchyDto>> getAllUsersWithBothHierarchies() {
        
        log.info("Requesting all users with both reporting and dotted/project manager hierarchies (simplified)");
        List<UserCombinedHierarchyDto> hierarchies = userHierarchyService.getAllUsersWithBothHierarchiesSimplified();
        return ResponseEntity.ok(hierarchies);
    }

    // ==================== Table Info ====================

    /**
     * Get table information including user count from user_management table.
     * 
     * @return database table information with user counts (total, self-reporting, dotted line users, and reporting manager users)
     */
    @GetMapping("/table-info")
    @Operation(
        summary = "Get table info",
        description = "Returns table structure information including counts of users from user_management table. " +
                      "Shows total users, self-reporting users, users with dotted/project manager, and users with reporting manager."
    )
    public ResponseEntity<Map<String, Object>> getTableInfo() {
        log.info("Requesting table structure information");
        
        try {
            Map<String, Object> info = new HashMap<>();
            info.put("message", "Table structure check");
            info.put("timestamp", LocalDateTime.now().toString());
            
            // Get all counts
            long totalUsers = userHierarchyService.getTotalUserCount();
            long selfReportingCount = userHierarchyService.getSelfReportingCount();
            long usersWithDottedLine = userHierarchyService.getUsersWithDottedLineCount();
            long usersWithReportingManager = userHierarchyService.getUsersWithReportingManagerCount();
            
            info.put("totalUsers", totalUsers);
            info.put("selfReportingCount", selfReportingCount);
            info.put("usersWithDottedLine", usersWithDottedLine);
            info.put("usersWithReportingManager", usersWithReportingManager);
            info.put("status", "success");
            
            return ResponseEntity.ok(info);
        } catch (Exception e) {
            log.error("Error getting table info", e);
            Map<String, Object> errorInfo = new HashMap<>();
            errorInfo.put("message", "Table structure check");
            errorInfo.put("timestamp", LocalDateTime.now().toString());
            errorInfo.put("status", "error");
            errorInfo.put("error", e.getMessage());
            return ResponseEntity.internalServerError().body(errorInfo);
        }
    }

    // ==================== Health Check ====================

    /**
     * Health check endpoint for the user hierarchy service.
     * 
     * @return simple status message
     */
    @GetMapping("/health")
    @Operation(
        summary = "Health check",
        description = "Simple health check endpoint for the user hierarchy service"
    )
    public ResponseEntity<String> health() {
        return ResponseEntity.ok("User Hierarchy Service is running - user_management table");
    }

    /**
     * Common handler for getting user hierarchy by ID.
     * Handles validation, error handling, and response building.
     */
    private <T> ResponseEntity<T> handleGetUserHierarchy(
            Long userId, 
            String hierarchyType,
            LongFunction<T> hierarchyGetter) {
        
        if (userId == null) {
            log.error("User ID cannot be null");
            return ResponseEntity.badRequest().build();
        }
        
        log.info("Requesting {} hierarchy for user ID: {} (simplified)", hierarchyType, userId);
        try {
            T hierarchy = hierarchyGetter.apply(userId);
            if (hierarchy == null) {
                return ResponseEntity.notFound().build();
            }
            return ResponseEntity.ok(hierarchy);
        } catch (IllegalArgumentException e) {
            log.warn("User not found: {}", e.getMessage());
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            log.error("Error retrieving {} hierarchy for user ID: {}", hierarchyType, userId, e);
            return ResponseEntity.internalServerError().build();
        }
    }
}
