package com.iqg.enplan.usermanagement.service;

import com.iqg.enplan.commons.dto.GenericHierarchyDto;
import com.iqg.enplan.commons.dto.HierarchyConfig;
import com.iqg.enplan.commons.factory.UserHierarchyConfigFactory;
import com.iqg.enplan.commons.service.GenericHierarchyService;
import com.iqg.enplan.usermanagement.converter.UserCombinedHierarchyConverter;
import com.iqg.enplan.usermanagement.converter.UserDottedProjectManagerHierarchyConverter;
import com.iqg.enplan.usermanagement.converter.UserReportingHierarchyConverter;
import com.iqg.enplan.usermanagement.dto.UserHierarchyDto;
import com.iqg.enplan.usermanagement.dto.UserReportingHierarchyDto;
import com.iqg.enplan.usermanagement.dto.UserDottedProjectManagerHierarchyDto;
import com.iqg.enplan.usermanagement.dto.UserCombinedHierarchyDto;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.Objects;
import java.util.function.LongFunction;

/**
 * Service for building user-specific hierarchies from user_management table.
 * Converts generic hierarchy DTOs to user-specific DTOs with all user_management fields.
 * Uses the generic HierarchyConfig to configure the hierarchy service.
 * Follows SOLID principles:
 * - Single Responsibility: Delegates conversion to specialized converters
 * - Dependency Inversion: Depends on abstractions (GenericHierarchyService, converters)
 * - Open/Closed: Extensible through converters and factory
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class UserHierarchyService {
    
    private static final String REPORTING_MANAGER = "reportingmanager";
    private static final String DOTTED_OR_PROJECT_MANAGER = "dottedorprojectmanager";

    private final GenericHierarchyService genericHierarchyService;
    private final JdbcTemplate jdbcTemplate;
    private final UserHierarchyConfigFactory configFactory;
    private final UserReportingHierarchyConverter reportingConverter;
    private final UserDottedProjectManagerHierarchyConverter dottedProjectConverter;
    private final UserCombinedHierarchyConverter combinedConverter;

    /**
     * Gets reporting hierarchy for a user with full user_management table details.
     * Also populates dotted/project manager hierarchy.
     */
    public UserHierarchyDto getUserReportingHierarchy(Long userId) {
        HierarchyConfig config = configFactory.createReportingConfig();
        GenericHierarchyDto genericDto = genericHierarchyService.getEntityHierarchy(config, userId);
        UserHierarchyDto result = convertToUserHierarchyDto(genericDto, REPORTING_MANAGER);
        // Also populate dotted/project manager hierarchy for all users in the tree
        populateOtherHierarchyForTree(result, DOTTED_OR_PROJECT_MANAGER);
        return result;
    }

    /**
     * Gets simplified reporting hierarchy for a user (for /reporting/user/{userId} endpoint).
     * Returns simplified DTO following entity hierarchy pattern with parent array structure.
     * Starts from the user ID and traverses up the reporting manager chain.
     * Excludes: directReports, dottedProjectManager, dottedProjectReports, isEnabled, emailId, status, phoneNumber
     * 
     * @param userId the ID of the user
     * @return UserReportingHierarchyDto with simplified structure
     */
    public UserReportingHierarchyDto getUserReportingHierarchySimplified(Long userId) {
        HierarchyConfig config = configFactory.createReportingConfig();
        GenericHierarchyDto genericDto = genericHierarchyService.getEntityHierarchy(config, userId);
        return reportingConverter.convert(genericDto, new HashSet<>());
    }

    /**
     * Gets dotted/project manager hierarchy for a user with full user_management table details.
     * Also populates reporting manager hierarchy.
     */
    public UserHierarchyDto getUserDottedProjectManagerHierarchy(Long userId) {
        HierarchyConfig config = configFactory.createDottedProjectConfig();
        GenericHierarchyDto genericDto = genericHierarchyService.getEntityHierarchy(config, userId);
        UserHierarchyDto result = convertToUserHierarchyDto(genericDto, DOTTED_OR_PROJECT_MANAGER);
        // Also populate reporting manager hierarchy for all users in the tree
        populateOtherHierarchyForTree(result, REPORTING_MANAGER);
        return result;
    }

    /**
     * Gets simplified dotted/project manager hierarchy for a user (for /dotted-project-manager/user/{userId} endpoint).
     * Returns simplified DTO following entity hierarchy pattern with parent array structure.
     * Starts from the user ID and traverses up the dotted/project manager chain.
     * Excludes: directReports, reportingManager, dottedProjectReports, isEnabled, emailId, status, phoneNumber
     * 
     * @param userId the ID of the user
     * @return UserDottedProjectManagerHierarchyDto with simplified structure
     */
    public UserDottedProjectManagerHierarchyDto getUserDottedProjectManagerHierarchySimplified(Long userId) {
        HierarchyConfig config = configFactory.createDottedProjectConfig();
        GenericHierarchyDto genericDto = genericHierarchyService.getEntityHierarchy(config, userId);
        return dottedProjectConverter.convert(genericDto, new HashSet<>());
    }

    /**
     * Gets all users with reporting hierarchies and full details.
     * Also populates dotted/project manager hierarchy for each user.
     */
    public List<UserHierarchyDto> getAllReportingHierarchies() {
        HierarchyConfig config = configFactory.createReportingConfig();
        List<GenericHierarchyDto> genericDtos = genericHierarchyService.getAllHierarchies(config);
        return genericDtos.stream()
                .map(dto -> {
                    UserHierarchyDto result = convertToUserHierarchyDto(dto, REPORTING_MANAGER);
                    populateOtherHierarchyForTree(result, DOTTED_OR_PROJECT_MANAGER);
                    return result;
                })
                .toList();
    }

    /**
     * Gets all users with simplified reporting hierarchies (for /reporting/all endpoint).
     * Returns simplified DTOs following entity hierarchy pattern with parent array structure.
     * Excludes: directReports, dottedProjectManager, dottedProjectReports, isEnabled, emailId, status, phoneNumber
     * 
     * @return List of UserReportingHierarchyDto with only reporting manager parent hierarchy
     */
    public List<UserReportingHierarchyDto> getAllReportingHierarchiesSimplified() {
        HierarchyConfig config = configFactory.createReportingConfig();
        List<GenericHierarchyDto> genericDtos = genericHierarchyService.getAllHierarchies(config);
        return genericDtos.stream()
                .map(dto -> reportingConverter.convert(dto, new HashSet<>()))
                .filter(Objects::nonNull)
                .toList();
    }

    /**
     * Gets all users with dotted/project manager hierarchies and full details.
     * Also populates reporting manager hierarchy for each user.
     */
    public List<UserHierarchyDto> getAllDottedProjectManagerHierarchies() {
        HierarchyConfig config = configFactory.createDottedProjectConfig();
        List<GenericHierarchyDto> genericDtos = genericHierarchyService.getAllHierarchies(config);
        return genericDtos.stream()
                .map(dto -> {
                    UserHierarchyDto result = convertToUserHierarchyDto(dto, DOTTED_OR_PROJECT_MANAGER);
                    populateOtherHierarchyForTree(result, REPORTING_MANAGER);
                    return result;
                })
                .toList();
    }

    /**
     * Gets all users with simplified dotted/project manager hierarchies (for /dotted-project-manager/all endpoint).
     * Returns simplified DTOs following entity hierarchy pattern with parent array structure.
     * Excludes: directReports, reportingManager, dottedProjectReports, isEnabled, emailId, status, phoneNumber
     * 
     * @return List of UserDottedProjectManagerHierarchyDto with only dotted/project manager parent hierarchy
     */
    public List<UserDottedProjectManagerHierarchyDto> getAllDottedProjectManagerHierarchiesSimplified() {
        HierarchyConfig config = configFactory.createDottedProjectConfig();
        List<GenericHierarchyDto> genericDtos = genericHierarchyService.getAllHierarchies(config);
        return genericDtos.stream()
                .map(dto -> dottedProjectConverter.convert(dto, new HashSet<>()))
                .filter(Objects::nonNull)
                .toList();
    }

    /**
     * Gets all users with both reporting manager and dotted/project manager hierarchies.
     * This method returns all users with complete hierarchy information for both types.
     * 
     * @return List of UserHierarchyDto with both hierarchies populated
     */
    public List<UserHierarchyDto> getAllUsersWithBothHierarchies() {
        // This method has the same implementation as getAllReportingHierarchies
        // Both return users with reporting hierarchy and populate dotted/project manager hierarchy
        return getAllReportingHierarchies();
    }

    /**
     * Gets all users with simplified combined hierarchies (for /all-hierarchies endpoint).
     * Returns simplified DTOs with both reporting manager (solid line) and dotted/project manager (dotted line) hierarchies.
     * Excludes: directReports, dottedProjectReports, isEnabled, emailId, status, phoneNumber
     * 
     * @return List of UserCombinedHierarchyDto with both reportingManager and dottedProjectManager parent hierarchies
     */
    public List<UserCombinedHierarchyDto> getAllUsersWithBothHierarchiesSimplified() {
        List<GenericHierarchyDto> reportingDtos = getAllReportingHierarchyDtos();
        List<GenericHierarchyDto> dottedProjectDtos = getAllDottedProjectHierarchyDtos();
        
        Map<Long, UserCombinedHierarchyDto> combinedMap = processReportingHierarchies(reportingDtos);
        processDottedHierarchies(dottedProjectDtos, combinedMap);
        
        return new ArrayList<>(combinedMap.values());
    }
    
    /**
     * Gets all reporting hierarchy DTOs.
     */
    private List<GenericHierarchyDto> getAllReportingHierarchyDtos() {
        HierarchyConfig reportingConfig = configFactory.createReportingConfig();
        return genericHierarchyService.getAllHierarchies(reportingConfig);
    }
    
    /**
     * Gets all dotted/project manager hierarchy DTOs.
     */
    private List<GenericHierarchyDto> getAllDottedProjectHierarchyDtos() {
        HierarchyConfig dottedConfig = configFactory.createDottedProjectConfig();
        return genericHierarchyService.getAllHierarchies(dottedConfig);
    }
    
    /**
     * Processes reporting hierarchies and creates initial combined map.
     */
    private Map<Long, UserCombinedHierarchyDto> processReportingHierarchies(List<GenericHierarchyDto> reportingDtos) {
        Map<Long, UserCombinedHierarchyDto> combinedMap = new HashMap<>();
        
        for (GenericHierarchyDto reportingDto : reportingDtos) {
            if (reportingDto != null && reportingDto.getId() != null) {
                UserCombinedHierarchyDto combined = combinedConverter.convert(
                    reportingDto, REPORTING_MANAGER, new HashSet<>());
                if (combined != null) {
                    combinedMap.put(combined.getId(), combined);
                }
            }
        }
        
        return combinedMap;
    }
    
    /**
     * Processes dotted/project manager hierarchies and merges with existing combined map.
     */
    private void processDottedHierarchies(List<GenericHierarchyDto> dottedProjectDtos, 
                                        Map<Long, UserCombinedHierarchyDto> combinedMap) {
        for (GenericHierarchyDto dottedDto : dottedProjectDtos) {
            if (dottedDto != null && dottedDto.getId() != null) {
                UserCombinedHierarchyDto existing = combinedMap.get(dottedDto.getId());
                if (existing != null) {
                    mergeDottedHierarchyIntoExisting(dottedDto, existing);
                } else {
                    addNewDottedHierarchy(dottedDto, combinedMap);
                }
            }
        }
    }
    
    /**
     * Merges dotted/project manager hierarchy into existing combined DTO.
     */
    private void mergeDottedHierarchyIntoExisting(GenericHierarchyDto dottedDto, UserCombinedHierarchyDto existing) {
        UserCombinedHierarchyDto dottedHierarchy = combinedConverter.convert(
            dottedDto, DOTTED_OR_PROJECT_MANAGER, new HashSet<>());
        if (dottedHierarchy != null && dottedHierarchy.getDottedProjectManager() != null) {
            existing.setDottedProjectManager(dottedHierarchy.getDottedProjectManager());
        }
    }
    
    /**
     * Adds new combined DTO for user that exists only in dotted/project manager hierarchy.
     */
    private void addNewDottedHierarchy(GenericHierarchyDto dottedDto, Map<Long, UserCombinedHierarchyDto> combinedMap) {
        UserCombinedHierarchyDto combined = combinedConverter.convert(
            dottedDto, DOTTED_OR_PROJECT_MANAGER, new HashSet<>());
        if (combined != null) {
            combinedMap.put(combined.getId(), combined);
        }
    }

    /**
     * Populates the other hierarchy type for all users in the tree recursively.
     * 
     * @param userDto the root user DTO
     * @param otherHierarchyType the other hierarchy type to populate ("reportingmanager" or "dottedorprojectmanager")
     */
    private void populateOtherHierarchyForTree(UserHierarchyDto userDto, String otherHierarchyType) {
        if (userDto == null || userDto.getId() == null) {
            return;
        }
        
        Set<Long> processed = new HashSet<>();
        populateOtherHierarchyForTreeRecursive(userDto, otherHierarchyType, processed);
    }

    /**
     * Recursively populates the other hierarchy type for all users in the tree.
     * Uses a set to track processed users to avoid infinite loops.
     */
    private void populateOtherHierarchyForTreeRecursive(UserHierarchyDto userDto, String otherHierarchyType, Set<Long> processed) {
        if (userDto == null || userDto.getId() == null || processed.contains(userDto.getId())) {
            return;
        }
        
        processed.add(userDto.getId());
        
        // Populate the other hierarchy for this user
        populateOtherHierarchy(userDto, userDto.getId(), otherHierarchyType);
        
        // Recursively process all children
        for (UserHierarchyDto directReport : userDto.getDirectReports()) {
            if (directReport != null && directReport.getId() != null) {
                populateOtherHierarchyForTreeRecursive(directReport, otherHierarchyType, processed);
            }
        }
        for (UserHierarchyDto dottedReport : userDto.getDottedProjectReports()) {
            if (dottedReport != null && dottedReport.getId() != null) {
                populateOtherHierarchyForTreeRecursive(dottedReport, otherHierarchyType, processed);
            }
        }
    }

    /**
     * Populates the other hierarchy type for a specific user (non-recursive).
     * 
     * @param userDto the user DTO to populate
     * @param userId the user ID
     * @param otherHierarchyType the other hierarchy type to populate ("reportingmanager" or "dottedorprojectmanager")
     */
    private void populateOtherHierarchy(UserHierarchyDto userDto, Long userId, String otherHierarchyType) {
        if (userDto == null || userId == null) {
            return;
        }

        try {
            GenericHierarchyDto otherGenericDto = fetchOtherHierarchy(userId, otherHierarchyType);
            populateHierarchyFields(userDto, otherGenericDto, otherHierarchyType);
        } catch (Exception e) {
            log.warn("Error populating other hierarchy for user ID: {}, hierarchy type: {}", userId, otherHierarchyType, e);
        }
    }
    
    /**
     * Fetches the other hierarchy for a user.
     */
    private GenericHierarchyDto fetchOtherHierarchy(Long userId, String otherHierarchyType) {
        HierarchyConfig config = REPORTING_MANAGER.equals(otherHierarchyType) 
            ? configFactory.createReportingConfig() 
            : configFactory.createDottedProjectConfig();
        return genericHierarchyService.getEntityHierarchy(config, userId);
    }
    
    /**
     * Populates hierarchy fields based on hierarchy type.
     */
    private void populateHierarchyFields(UserHierarchyDto userDto, GenericHierarchyDto otherGenericDto, String otherHierarchyType) {
        if (REPORTING_MANAGER.equals(otherHierarchyType)) {
            populateReportingHierarchyFields(userDto, otherGenericDto);
        } else if (DOTTED_OR_PROJECT_MANAGER.equals(otherHierarchyType)) {
            populateDottedProjectHierarchyFields(userDto, otherGenericDto);
        }
    }
    
    /**
     * Populates reporting manager hierarchy fields.
     */
    private void populateReportingHierarchyFields(UserHierarchyDto userDto, GenericHierarchyDto otherGenericDto) {
        addParentsToList(otherGenericDto.getParents(), userDto.getReportingManagerList(), 
                        this::createSimpleUserHierarchyDto);
        addChildrenToList(otherGenericDto.getChildren(), userDto.getDirectReports(), 
                         this::createSimpleUserHierarchyDto);
    }
    
    /**
     * Populates dotted/project manager hierarchy fields.
     */
    private void populateDottedProjectHierarchyFields(UserHierarchyDto userDto, GenericHierarchyDto otherGenericDto) {
        addParentsToList(otherGenericDto.getParents(), userDto.getDottedProjectManagerList(), 
                        this::createSimpleUserHierarchyDto);
        addChildrenToList(otherGenericDto.getChildren(), userDto.getDottedProjectReports(), 
                         this::createSimpleUserHierarchyDto);
    }
    
    /**
     * Adds parents to the specified list if not already present.
     */
    private void addParentsToList(List<GenericHierarchyDto> parents, List<UserHierarchyDto> targetList, 
                                  LongFunction<UserHierarchyDto> dtoCreator) {
        for (GenericHierarchyDto parent : parents) {
            if (parent != null && parent.getId() != null) {
                addIfNotExists(targetList, parent.getId(), dtoCreator);
            }
        }
    }
    
    /**
     * Adds children to the specified list if not already present.
     */
    private void addChildrenToList(List<GenericHierarchyDto> children, List<UserHierarchyDto> targetList, 
                                   LongFunction<UserHierarchyDto> dtoCreator) {
        for (GenericHierarchyDto child : children) {
            if (child != null && child.getId() != null) {
                addIfNotExists(targetList, child.getId(), dtoCreator);
            }
        }
    }
    
    /**
     * Adds a DTO to the list if it doesn't already exist.
     */
    private void addIfNotExists(List<UserHierarchyDto> targetList, Long id, 
                               LongFunction<UserHierarchyDto> dtoCreator) {
        boolean exists = targetList.stream()
                .anyMatch(dto -> dto != null && dto.getId() != null && dto.getId().equals(id));
        if (!exists) {
            UserHierarchyDto dto = dtoCreator.apply(id);
            if (dto != null) {
                targetList.add(dto);
            }
        }
    }

    /**
     * Converts generic hierarchy DTO to user-specific hierarchy DTO with all user_management fields.
     * Uses cycle detection to prevent infinite recursion.
     */
    private UserHierarchyDto convertToUserHierarchyDto(GenericHierarchyDto genericDto, String hierarchyType) {
        return convertToUserHierarchyDto(genericDto, hierarchyType, new HashSet<>());
    }

    /**
     * Converts generic hierarchy DTO to user-specific hierarchy DTO with cycle detection.
     * 
     * @param genericDto the generic DTO to convert
     * @param hierarchyType the type of hierarchy (reportingmanager or dottedorprojectmanager)
     * @param visited set of already visited user IDs to prevent cycles
     * @return UserHierarchyDto with full user details
     */
    private UserHierarchyDto convertToUserHierarchyDto(GenericHierarchyDto genericDto, String hierarchyType, Set<Long> visited) {
        if (genericDto == null || genericDto.getId() == null) {
            return null;
        }

        if (visited.contains(genericDto.getId())) {
            log.debug("Cycle detected for user ID: {}, returning simple DTO", genericDto.getId());
            return createSimpleUserHierarchyDto(genericDto.getId());
        }

        visited.add(genericDto.getId());

        try {
            Map<String, Object> userRow = fetchUserDataForFullDto(genericDto.getId());
            UserHierarchyDto userDto = buildUserHierarchyDto(userRow, genericDto.getId());
            convertParentsAndChildren(genericDto, hierarchyType, visited, userDto);
            return userDto;
        } finally {
            visited.remove(genericDto.getId());
        }
    }
    
    /**
     * Fetches full user data from database.
     */
    private Map<String, Object> fetchUserDataForFullDto(Long userId) {
        String sql = "SELECT id, firstname, lastname, emailid, role, department, phonenumber, status, isenabled " +
                     "FROM user_management WHERE id = ? AND status = 'Active'";
        return jdbcTemplate.queryForMap(sql, userId);
    }
    
    /**
     * Converts parents and children based on hierarchy type.
     */
    private void convertParentsAndChildren(GenericHierarchyDto genericDto, String hierarchyType, 
                                          Set<Long> visited, UserHierarchyDto userDto) {
        if (REPORTING_MANAGER.equals(hierarchyType)) {
            convertReportingHierarchy(genericDto, visited, userDto);
        } else if (DOTTED_OR_PROJECT_MANAGER.equals(hierarchyType)) {
            convertDottedProjectHierarchy(genericDto, visited, userDto);
        }
    }
    
    /**
     * Converts reporting manager hierarchy (parents and children).
     */
    private void convertReportingHierarchy(GenericHierarchyDto genericDto, Set<Long> visited, UserHierarchyDto userDto) {
        convertParentsToReportingManagerList(genericDto.getParents(), userDto);
        convertChildrenToDirectReports(genericDto.getChildren(), visited, userDto);
    }
    
    /**
     * Converts dotted/project manager hierarchy (parents and children).
     */
    private void convertDottedProjectHierarchy(GenericHierarchyDto genericDto, Set<Long> visited, UserHierarchyDto userDto) {
        convertParentsToDottedProjectManagerList(genericDto.getParents(), userDto);
        convertChildrenToDottedProjectReports(genericDto.getChildren(), visited, userDto);
    }
    
    /**
     * Converts parents to reporting manager list.
     */
    private void convertParentsToReportingManagerList(List<GenericHierarchyDto> parents, UserHierarchyDto userDto) {
        for (GenericHierarchyDto parent : parents) {
            if (parent != null && parent.getId() != null) {
                UserHierarchyDto parentDto = createSimpleUserHierarchyDto(parent.getId());
                if (parentDto != null) {
                    userDto.getReportingManagerList().add(parentDto);
                }
            }
        }
    }
    
    /**
     * Converts children to direct reports.
     */
    private void convertChildrenToDirectReports(List<GenericHierarchyDto> children, Set<Long> visited, UserHierarchyDto userDto) {
        for (GenericHierarchyDto child : children) {
            if (child != null && child.getId() != null) {
                UserHierarchyDto childDto = convertToUserHierarchyDto(child, REPORTING_MANAGER, visited);
                if (childDto != null) {
                    userDto.getDirectReports().add(childDto);
                }
            }
        }
    }
    
    /**
     * Converts parents to dotted project manager list.
     */
    private void convertParentsToDottedProjectManagerList(List<GenericHierarchyDto> parents, UserHierarchyDto userDto) {
        for (GenericHierarchyDto parent : parents) {
            if (parent != null && parent.getId() != null) {
                UserHierarchyDto parentDto = createSimpleUserHierarchyDto(parent.getId());
                if (parentDto != null) {
                    userDto.getDottedProjectManagerList().add(parentDto);
                }
            }
        }
    }
    
    /**
     * Converts children to dotted project reports.
     */
    private void convertChildrenToDottedProjectReports(List<GenericHierarchyDto> children, Set<Long> visited, UserHierarchyDto userDto) {
        for (GenericHierarchyDto child : children) {
            if (child != null && child.getId() != null) {
                UserHierarchyDto childDto = convertToUserHierarchyDto(child, DOTTED_OR_PROJECT_MANAGER, visited);
                if (childDto != null) {
                    userDto.getDottedProjectReports().add(childDto);
                }
            }
        }
    }

    /**
     * Creates a simple UserHierarchyDto without recursive hierarchy fields.
     * Used to break cycles and avoid infinite recursion.
     */
    private UserHierarchyDto createSimpleUserHierarchyDto(Long userId) {
        try {
            // Only fetch Active users
            String sql = "SELECT id, firstname, lastname, emailid, role, department, phonenumber, status, isenabled " +
                         "FROM user_management WHERE id = ? AND status = 'Active'";
            
            Map<String, Object> userRow = jdbcTemplate.queryForMap(sql, userId);
            return buildUserHierarchyDto(userRow, userId);
        } catch (Exception e) {
            log.warn("Error creating simple DTO for user ID: {}", userId, e);
            return null;
        }
    }

    /**
     * Builds UserHierarchyDto from database row.
     */
    private UserHierarchyDto buildUserHierarchyDto(Map<String, Object> userRow, Long userId) {
        String firstName = getStringValue(userRow.get("firstname"));
        String lastName = getStringValue(userRow.get("lastname"));
        String fullName = (firstName + " " + lastName).trim();
        
        return UserHierarchyDto.builder()
                .id(userId)
                .firstName(firstName)
                .lastName(lastName)
                .fullName(fullName)
                .emailId(getStringValue(userRow.get("emailid")))
                .role(getStringValue(userRow.get("role")))
                .department(getStringValue(userRow.get("department")))
                .phoneNumber(getStringValue(userRow.get("phonenumber")))
                .status(getStringValue(userRow.get("status")))
                .isEnabled(getBooleanValue(userRow.get("isenabled")))
                .reportingManagerList(new ArrayList<>())
                .directReports(new ArrayList<>())
                .dottedProjectManagerList(new ArrayList<>())
                .dottedProjectReports(new ArrayList<>())
                .build();
    }

    private String getStringValue(Object value) {
        return value != null ? value.toString() : "";
    }

    private Boolean getBooleanValue(Object value) {
        if (value == null) return false;
        if (value instanceof Boolean booleanValue) return booleanValue;
        if (value instanceof String string) return Boolean.parseBoolean(string);
        return false;
    }

    /**
     * Gets the total count of users from user_management table.
     * Excludes users where selfreporting = true.
     * 
     * @return total user count (excluding self-reporting users)
     */
    public long getUserCount() {
        String countSql = "SELECT COUNT(*) FROM user_management WHERE (selfreporting IS NULL OR selfreporting = false)";
        Long result = jdbcTemplate.queryForObject(countSql, Long.class);
        return result != null ? result : 0L;
    }

    /**
     * Gets the total count of all users from user_management table (including self-reporting).
     * 
     * @return total user count (all users)
     */
    public long getTotalUserCount() {
        String countSql = "SELECT COUNT(*) FROM user_management";
        Long result = jdbcTemplate.queryForObject(countSql, Long.class);
        return result != null ? result : 0L;
    }

    /**
     * Gets the count of self-reporting users from user_management table.
     * 
     * @return count of self-reporting users
     */
    public long getSelfReportingCount() {
        String countSql = "SELECT COUNT(*) FROM user_management WHERE selfreporting = true";
        Long result = jdbcTemplate.queryForObject(countSql, Long.class);
        return result != null ? result : 0L;
    }

    /**
     * Gets the count of users with dotted/project manager (dottedorprojectmanager IS NOT NULL).
     * 
     * @return count of users with dotted/project manager
     */
    public long getUsersWithDottedLineCount() {
        String countSql = "SELECT COUNT(*) FROM user_management WHERE dottedorprojectmanager IS NOT NULL AND dottedorprojectmanager != ''";
        Long result = jdbcTemplate.queryForObject(countSql, Long.class);
        return result != null ? result : 0L;
    }

    /**
     * Gets the count of users with reporting manager (reportingmanager IS NOT NULL).
     * 
     * @return count of users with reporting manager
     */
    public long getUsersWithReportingManagerCount() {
        String countSql = "SELECT COUNT(*) FROM user_management WHERE reportingmanager IS NOT NULL AND reportingmanager != ''";
        Long result = jdbcTemplate.queryForObject(countSql, Long.class);
        return result != null ? result : 0L;
    }
}

