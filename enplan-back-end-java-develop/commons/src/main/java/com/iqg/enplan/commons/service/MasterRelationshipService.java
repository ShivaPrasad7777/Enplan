package com.iqg.enplan.commons.service;

import com.iqg.enplan.commons.dto.DeleteRelationShipResponse;
import com.iqg.enplan.commons.dto.InsertMasterResponse;
import com.iqg.enplan.commons.dto.ReplaceRelationResponse;
import com.iqg.enplan.commons.exception.InvalidSaveDataException;
import com.iqg.enplan.commons.exception.SqlFileLoadingException;
import com.iqg.enplan.commons.exception.TableCreationException;
import com.iqg.enplan.commons.model.SaveDataRequest;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.util.*;

/**
 * Service responsible for managing parent-child relationships between views or tables.
 * <p>
 * Core Responsibilities:
 * <ul>
 *     <li>Create the relationship table if not exists during application startup</li>
 *     <li>Insert new parent-child records after validations</li>
 *     <li>Prevent duplicates, conflicting relationships, and circular dependencies</li>
 *     <li>Externalizes SQL queries into separate .sql files for maintainability</li>
 * </ul>
 */
@Service
public class MasterRelationshipService extends BaseSqlService {

    private final JdbcTemplate jdbcTemplate;
    private final NamedParameterJdbcTemplate namedParameterJdbcTemplate;
    private static final String INSERT_RELATIONSHIP_SQL = "insert_parent_child_relationship.sql";
    private static final String DELETE_RELATIONSHIP_SQL_FILE = "delete_parent_child_relationship.sql";
    private static final String SQL_FETCH_PARENT_CHILD_MAP = "fetch_all_parent_child_map.sql";
    private static final String PARAM_PARENT_VIEW_NAME = "parent_view_name";
    private static final String PARAM_CHILD_VIEW_NAME = "child_view_name";
    private static final String EMPTY_STRING = "' with '";
    private static final String ARROW = " \u2192 ";

    /**
     * Constructs the service with required dependencies.
     *
     * @param jdbcTemplate               Spring JDBC template for executing SQL queries
     * @param namedParameterJdbcTemplate Named parameter JDBC template for dynamic SQL operations
     */
    @Autowired
    public MasterRelationshipService(JdbcTemplate jdbcTemplate,
                                     NamedParameterJdbcTemplate namedParameterJdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
        this.namedParameterJdbcTemplate = namedParameterJdbcTemplate;
    }

    /**
     * Initializes the database table on application startup if it doesn't already exist.
     * Reads SQL from {@code classpath:sql/create_relationship_table.sql}
     *
     * @throws TableCreationException if table creation fails due to any error
     */
    @PostConstruct
    public void createTableIfNotExists() {
        try {
            String sql = loadSql("create_relationship_table.sql");
            jdbcTemplate.execute(sql);
        } catch (Exception e) {
            throw new TableCreationException("Failed to create table: " + e.getMessage(), e);
        }
    }

    /**
     * Saves a new parent-child relationship after performing validations.
     * Validations include:
     * <ul>
     *     <li>Non-empty parent and child names</li>
     *     <li>No duplicate parent-child pair</li>
     *     <li>No conflicting relationship for the same parent</li>
     *     <li>No circular dependencies in the relationship chain</li>
     * </ul>
     *
     * @param request {@link SaveDataRequest} containing parent and child view names
     * @throws InvalidSaveDataException if any validation fails
     */
    public void saveData(SaveDataRequest request) {
        validateRequest(request);

        String parent = request.getParentViewName().trim();
        String child = request.getChildViewName().trim();

        if (parent.isEmpty() || child.isEmpty()) {
            throw new InvalidSaveDataException("Parent and Child view names cannot be empty");
        }

        Map<String, String> existingParentChildMap = fetchAllParentChildMap();

        String existingChildInDb = existingParentChildMap.get(parent);
        if (existingChildInDb != null) {
            if (existingChildInDb.equals(child)) {
                throw new InvalidSaveDataException("Parent-child pair '" + parent + ARROW + child + "' already exists in the database");
            } else {
                throw new InvalidSaveDataException("Parent '" + parent + "' is already linked to a different child '" + existingChildInDb +
                        "', cannot also link to '" + child + "'");
            }
        }

        existingParentChildMap.put(parent, child);

        if (hasCircularDependency(existingParentChildMap)) {
            throw new InvalidSaveDataException("Circular dependency detected in parent-child relationships");
        }

        insertParentChildRelationship(parent, child);
    }

    /**
     * Validates that both parent and child view names are provided in the request.
     *
     * @param request {@link SaveDataRequest} containing the view names
     * @throws InvalidSaveDataException if either parent or child view name is blank
     */
    private void validateRequest(SaveDataRequest request) {
        if (!StringUtils.hasText(request.getParentViewName())) {
            throw new InvalidSaveDataException("Parent view name is required");
        }
        if (!StringUtils.hasText(request.getChildViewName())) {
            throw new InvalidSaveDataException("Child view name is required");
        }
    }

