package com.iqg.enplan.commons.service;

import com.iqg.enplan.commons.dto.HierarchyResponse;
import com.iqg.enplan.commons.exception.SqlFileLoadingException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Service;

import java.util.*;

/**
 * Service class responsible for retrieving hierarchical relationships between views (masters).
 * <p>
 * This class provides functionality to:
 * <ul>
 *     <li>Load parent-child view relationships from the database.</li>
 *     <li>Traverse the hierarchy recursively to build full parent chains for a given child view.</li>
 *     <li>Handle multiple hierarchy levels and detect cycles using DFS.</li>
 * </ul>
 */
@Service
public class MasterHierarchyService extends BaseSqlService {

    private final NamedParameterJdbcTemplate namedParameterJdbcTemplate;
    public static final String PARENT_VIEW = "parent_view_name";
    public static final String CHILD_VIEW = "child_view_name";

    /**
     * Constructor for dependency injection of required components.
     *
     * @param namedParameterJdbcTemplate Spring NamedParameterJdbcTemplate for database operations.
     */
    @Autowired
    public MasterHierarchyService(NamedParameterJdbcTemplate namedParameterJdbcTemplate) {
        this.namedParameterJdbcTemplate = namedParameterJdbcTemplate;
    }

    /**
     * Retrieves the complete parent hierarchy for a given child view name.
     * <p>
     * The method fetches all parent-child relationships from the database,
     * constructs a map, and recursively builds all possible parent paths for the specified child.
     *
     * @param childName The name of the child view for which the parent hierarchy is to be retrieved.
     * @return {@link HierarchyResponse} containing the full list of parent hierarchy levels.
     * @throws SqlFileLoadingException if the SQL file cannot be read.
     */
    public HierarchyResponse getParentHierarchy(String childName) {
        String sql = loadSql("fetch_all_parent_child_map.sql");
        List<Map<String, Object>> rows = namedParameterJdbcTemplate.getJdbcTemplate().queryForList(sql);

        Map<String, List<String>> childToParentsMap = new HashMap<>();
        for (Map<String, Object> row : rows) {
            String parent = ((String) row.get(PARENT_VIEW)).trim();
            String child = ((String) row.get(CHILD_VIEW)).trim();
            childToParentsMap.computeIfAbsent(child, k -> new ArrayList<>()).add(parent);
        }

        HierarchyResponse response = new HierarchyResponse();
        response.setChildMasterName(childName);

        List<HierarchyResponse.ParentNode> hierarchy = buildNestedHierarchy(childName, childToParentsMap, new HashSet<>(), 1);
        response.setParentHierarchy(hierarchy);

        return response;
    }

    /**
     * Recursive helper method to build the nested parent hierarchy for a given view.
     * <p>
     * Uses DFS to avoid cycles and assign correct levels to each parent node.
     *
     * @param current  Current child node being processed.
     * @param map      Map of child-to-parent relationships.
     * @param visited  Set of already visited nodes (used to detect cycles).
     * @param level    Current hierarchy level (starts at 1 for direct parent).
     * @return list of parent nodes with nested hierarchy structure.
     */
    private List<HierarchyResponse.ParentNode> buildNestedHierarchy(String current, Map<String, List<String>> map, Set<String> visited, int level) {
        if (visited.contains(current)) return Collections.emptyList();
        visited.add(current);

        List<HierarchyResponse.ParentNode> parents = new ArrayList<>();
        for (String parent : map.getOrDefault(current, Collections.emptyList())) {
            HierarchyResponse.ParentNode node = new HierarchyResponse.ParentNode(parent, level);
            node.setParentHierarchy(buildNestedHierarchy(parent, map, visited, level + 1));
            parents.add(node);
        }

        visited.remove(current);
        return parents;
    }
    /**
     * Retrieves all master hierarchies starting from the leaf-most children in the view relationship map.
     * <p>
     * The method executes a SQL query to load parent-child mappings and then identifies "leaf" nodes (children that are not parents).
     * It constructs the full parent hierarchy for each leaf using a recursive depth-first traversal.
     *
     * @return List of {@link HierarchyResponse} each representing a leaf child and its full parent hierarchy.
     */
    public List<HierarchyResponse> getAllHierarchiesFromLeafChildren() {
        String sql = loadSql("fetch_all_parent_child_map.sql");
        List<Map<String, Object>> rows = namedParameterJdbcTemplate.getJdbcTemplate().queryForList(sql);

        Map<String, List<String>> childToParentsMap = new HashMap<>();
        Set<String> allParents = new HashSet<>();
        Set<String> allChildren = new HashSet<>();

        for (Map<String, Object> row : rows) {
            Object parentObj = row.get(PARENT_VIEW);
            Object childObj = row.get(CHILD_VIEW);

            if (parentObj == null || childObj == null) {
                continue;
            }

            String parent = parentObj.toString().trim();
            String child = childObj.toString().trim();

            childToParentsMap.computeIfAbsent(child, k -> new ArrayList<>()).add(parent);
            allParents.add(parent);
            allChildren.add(child);
        }

        Set<String> leafChildren = new HashSet<>(allChildren);
        leafChildren.removeAll(allParents);

        List<HierarchyResponse> result = new ArrayList<>();
        for (String leaf : leafChildren) {
            HierarchyResponse response = new HierarchyResponse();
            response.setChildMasterName(leaf);
            Set<String> visited = new HashSet<>();
            List<HierarchyResponse.ParentNode> hierarchy =
                    buildNestedHierarchyForLeafChild(leaf, childToParentsMap, visited, 1);
            response.setParentHierarchy(hierarchy);
            result.add(response);
        }

        return result;
    }

    /**
     * Recursively constructs the parent hierarchy for a given child view using DFS.
     * <p>
     * It builds nested {@link HierarchyResponse.ParentNode} objects with level tracking and prevents circular dependencies
     * by maintaining a visited set.
     *
     * @param current the current view name being processed
     * @param map     the child-to-parents mapping
     * @param visited the set of already visited nodes to detect cycles
     * @param level   the current level in the hierarchy (starting from 1)
     * @return list of {@link HierarchyResponse.ParentNode} representing the parent chain
     */
    private List<HierarchyResponse.ParentNode> buildNestedHierarchyForLeafChild(String current, Map<String, List<String>> map, Set<String> visited, int level) {
        if (visited.contains(current)) {
            return Collections.emptyList();
        }

        visited.add(current);

        List<HierarchyResponse.ParentNode> parents = new ArrayList<>();
        for (String parent : map.getOrDefault(current, Collections.emptyList())) {
            HierarchyResponse.ParentNode node = new HierarchyResponse.ParentNode(parent, level);
            node.setParentHierarchy(buildNestedHierarchyForLeafChild(parent, map, visited, level + 1));
            parents.add(node);
        }

        visited.remove(current);
        return parents;
    }
}