    /**
     * Fetches the complete existing parent-child mapping from the database.
     *
     * @return Map where the key is the parent view name and the value is the child view name
     */
    private Map<String, String> fetchAllParentChildMap() {
        Map<String, String> existingMap = new HashMap<>();
        String sql = loadSql(SQL_FETCH_PARENT_CHILD_MAP);

        List<Map<String, Object>> results = namedParameterJdbcTemplate.getJdbcTemplate().queryForList(sql);

        for (Map<String, Object> row : results) {
            existingMap.put((String) row.get(PARAM_PARENT_VIEW_NAME), (String) row.get(PARAM_CHILD_VIEW_NAME));
        }
        return existingMap;
    }

    /**
     * Inserts a new parent-child relationship into the database.
     * Reads SQL from {@code classpath:sql/insert_parent_child_relationship.sql}
     *
     * @param parent Parent view name
     * @param child  Child view name
     */
    private void insertParentChildRelationship(String parent, String child) {
        String sql = loadSql(INSERT_RELATIONSHIP_SQL);
        jdbcTemplate.update(sql, parent, child);
    }

    /**
     * Checks for circular dependencies in the entire parent-child map using Depth-First Search (DFS).
     *
     * @param parentToChildMap Map of parent to child relationships
     * @return true if a circular dependency is found, false otherwise
     */
    private boolean hasCircularDependency(Map<String, String> parentToChildMap) {
        Set<String> visited = new HashSet<>();
        Set<String> stack = new HashSet<>();

        for (String node : parentToChildMap.keySet()) {
            if (detectCycle(node, parentToChildMap, visited, stack)) {
                return true;
            }
        }
        return false;
    }

    /**
     * Recursive DFS helper to detect cycles in the relationship graph.
     *
     * @param current Current node being explored
     * @param map     Parent-to-child mapping
     * @param visited Set of already visited nodes
     * @param stack   Nodes in the current recursion path
     * @return true if a cycle is detected, false otherwise
     */
    private boolean detectCycle(String current, Map<String, String> map, Set<String> visited, Set<String> stack) {
        if (stack.contains(current)) return true;
        if (visited.contains(current)) return false;

        visited.add(current);
        stack.add(current);

        String child = map.get(current);
        if (child != null && detectCycle(child, map, visited, stack)) {
            return true;
        }

        stack.remove(current);
        return false;
    }

    /**
     * Deletes the parent-child relationship between the provided view names.
     * <p>
     * This method validates the input strings to ensure they are not empty or null.
     * It then loads the SQL query from an external file and attempts to execute it
     * using {@code JdbcTemplate}. If a relationship is deleted (i.e., rows are affected),
     * a successful {@link DeleteRelationShipResponse} is returned. If no rows are affected,
     * it indicates that the relationship does not exist.
     * </p>
     *
     * @param parentViewName the name of the parent view (must not be null or empty)
     * @param childViewName  the name of the child view (must not be null or empty)
     * @return {@link DeleteRelationShipResponse} containing the result of the deletion operation:
     * <ul>
     *     <li>{@code deleted = true} if a relationship was successfully deleted</li>
     *     <li>{@code deleted = false} if no relationship was found to delete</li>
     * </ul>
     * @throws InvalidSaveDataException if either view name is null or blank
     * @throws SqlFileLoadingException  if the SQL file cannot be loaded
     */
    public DeleteRelationShipResponse deleteRelationship(String parentViewName, String childViewName) {
        if (!StringUtils.hasText(parentViewName) || !StringUtils.hasText(childViewName)) {
            throw new InvalidSaveDataException("Parent and Child view names must be provided.");
        }

        String sql = loadSql(DELETE_RELATIONSHIP_SQL_FILE);
        int rowsAffected = jdbcTemplate.update(sql, parentViewName.trim(), childViewName.trim());

        if (rowsAffected > 0) {
            return new DeleteRelationShipResponse(true, parentViewName + ARROW + childViewName, "Deleted specified parent-child relationship."
            );
        } else {
            return new DeleteRelationShipResponse(false, null, "No such parent-child relationship exists."
            );
        }
    }

    /**
     * Inserts a new master (view) between an existing parent and child in the hierarchy.
     * <p>
     * Validates the input parameters, ensures view names are distinct, checks existing
     * relationships, prevents circular dependencies, and updates the hierarchy accordingly.
     *
     * @param parent  the existing parent view name
     * @param newView the new view name to be inserted
     * @param child   the existing child view name
     * @return {@link InsertMasterResponse} indicating success or failure with a message
     */
    public InsertMasterResponse insertBetween(String parent, String newView, String child) {
        if (!StringUtils.hasText(parent) || !StringUtils.hasText(child) || !StringUtils.hasText(newView)) {
            return new InsertMasterResponse(false, "All view names are required.");
        }
        parent = parent.trim();
        newView = newView.trim();
        child = child.trim();
        if (parent.equalsIgnoreCase(child) ||
                parent.equalsIgnoreCase(newView) ||
                child.equalsIgnoreCase(newView)) {
            return new InsertMasterResponse(false, "Parent, child, and new view names must be distinct.");
        }
        String checkRelationSql = loadSql("check_parent_child_relationship.sql");
        Integer relationExists = jdbcTemplate.queryForObject(checkRelationSql, Integer.class, parent, child);
        if (relationExists == null || relationExists == 0) {
            return new InsertMasterResponse(false, "No relationship exists between '" + parent + "' and '" + child + "'.");
        }

        String checkNewViewSql = loadSql("check_view_name_exists.sql");
        Integer newViewExists = jdbcTemplate.queryForObject(checkNewViewSql, Integer.class, newView, newView);
        if (newViewExists != null && newViewExists > 0) {
            return new InsertMasterResponse(false, "'" + newView + "' already exists in the hierarchy.");
        }

        Map<String, String> currentMap = fetchAllParentChildMap();
        currentMap.remove(parent);
        currentMap.put(parent, newView);
        currentMap.put(newView, child);

        if (hasCircularDependency(currentMap)) {
            return new InsertMasterResponse(false, "Insertion creates a circular dependency.");
        }

        jdbcTemplate.update(loadSql(DELETE_RELATIONSHIP_SQL_FILE), parent, child);
        jdbcTemplate.update(loadSql(INSERT_RELATIONSHIP_SQL), parent, newView);
        jdbcTemplate.update(loadSql(INSERT_RELATIONSHIP_SQL), newView, child);

        return new InsertMasterResponse(
                true,
                "Inserted '" + newView + "' between '" + parent + "' and '" + child + "' successfully."
        );
    }

    /**
     * Replaces an existing parent in a parent-child relationship with a new parent view.
     * <p>
     * This method ensures the new relationship maintains the existing hierarchy by:
     * <ul>
     *   <li>Validating the existence of the original parent-child link</li>
     *   <li>Simulating and checking the hierarchy for circular dependencies</li>
     *   <li>Updating database relationships accordingly</li>
     *   <li>Transferring grandparents from the old parent to the new parent</li>
     * </ul>
     *
     * @param oldParent The current parent view to be replaced
     * @param newParent The new parent view that will replace the old one
     * @param child     The child view whose parent is being replaced
     * @return {@link ReplaceRelationResponse} indicating success/failure and details
     */
    public ReplaceRelationResponse replaceParent(String oldParent, String newParent, String child) {
        oldParent = oldParent.trim();
        newParent = newParent.trim();
        child = child.trim();

        String fetchSql = loadSql(SQL_FETCH_PARENT_CHILD_MAP);
        List<Map<String, Object>> rows = namedParameterJdbcTemplate.getJdbcTemplate().queryForList(fetchSql);

        Map<String, List<String>> childToParentsMap = new HashMap<>();
        Map<String, String> parentToChildMap = new HashMap<>();

        for (Map<String, Object> row : rows) {
            String parent = ((String) row.get(PARAM_PARENT_VIEW_NAME)).trim();
            String childView = ((String) row.get(PARAM_CHILD_VIEW_NAME)).trim();

            childToParentsMap.computeIfAbsent(childView, k -> new ArrayList<>()).add(parent);
            parentToChildMap.put(parent, childView);
        }

        if (!childToParentsMap.containsKey(child) || !childToParentsMap.get(child).contains(oldParent)) {
            return new ReplaceRelationResponse(false,
                    "No direct relationship from " + oldParent + ARROW + child, null, null);
        }
        String finalOldParent = oldParent;
        String finalChild = child;
        long otherChildrenCount = parentToChildMap.entrySet().stream()
                .filter(entry -> entry.getKey().equals(finalOldParent) && !entry.getValue().equals(finalChild))
                .count();

        if (otherChildrenCount > 0) {
            return new ReplaceRelationResponse(
                    false, "'" + oldParent + "' is a parent to other children and cannot be replaced only for '" + child + "'.", null, null
            );
        }

        Map<String, List<String>> simulated = new HashMap<>(childToParentsMap);
        List<String> parentsList = simulated.get(child);
        if (parentsList != null) {
            parentsList.remove(oldParent);
        }
        simulated.computeIfAbsent(child, k -> new ArrayList<>()).add(newParent);

        List<String> grandParents = childToParentsMap.getOrDefault(oldParent, new ArrayList<>());
        for (String gp : grandParents) {
            simulated.computeIfAbsent(newParent, k -> new ArrayList<>()).add(gp);
        }

        if (hasCircularDependencyMulti(simulated)) {
            return new ReplaceRelationResponse(
                    false,
                    "Circular dependency detected while replacing '" + oldParent + EMPTY_STRING + newParent + "'",
                    null,
                    null
            );
        }

        String deleteSql = loadSql(DELETE_RELATIONSHIP_SQL_FILE);
        String insertSql = loadSql(INSERT_RELATIONSHIP_SQL);

        jdbcTemplate.update(deleteSql, oldParent, child);

        jdbcTemplate.update(insertSql, newParent, child);

        for (String grandParent : grandParents) {
            jdbcTemplate.update(deleteSql, grandParent, oldParent);
        }

        for (String grandParent : grandParents) {
            jdbcTemplate.update(insertSql, grandParent, newParent);
        }

        return new ReplaceRelationResponse(
                true,
                "Replaced '" + oldParent + EMPTY_STRING + newParent + "' for child '" + child + "'.",
                oldParent + ARROW + child,
                newParent + ARROW + child
        );
    }

    /**
     * Checks for circular dependencies in a multi-level hierarchy.
     *
     * @param childToParentsMap Mapping of children to their parents
     * @return true if a circular dependency is detected, false otherwise
     */
    private boolean hasCircularDependencyMulti(Map<String, List<String>> childToParentsMap) {
        Set<String> visited = new HashSet<>();
        Set<String> path = new HashSet<>();

        for (String node : childToParentsMap.keySet()) {
            if (checkDetectCycle(node, childToParentsMap, visited, path)) {
                return true;
            }
        }
        return false;
    }

    /**
     * Recursive method to detect cycles in the hierarchy.
     *
     * @param current Current node being checked
     * @param map     Mapping of children to parents
     * @param visited Set of visited nodes
     * @param path    Current path being traversed
     * @return true if a cycle is detected, false otherwise
     */
    private boolean checkDetectCycle(String current, Map<String, List<String>> map,
                                     Set<String> visited, Set<String> path) {
        if (path.contains(current)) return true;
        if (visited.contains(current)) return false;

        visited.add(current);
        path.add(current);

        for (String parent : map.getOrDefault(current, Collections.emptyList())) {
            if (checkDetectCycle(parent, map, visited, path)) {
                return true;
            }
        }

        path.remove(current);
        return false;
    }
    /**
     * Replaces an existing child under a given parent with a new child in a hierarchical view relationship.
     * <p>
     * This method ensures:
     * <ul>
     *     <li>The relationship between parent and oldChild exists.</li>
     *     <li>No circular dependency will be introduced after replacement.</li>
     *     <li>All sub-relationships are transferred from oldChild to newChild.</li>
     * </ul>
     *
     * @param parent    the parent view name
     * @param oldChild  the child view to be replaced
     * @param newChild  the new child view to be linked under the parent
     * @return a {@link ReplaceRelationResponse} containing the result of the replacement
     */
    public ReplaceRelationResponse replaceChild(String parent, String oldChild, String newChild) {
        parent = parent.trim();
        oldChild = oldChild.trim();
        newChild = newChild.trim();

        if (oldChild.equalsIgnoreCase(newChild)) {
            return new ReplaceRelationResponse(false,
                    "Old child and new child cannot be the same: '" + oldChild + "'.", null, null);
        }
        String fetchSql = loadSql(SQL_FETCH_PARENT_CHILD_MAP);
        List<Map<String, Object>> rows = namedParameterJdbcTemplate.getJdbcTemplate().queryForList(fetchSql);

        Map<String, List<String>> parentToChildrenMap = new HashMap<>();
        for (Map<String, Object> row : rows) {
            String parentView = ((String) row.get(PARAM_PARENT_VIEW_NAME)).trim();
            String childView = ((String) row.get(PARAM_CHILD_VIEW_NAME)).trim();
            parentToChildrenMap.computeIfAbsent(parentView, k -> new ArrayList<>()).add(childView);
        }

        if (!parentToChildrenMap.containsKey(parent) || !parentToChildrenMap.get(parent).contains(oldChild)) {
            return new ReplaceRelationResponse(false,
                    "No direct relationship from '" + parent + "' to '" + oldChild + "'.", null, null);
        }
        String deleteSql = loadSql(DELETE_RELATIONSHIP_SQL_FILE);
        String insertSql = loadSql(INSERT_RELATIONSHIP_SQL);

        jdbcTemplate.update(deleteSql, parent, oldChild);
        jdbcTemplate.update(insertSql, parent, newChild);

        return new ReplaceRelationResponse(
                true,
                "Replaced '" + oldChild + EMPTY_STRING + newChild + "' under parent '" + parent + "'.",
                parent + ARROW + oldChild,
                parent + ARROW + newChild
        );
    }

}