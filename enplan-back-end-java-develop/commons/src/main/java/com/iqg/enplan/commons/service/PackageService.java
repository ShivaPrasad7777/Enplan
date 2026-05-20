package com.iqg.enplan.commons.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.iqg.enplan.commons.client.CreateViewClient;
import com.iqg.enplan.commons.dto.*;
import com.iqg.enplan.commons.exception.*;
import com.iqg.enplan.commons.model.ColumnMeta;
import com.iqg.enplan.commons.model.CreatePackageRequest;
import com.iqg.enplan.commons.dto.PackageDetailsResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.core.io.Resource;
import org.springframework.core.io.ResourceLoader;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.*;

/**
 * Service responsible for package creation and management.
 * Handles the process of generating views, tables, and tracking information for packages.
 */
@Service
public class PackageService {
    private static final Logger logger = LoggerFactory.getLogger(PackageService.class);
    private static final String JOINED_PREFIX = "joined_"; // Legacy prefix, maintained for backward compatibility
    private static final String XJOIN_PREFIX = "xjoin_";   // New semantic prefix for cross-joined views
    private static final String VARCHAR = "VARCHAR";
    private static final String INVALID_CHAR_PATTERN = "\\W"; // Pattern for invalid DB identifier chars
    private static final String CUSTOM_FIELD = "customField";
    private static final String PACKAGE_NAME = "packageName";
    private static final String MASTER_VIEWS = "masterViews";
    private static final String OK_STATUS = "Ok";
    private static final String UNKNOWN = "unknown";

    private final MasterHierarchyService masterHierarchyService;
    private final JdbcTemplate jdbcTemplate;
    private final ObjectMapper objectMapper;
    private final CreateViewClient createViewClient;
    private final ResourceLoader resourceLoader;
    // A map to track view name counters to ensure uniqueness within a session
    private final Map<String, Integer> viewNameCounters = new HashMap<>();

    public PackageService(MasterHierarchyService masterHierarchyService,
                          JdbcTemplate jdbcTemplate,
                          CreateViewClient createViewClient, ResourceLoader resourceLoader) {
        this.masterHierarchyService = masterHierarchyService;
        this.jdbcTemplate = jdbcTemplate;
        this.createViewClient = createViewClient;
        this.resourceLoader = resourceLoader;
        this.objectMapper = new ObjectMapper();
    }

    /**
     * Validates that a string parameter is not null or empty
     *
     * @param paramName the name of the parameter being validated
     * @param value the value to validate
     * @param maxLength optional maximum length check
     * @throws InvalidParameterException if validation fails
     */
    private void validateStringParameter(String paramName, String value, Integer maxLength) {
        if (value == null || value.trim().isEmpty()) {
            throw new InvalidParameterException(paramName, paramName + " cannot be empty");
        }

        if (maxLength != null && value.length() > maxLength) {
            throw new InvalidParameterException(paramName,
                    paramName + " cannot exceed " + maxLength + " characters");
        }
    }

    /**
     * Validates the create package request parameters
     * @param request the request to validate
     * @throws InvalidParameterException if any parameters are invalid
     */
    private void validateRequest(CreatePackageRequest request) {
        validatePackageName(request.getPackageName());
        validateMasterViewsExist(request.getMasterViews());

        if (request.getCustomFields() == null || request.getCustomFields().isEmpty()) {
            throw new InvalidParameterException(CUSTOM_FIELD, "Custom fields cannot be empty");
        }
        validateCustomFields(request.getCustomFields());

        logger.info("Request validation completed successfully for package: {}", request.getPackageName());
    }

    private void validatePackageName(String packageName) {
        validateStringParameter(PACKAGE_NAME, packageName, 50);
    }

    private void validateMasterViewsExist(List<String> masterViews) {
        if (masterViews == null || masterViews.size() < 2) {
            throw new InvalidParameterException(MASTER_VIEWS, "At least two master view is required");
        }
        for (String viewName : masterViews) {
            if (!viewExists(viewName)) {
                throw new ViewNotFoundException(viewName);
            }
        }
    }

    private void validateCustomFields(List<CreatePackageRequest.CustomField> customFields) {
        for (CreatePackageRequest.CustomField field : customFields) {
            validateCustomField(field);
        }
    }

    private void validateCustomField(CreatePackageRequest.CustomField field) {
        validateStringParameter(CUSTOM_FIELD, field.getFieldName(), null);

        // Allow custom fields with the same name as existing columns
        // The custom field will be added to a different table

        validateStringParameter(CUSTOM_FIELD, field.getDataType(), null);
    }
    /**
     * Checks if a view exists in the database
     * @param viewName the name of the view to check
     * @return true if the view exists, false otherwise
     */
    private boolean viewExists(String viewName) {
        try {
            String sql =loadSql("check_view_exists.sql");
            Integer count = jdbcTemplate.queryForObject(sql, Integer.class, viewName);
            return count != null && count > 0;
        } catch (Exception e) {
            throw new DatabaseOperationException("View existence check", e);
        }
    }

    /**
     * Create a package with the specified views and custom fields
     * @param request the create package request
     * @return the response containing the created package ID
     * @throws PackageCreationException if package creation fails
     */
    @Transactional(rollbackFor = {Exception.class})
    public CreatePackageResponse createPackage(CreatePackageRequest request) {
        String packageId = null;
        String tableName = null;

        try {
            logger.info("Starting package creation for: {}", request.getPackageName());

            // First, perform validation before any database operations
            validateRequest(request);
            packageId = UUID.randomUUID().toString();
            tableName = generateTableName(request.getPackageName());

            logger.info("Generated Package ID: {}", packageId);
            logger.info("Final table name will be: {}", tableName);

            Map<String, ColumnMeta> masterViewsColumns = new LinkedHashMap<>();
            Map<String, ColumnMeta> uniqueColumns = collectColumns(request, masterViewsColumns);

            addCustomFields(request, masterViewsColumns, uniqueColumns);

            // Ensure tracking table exists
            createPackageTrackingTable();

            // Step 1: Generate cross-join views
            logger.info("Starting cross-join view generation");
            String finalView = generateCrossJoinViews(collectViewsWithParentHierarchy(request.getMasterViews()));
            logger.info("Successfully generated final cross-join view: {}", finalView);

            // Step 2: Create the final table
            logger.info("Creating final metadata table: {}", tableName);
            createFinalTable(tableName, masterViewsColumns);
            logger.info("Successfully created final table");

            // Step 3: Insert tracking information
            logger.info("Recording package tracking information");
            insertTrackingInfo(packageId, request, finalView, tableName);
            logger.info("Successfully recorded package tracking information");

            // Log a summary of what was created
            logSummary(packageId, request, finalView, tableName, masterViewsColumns.size());

            return new CreatePackageResponse(packageId, OK_STATUS, "Package created successfully");

        } catch (ViewNotFoundException | InvalidParameterException e) {
            // Handle validation errors with a user-friendly error message
            logger.error("Validation error during package creation: {}", e.getMessage());
            return new CreatePackageResponse(null, "Error", e.getMessage());
        } catch (Exception e) {
            throw new PackageCreationException("Failed to create package: " + e.getMessage(), e);
        }
    }

    private String generateTableName(String packageName) {
        // Replace replaceAll with replace for better performance
        String sanitizedPackageName = packageName.replace(INVALID_CHAR_PATTERN, "_").toLowerCase();

        // If package name is too long, take only the first part
        if (sanitizedPackageName.length() > 20) {
            sanitizedPackageName = sanitizedPackageName.substring(0, 20);
        }

        String tableName = "master_metadata_" + sanitizedPackageName;

        // Ensure table name doesn't exceed database limits (typically 63 chars for PostgreSQL)
        if (tableName.length() > 60) {
            tableName = tableName.substring(0, 60);
        }

        return tableName;
    }

    private Map<String, ColumnMeta> collectColumns(CreatePackageRequest request, Map<String, ColumnMeta> masterViewsColumns) {
        List<String> allViews = collectViewsWithParentHierarchy(request.getMasterViews());
        Set<String> masterViewsSet = new HashSet<>(request.getMasterViews());
        Map<String, ColumnMeta> uniqueColumns = new LinkedHashMap<>();

        for (String view : allViews) {
            List<ColumnMeta> columns = fetchColumns(view);
            boolean isMasterView = masterViewsSet.contains(view);

            for (ColumnMeta col : columns) {
                uniqueColumns.putIfAbsent(col.getColumnName(), col);
                if (isMasterView) {
                    masterViewsColumns.putIfAbsent(col.getColumnName(), col);
                }
            }
        }

        return uniqueColumns;
    }

    private void addCustomFields(CreatePackageRequest request, Map<String, ColumnMeta> masterViewsColumns, Map<String, ColumnMeta> uniqueColumns) {
        if (request.getCustomFields() == null || request.getCustomFields().isEmpty()) {
            return;
        }
        for (CreatePackageRequest.CustomField field : request.getCustomFields()) {
            ColumnMeta customColumn = new ColumnMeta(field.getFieldName(), field.getDataType());
            // Always add custom fields, even if column names already exist
            uniqueColumns.put(field.getFieldName(), customColumn);
            masterViewsColumns.put(field.getFieldName(), customColumn);
            logger.info("Added custom field: {} with type {}", field.getFieldName(), field.getDataType());
        }
    }

    /**
     * Generates a series of cross-join views based on the provided list of views
     *
     * @param allViews The list of views to process for cross-joining
     * @return The name of the final cross-join view
     * @throws PackageCreationException if view creation fails at any point
     */
    private String generateCrossJoinViews(List<String> allViews) {
        if (allViews == null || allViews.isEmpty()) {
            throw new InvalidParameterException("views", "No views provided for cross-join operation");
        }

        // Keep track of temporary views created during this process
        List<String> createdViews = new ArrayList<>();

        Set<String> processedViews = new HashSet<>();
        String previousView = allViews.get(0);
        processedViews.add(previousView);
        String resultView = null;

        try {
            for (int i = 1; i < allViews.size(); i++) {
                String currentView = allViews.get(i);
                if (processedViews.contains(currentView)) {
                    logger.debug("Skipping already processed view: {}", currentView);
                    continue;
                }

                processedViews.add(currentView);
                resultView = processCrossJoin(previousView, currentView);

                // Keep track of created temporary views for rollback if needed
                createdViews.add(resultView);
                previousView = resultView;
            }
            return resultView;
        } catch (Exception e) {
            // If anything fails, attempt to clean up any views we've created so far
            if (!createdViews.isEmpty()) {
                logger.warn("Cross-join view creation failed. Attempting to clean up {} temporary views",
                        createdViews.size());

                cleanupTemporaryViews(createdViews);
            }

            // Re-throw the exception to propagate it up
            throw new PackageCreationException("Failed to generate cross-join views: " + e.getMessage(), e);
        }
    }

    /**
     * Attempts to clean up temporary views created during the cross-join process
     * This is a best-effort cleanup that will not throw exceptions
     *
     * @param viewNames List of view names to drop
     */
    private void cleanupTemporaryViews(List<String> viewNames) {
        if (viewNames == null || viewNames.isEmpty()) {
            return;
        }

        for (String viewName : viewNames) {
            try {
                logger.debug("Cleaning up temporary view: {}", viewName);

                // Use a parameterized approach with Spring JdbcTemplate's execute method
                // that takes a PreparedStatementCallback to avoid SQL injection
                jdbcTemplate.execute(
                        "DROP VIEW IF EXISTS ?::regclass",
                        (org.springframework.jdbc.core.PreparedStatementCallback<Void>) ps -> {
                            ps.setString(1, viewName);
                            ps.execute();
                            return null;
                        }
                );
            } catch (Exception e) {
                // Log but continue with other views - this is just best-effort cleanup
                logger.warn("Failed to clean up temporary view {}: {}", viewName, e.getMessage());
            }
        }
    }

    /**
     * Processes a cross join between two views
     *
     * @param previousView The left view to join
     * @param currentView The right view to join
     * @return The name of the created cross-join view
     * @throws PackageCreationException if view creation fails
     * @throws InvalidParameterException if the view already exists
     */
    private String processCrossJoin(String previousView, String currentView) {
        // Log the views being joined
        logger.info("Creating cross-join between views:");
        logger.info("  - Left view:  {}", previousView);
        logger.info("  - Right view: {}", currentView);

        // Generate a semantically meaningful name for the new view
        String resultView = generateUniqueViewName(previousView, currentView);

        // Validate view name length for API requirements (2-50 characters)
        if (resultView.length() < 2 || resultView.length() > 50) {
            logger.warn("Generated view name '{}' has invalid length: {}. API requires 2-50 characters.",
                    resultView, resultView.length());
            // Generate a fallback name if needed
            resultView = XJOIN_PREFIX + UUID.randomUUID().toString().substring(0, 8);
            logger.info("Using fallback view name: {} (length: {})", resultView, resultView.length());
        }

        // Check if the view already exists
        logger.info("Validating that view '{}' does not already exist", resultView);
        if (viewExists(resultView)) {
            String errorMsg = String.format("View '%s' already exists. Cannot create duplicate view.", resultView);
            logger.error(errorMsg);
            throw new PackageCreationException(errorMsg, "DUPLICATE_VIEW");
        }

        // Generate the cross-join query
        List<String> leftColumns = fetchColumnNames(previousView);
        List<String> rightColumns = fetchColumnNames(currentView);

        logger.info("Left view has {} columns, right view has {} columns",
                leftColumns.size(), rightColumns.size());

        Query query = createCrossJoinQuery(previousView, currentView, leftColumns, rightColumns);
        logQueryAsJson(query);

        // Create the view in the database
        CreateViewRequest createReq = buildCreateViewRequest(resultView, query);
        logger.info("Creating cross-join view: '{}' (length: {})", resultView, resultView.length());
        CreateViewResponse resp = createViewClient.createView(createReq);

        if (!OK_STATUS.equalsIgnoreCase(resp.getStatus())) {
            throw new PackageCreationException("Failed to create view: " + resp.getMessage(), "VIEW_CREATION_FAILED");
        }
        return resultView;
    }

    private void logQueryAsJson(Query query) {
        if (!logger.isDebugEnabled()) {
            return;
        }
        try {
            logger.debug("Query JSON: {}", objectMapper.writeValueAsString(query));
        } catch (JsonProcessingException e) {
            logger.error("Failed to serialize query: {}", e.getMessage(), e);
        }
    }

    /**
     * Builds a CreateViewRequest with validated view name
     *
     * @param viewName The name of the view to create
     * @param query The query to use for the view
     * @return A configured CreateViewRequest
     * @throws InvalidParameterException if view name doesn't meet requirements or view already exists
     */
    private CreateViewRequest buildCreateViewRequest(String viewName, Query query) {
        // Validate view name length for API requirements
        if (viewName == null || viewName.length() < 2 || viewName.length() > 50) {
            String message = String.format(
                    "View name '%s' has invalid length: %d. API requires 2-50 characters.",
                    viewName, viewName != null ? viewName.length() : 0);
            logger.error(message);
            throw new InvalidParameterException("viewName", message);
        }

        // Double-check that the view doesn't already exist
        // This is a redundant safety check since we also check in processCrossJoin
        if (viewExists(viewName)) {
            String message = String.format("View '%s' already exists. Cannot create duplicate view.", viewName);
            logger.error(message);
            throw new InvalidParameterException("viewName", message);
        }

        // Extract meaningful parts for the description
        String leftPart = UNKNOWN;
        String rightPart = UNKNOWN;

        if (query.getTables() != null && query.getTables().size() >= 2) {
            leftPart = extractMeaningfulPart(query.getTables().get(0));
            rightPart = extractMeaningfulPart(query.getTables().get(1));
        }

        CreateViewRequest createReq = new CreateViewRequest();
        createReq.setId(UUID.randomUUID().toString());
        createReq.setName(viewName);
        createReq.setDescription("Cross-join of " + leftPart + " with " + rightPart + " for package creation");
        createReq.setViewName(viewName);
        createReq.setQuery(query);
        createReq.setSqlQuery("");
        createReq.setGroups(new String[0]);
        createReq.setUserSql(true);
        return createReq;
    }

    /**
     * Verifies that the current transaction is in a valid state
     * @throws DatabaseOperationException if transaction is in an aborted state
     */
    private void verifyTransactionState() {
        try {
            // Execute a simple query to check transaction state
            String sql = loadSql("verify_transaction_state.sql");
            jdbcTemplate.queryForObject(sql, Integer.class);
        } catch (Exception e) {
            if (e.getMessage() != null && e.getMessage().contains("current transaction is aborted")) {
                logger.error("Transaction is in an aborted state: {}", e.getMessage());
                throw new DatabaseOperationException(
                        "Cannot continue because a previous database operation failed. " +
                                "The transaction is in an aborted state.", e);
            }
            // If it's some other error, we'll just let it propagate
            throw e;
        }
    }

    /**
     * Creates the final table for package metadata with the specified columns
     * @param tableName Name of the table to create
     * @param masterViewsColumns Columns to include in the table
     * @throws DatabaseOperationException if table creation fails
     */
    private void createFinalTable(String tableName, Map<String, ColumnMeta> masterViewsColumns) {
        // First verify transaction state
        verifyTransactionState();

        // Generate and execute SQL to create the table
        String createTableSql = generateCreateTableSql(tableName, new ArrayList<>(masterViewsColumns.values()));
        try {
            jdbcTemplate.execute(createTableSql);
            logger.info("Successfully created table: {}", tableName);
        } catch (Exception e) {
            throw new DatabaseOperationException("Failed to create final table: " + e.getMessage(), e);
        }
    }

    /**
     * Inserts package tracking information into the database
     * This method fetches the actual PostgreSQL OID for views and tables
     *
     * @param packageId The unique ID for the package
     * @param request The original request that created the package
     * @param viewName The name of the view (used to lookup the view_id)
     * @param tableName The name of the table (used to lookup the table_id)
     * @throws DatabaseOperationException If database operations fail
     */
    private void insertTrackingInfo(String packageId, CreatePackageRequest request, String viewName, String tableName)  {
        String viewId;
        String tableId;

        try {
            verifyTransactionState();

            // Fetch IDs using the helper method
            viewId = fetchOidFromPgClass(viewName, 'v', "view");
            tableId = fetchOidFromPgClass(tableName, 'r', "table");

            String finalViewId = (viewId != null) ? viewId : viewName;
            String finalTableId = (tableId != null) ? tableId : tableName;

            String requestJson = serializeRequestToJson(request);

            // Create SQL for insertion - using named parameters
            String insertSql =
                    loadSql("insert_package_tracking.sql");
            logger.info("Inserting package tracking information: packageId={}, viewId={}, tableId={}",
                    packageId, finalViewId, finalTableId);

            // Use standard JDBC update with positional parameters
            int rowsAffected = jdbcTemplate.update(insertSql,
                    packageId,
                    request.getPackageName(),
                    finalViewId,
                    finalTableId,
                    requestJson
            );

            if (rowsAffected != 1) {
                logger.warn("Expected to insert 1 row for package tracking, but inserted {} rows", rowsAffected);
            } else {
                logger.info("Successfully inserted tracking information for package: {}", packageId);
            }
        } catch (Exception e) {
            if (e.getMessage() != null && e.getMessage().contains("current transaction is aborted")) {
                logger.error("Cannot insert tracking info because the transaction was previously aborted: {}", e.getMessage());
                throw new DatabaseOperationException(
                        "Transaction already aborted: A previous database operation failed, causing the entire transaction to fail", e);
            } else {
                logger.error("Failed to insert tracking information: {}", e.getMessage());
                throw new DatabaseOperationException("Failed to insert tracking information: " + e.getMessage(), e);
            }
        }
    }

    private String serializeRequestToJson(CreatePackageRequest request) {
        try {
            return objectMapper.writeValueAsString(request);
        } catch (JsonProcessingException e) {
            logger.error("Failed to serialize request to JSON: {}", e.getMessage());
            return "{\"error\":\"Failed to serialize request\"}";
        }
    }

    private String fetchOidFromPgClass(String objectName, char relKind, String objectType) {
        String oid = null;
        String sql = loadSql("fetch_oid_from_pg_class.sql");

        logger.info("Fetching PostgreSQL OID for {} name: {}", objectType, objectName);

        try {
            oid = jdbcTemplate.queryForObject(sql, String.class, objectName, String.valueOf(relKind));
            logger.info("Found PostgreSQL OID for {}: {} = {}", objectType, objectName, oid);
        } catch (Exception e) {
            logger.warn("Could not find PostgreSQL OID for {}: {}. Error: {}", objectType, objectName, e.getMessage());
            oid = objectName; // Fallback to name if not found
            logger.info("Using {} name as ID: {}", objectType, oid);
        }

        return oid;
    }



    private void logSummary(String packageId, CreatePackageRequest request, String finalView, String tableName, int columnCount) {
        logger.info("=== PACKAGE CREATION COMPLETED SUCCESSFULLY ===");
        logger.info("[SUMMARY] Package ID: {}", packageId);
        logger.info("[SUMMARY] Package Name: {}", request.getPackageName());
        logger.info("[SUMMARY] Master Views: {}", request.getMasterViews().size());
        logger.info("[SUMMARY] Final View: {}", finalView);
        logger.info("[SUMMARY] Table Name: {}", tableName);
        logger.info("[SUMMARY] Columns in Final Table: {} (from master views + custom fields)", columnCount);
    }


    /**
     * Collects all views including their parent hierarchy views
     *
     * @param masterViews The list of master view names to process
     * @return A complete list of views including master views and their parent hierarchies
     */
    private List<String> collectViewsWithParentHierarchy(List<String> masterViews) {
        List<String> allViews = new ArrayList<>();

        for (String master : masterViews) {
            allViews.add(master); // include the selected master itself

            HierarchyResponse hierarchy = masterHierarchyService.getParentHierarchy(master);

            if (hierarchy == null || hierarchy.getParentHierarchy() == null || hierarchy.getParentHierarchy().isEmpty()) {
                throw new InvalidParameterException(master, "Selected master view has no parent hierarchy.");
            }

            Set<String> parents = new LinkedHashSet<>();
            collectParentsRecursively(hierarchy.getParentHierarchy(), parents);

            allViews.addAll(parents);
        }

        return allViews;
    }

    /**
     * Recursively flattens a hierarchy of parent nodes into a set of master names
     *
     * @param nodes List of parent nodes to flatten
     * @return Set of master names from the hierarchy
     */
    private void collectParentsRecursively(List<HierarchyResponse.ParentNode> nodes, Set<String> result) {
        if (nodes == null || nodes.isEmpty()) return;

        for (HierarchyResponse.ParentNode node : nodes) {
            result.add(node.getMasterName()); // add this parent
            collectParentsRecursively(node.getParentHierarchy(), result); // traverse higher-level parents
        }
    }

    /**
     * Fetches column metadata for a specific view or table
     *
     * @param viewName Name of the view or table
     * @return List of ColumnMeta objects with column name and data type
     * @throws DatabaseOperationException if database query fails
     */
    private List<ColumnMeta> fetchColumns(String viewName) {
        try {
            logger.debug("Executing column metadata query for view: {}", viewName);
            final String sql =
                    loadSql("select_table_columns.sql");

            List<ColumnMeta> results = jdbcTemplate.query(
                    sql,
                    (rs, rowNum) -> new ColumnMeta(rs.getString("column_name"), rs.getString("data_type")),
                    viewName
            );

            logger.debug("Query completed for view: {} | Columns retrieved: {}", viewName, results.size());
            return results;
        } catch (Exception e) {
            throw new DatabaseOperationException("Failed to fetch columns for view: " + viewName, e);
        }
    }

    /**
     * Creates the package_tracking table if it doesn't already exist.
     * This table stores metadata about created packages.
     *
     * @throws DatabaseOperationException if table creation fails
     */
    private void createPackageTrackingTable() {
        try {
            String createTableSql = loadSql("create_package_tracking_table.sql");
            jdbcTemplate.execute(createTableSql);
            logger.debug("Package tracking table created or verified");
        } catch (Exception e) {
            throw new DatabaseOperationException("Create tracking table", e);
        }
    }

    /**
     * Generates SQL statement for creating a table with the specified columns
     *
     * @param tableName the name of the table to create
     * @param columns the list of columns to include
     * @return SQL statement for creating the table
     * @throws InvalidParameterException if the columns list is null or empty
     */
    private String generateCreateTableSql(String tableName, List<ColumnMeta> columns) {
        if (columns == null || columns.isEmpty()) {
            throw new InvalidParameterException("columns", "Cannot create table with no columns");
        }

        // Using StringBuilder for SQL statement construction
        StringBuilder sqlBuilder = new StringBuilder();
        sqlBuilder.append("CREATE TABLE ")
                .append(tableName)
                .append(" (");

        // Process each column definition
        List<String> columnDefs = new ArrayList<>(columns.size());
        for (ColumnMeta column : columns) {
            columnDefs.add(column.getColumnName() + " " + column.getDataType());
        }

        // Join column definitions with commas
        sqlBuilder.append(String.join(", ", columnDefs))
                .append(");");

        return sqlBuilder.toString();
    }

    /**
     * Generates a unique name for a cross-join view based on the input view names,
     * creating a meaningful descriptive name that indicates the relationship
     *
     * @param left The left view name
     * @param right The right view name
     * @return A unique descriptive view name for the cross-join result
     */
    private String generateUniqueViewName(String left, String right) {
        // Extract meaningful parts from both view names
        String leftPart = extractMeaningfulPart(left);
        String rightPart = extractMeaningfulPart(right);

        // Create a descriptive name indicating a cross-join relationship
        String baseViewName = XJOIN_PREFIX + leftPart + "_with_" + rightPart;

        // Ensure we only have valid characters for database identifiers
        baseViewName = baseViewName.replaceAll(INVALID_CHAR_PATTERN, "_");

        // Get current counter for this base name and increment it for uniqueness
        int counter = viewNameCounters.getOrDefault(baseViewName, 0) + 1;
        viewNameCounters.put(baseViewName, counter);

        // Create final view name
        String finalViewName = formatFinalViewName(baseViewName, counter);

        logger.info("Generated descriptive view name: {} (length: {})", finalViewName, finalViewName.length());
        return finalViewName;
    }

    /**
     * Formats the final view name ensuring it meets length requirements and adds counter if needed
     *
     * @param baseViewName The base view name
     * @param counter The counter for uniqueness
     * @return The properly formatted view name
     */
    private String formatFinalViewName(String baseViewName, int counter) {
        // If base name is already too long for API requirements (50 chars max),
        // truncate it to leave room for counter suffix
        String finalViewName = baseViewName;
        if (baseViewName.length() > 45) {
            finalViewName = baseViewName.substring(0, 45);
        }

        // Add counter suffix for uniqueness if needed
        if (counter > 1) {
            finalViewName += "_" + counter;
        }

        // Final validation of length requirements (2-50 chars)
        if (finalViewName.length() < 2) {
            // Extremely unlikely but handle it anyway
            finalViewName = XJOIN_PREFIX + UUID.randomUUID().toString().substring(0, 8);
        } else if (finalViewName.length() > 50) {
            // Truncate to exactly 50 chars if still too long
            finalViewName = finalViewName.substring(0, 50);
        }

        return finalViewName;
    }

    /**
     * Extracts a meaningful part from a view name for use in constructing a descriptive
     * cross-join view name. Handles previously joined views intelligently.
     *
     * @param viewName The view name to extract from
     * @return A meaningful part suitable for inclusion in a cross-join name
     */
    private String extractMeaningfulPart(String viewName) {
        if (viewName == null) {
            return UNKNOWN;
        }

        // Handle cross-joined views
        if (viewName.startsWith(XJOIN_PREFIX)) {
            return extractFromCrossJoinedView(viewName);
        }

        // Handle legacy joined_ prefix
        if (viewName.startsWith(JOINED_PREFIX)) {
            return extractFromJoinedView(viewName);
        }

        // Remove common prefixes from regular view names
        String cleanedName = removeCommonPrefixes(viewName);

        // If short enough, return as is
        if (cleanedName.length() <= 15) {
            return cleanedName;
        }

        // Try to extract meaningful part based on underscores
        if (cleanedName.contains("_")) {
            return extractMeaningfulPartFromUnderscores(cleanedName);
        }

        // Try to extract meaningful part from camelCase or PascalCase
        if (containsCamelCasePattern(cleanedName)) {
            return extractMeaningfulPartFromCamelCase(cleanedName);
        }

        // Default fallback: truncate to 15 characters
        return cleanedName.substring(0, 15);
    }

    private String extractFromCrossJoinedView(String viewName) {
        String[] parts = viewName.split("_with_");
        if (parts.length > 1) {
            return parts[parts.length - 1].replaceAll("_\\d+$", "");
        }
        return viewName.substring(XJOIN_PREFIX.length());
    }

    private String extractFromJoinedView(String viewName) {
        String[] parts = viewName.split(JOINED_PREFIX, 2);
        if (parts.length > 1) {
            String[] segments = parts[1].split("_");
            if (segments.length > 0) {
                return segments[segments.length - 1];
            } else {
                return parts[1];
            }
        }
        return viewName;
    }

    private String removeCommonPrefixes(String viewName) {
        String[] commonPrefixes = {"view_", "v_", "tbl_", "table_"};
        for (String prefix : commonPrefixes) {
            if (viewName.startsWith(prefix)) {
                return viewName.substring(prefix.length());
            }
        }
        return viewName;
    }

    private String extractMeaningfulPartFromUnderscores(String cleanedName) {
        String[] parts = cleanedName.split("_");
        String firstPart = parts[0];
        if (firstPart.length() > 2) {
            return firstPart;
        }
        if (parts.length > 1) {
            return parts[1];
        }
        return cleanedName.substring(0, 15);
    }

    private boolean containsCamelCasePattern(String str) {
        if (str == null || str.length() < 2) return false;

        for (int i = 0; i < str.length() - 1; i++) {
            if (Character.isLowerCase(str.charAt(i)) && Character.isUpperCase(str.charAt(i + 1))) {
                return true;
            }
        }
        return false;
    }

    private String extractMeaningfulPartFromCamelCase(String cleanedName) {
        String snakeCase = cleanedName.replaceAll("([a-z])([A-Z])", "$1_$2").toLowerCase();
        String[] parts = snakeCase.split("_");
        String firstPart = parts[0];
        if (firstPart.length() > 2) {
            return firstPart;
        }
        if (parts.length > 1) {
            return parts[1];
        }
        return cleanedName.substring(0, 15);
    }

    /**
     * Finds a common column between two tables that can be used for cross-join
     *
     * @param leftColumns List of column names from the left table
     * @param rightColumns List of column names from the right table
     * @return A common column name or null if none found
     */
    /**
     * Create a cross join query between two views
     */
    private Query createCrossJoinQuery(String leftView, String rightView,
                                       List<String> leftColumnNames, List<String> rightColumnNames) {
        Query query = new Query();

        // Set the tables to be joined
        query.setTables(Arrays.asList(leftView, rightView));

        // Add options with distinct = true
        Query.Options options = new Query.Options();
        options.setDistinct(true);
        Query.Options.Top top = new Query.Options.Top();
        top.setValue(0);
        top.setPercent(false);
        options.setTop(top);
        query.setOptions(options);

        // Set up search filter
        Query.SearchFilter searchFilter = new Query.SearchFilter();
        searchFilter.setConditionOperator(0);
        searchFilter.setFilters(new ArrayList<>());
        query.setSearchFilter(searchFilter);

        // Create the CROSSJOIN with structured join definition
        Query.Join crossJoin = new Query.Join();
        crossJoin.setJoinType("CROSSJOIN");

        // Find a common column for the join if possible
        String commonColumn = findCommonColumn(leftColumnNames, rightColumnNames);
        if (commonColumn == null && !leftColumnNames.isEmpty() && !rightColumnNames.isEmpty()) {
            // If no common column, just use the first column from each table
            logger.warn("No common column found between views. Using first available columns.");
        }

        // Left column configuration
        Query.Column leftColumn = new Query.Column();
        leftColumn.setDboName(leftView);
        leftColumn.setColumnName(commonColumn != null ? commonColumn : leftColumnNames.get(0));
        leftColumn.setDataType(VARCHAR);
        leftColumn.setAliasName(leftColumn.getColumnName());
        leftColumn.setOutput(false);
        leftColumn.setAggregateFunction("");
        leftColumn.setGroupBy(true);

        // Right column configuration
        Query.Column rightColumn = new Query.Column();
        rightColumn.setDboName(rightView);
        rightColumn.setColumnName(commonColumn != null ? commonColumn : rightColumnNames.get(0));
        rightColumn.setDataType(VARCHAR);
        rightColumn.setAliasName(rightColumn.getColumnName());
        rightColumn.setOutput(false);
        rightColumn.setAggregateFunction("");
        rightColumn.setGroupBy(true);

        // Set the join columns
        crossJoin.setLeftColumn(leftColumn);
        crossJoin.setCriteria(""); // Empty criteria for CROSSJOIN
        crossJoin.setRightColumn(rightColumn);

        // Set the join in the query
        query.setJoins(Collections.singletonList(crossJoin));
        query.setOrderBy(new ArrayList<>());

        // Create output columns list from all available columns in both views
        List<Query.Column> queryColumns = new ArrayList<>();
        int columnIndex = 1;

        // Process column data from both views
        Map<String, ColumnMeta> allViewsColumns = new HashMap<>();

        // Get column metadata for both views
        logger.debug("Analyzing columns for view: {}", leftView);
        List<ColumnMeta> leftColumns = fetchColumns(leftView);

        // If this is a cross-join view from previous iteration, it will have columns from multiple sources
        boolean isPreviousViewCrossJoin = leftView.startsWith(JOINED_PREFIX) || leftView.startsWith(XJOIN_PREFIX);

        if (isPreviousViewCrossJoin) {
            logger.info("Previous view is a combined view result. Processing all its columns.");
        }

        for (ColumnMeta col : leftColumns) {
            allViewsColumns.put(col.getColumnName() + "_" + leftView, col);
        }

        // Process the right view columns
        logger.debug("Analyzing columns for view: {}", rightView);
        List<ColumnMeta> rightColumns = fetchColumns(rightView);
        for (ColumnMeta col : rightColumns) {
            allViewsColumns.put(col.getColumnName() + "_" + rightView, col);
        }

        // Add columns from the left view
        for (String colName : leftColumnNames) {
            Query.Column qc = createQueryColumn(leftView, colName, allViewsColumns, columnIndex++);
            queryColumns.add(qc);

            String viewType = leftView.startsWith(JOINED_PREFIX) || leftView.startsWith(XJOIN_PREFIX) ? "combined view" : "view";
            logger.debug("Added column: {} from {} {}", colName, viewType, leftView);
        }

        // Add columns from the right view (avoid duplicates)
        for (String colName : rightColumnNames) {
            // Skip columns that already exist in the result (from the left table)
            if (leftColumnNames.contains(colName)) {
                logger.debug("Skipping duplicate column: {} from {}", colName, rightView);
                continue;
            }

            Query.Column qc = createQueryColumn(rightView, colName, allViewsColumns, columnIndex++);
            queryColumns.add(qc);
            logger.debug("Added column: {} from {}", colName, rightView);
        }

        // Set the columns in the query
        query.setColumns(queryColumns);

        return query;
    }

    /**
     * Helper method to create a query column with default settings
     *
     * @param viewName Name of the view containing the column
     * @param columnName Name of the column
     * @param allViewsColumns Map of all columns metadata
     * @param index Sequential index of the column in the result
     * @return Configured Query.Column object
     */
    private Query.Column createQueryColumn(String viewName, String columnName,
                                           Map<String, ColumnMeta> allViewsColumns, int index) {
        Query.Column qc = new Query.Column();

        // Basic column properties
        qc.setDboName(viewName);
        qc.setColumnName(columnName);
        qc.setAliasName(columnName);
        qc.setIndex(index);

        // Determine the data type
        String key = columnName + "_" + viewName;
        String dataType = allViewsColumns.containsKey(key)
                ? allViewsColumns.get(key).getDataType().toUpperCase()
                : VARCHAR;
        qc.setDataType(dataType);

        // Default configuration options
        qc.setOutput(true);
        qc.setAggregateFunction("");
        qc.setGroupBy(false);
        qc.setEditable(false);

        return qc;
    }

    /**
     * Finds a common column between two tables that can be used for cross-join
     *
     * @param leftColumns List of column names from the left table
     * @param rightColumns List of column names from the right table
     * @return A common column name or null if none found
     */
    private String findCommonColumn(List<String> leftColumns, List<String> rightColumns) {
        // Validate input lists
        if (leftColumns == null || rightColumns == null) {
            logger.debug("One or both column lists are null");
            return null;
        }

        if (leftColumns.isEmpty() || rightColumns.isEmpty()) {
            logger.debug("One or both column lists are empty");
            return null;
        }

        // Create a set from the right columns for faster lookups
        Set<String> rightColumnsSet = new HashSet<>(rightColumns);

        // Find first common column
        for (String leftCol : leftColumns) {
            if (rightColumnsSet.contains(leftCol)) {
                logger.debug("Found common column: {}", leftCol);
                return leftCol;
            }
        }

        logger.debug("No common column found between the views");
        return null;
    }

    /**
     * Fetches the column names for a specific view
     *
     * @param viewName The name of the view
     * @return A list of column names
     */
    private List<String> fetchColumnNames(String viewName) {
        logger.debug("Fetching column names for view: {}", viewName);
        String sql = loadSql("fetch_column_names.sql");
        try {
            List<String> results = jdbcTemplate.queryForList(sql, String.class, viewName);
            logger.debug("Column names for {}: {}", viewName, results);
            return results;
        } catch (Exception e) {
            throw new DatabaseOperationException(
                    "Error fetching column names for view: " + viewName, e
            );
        }
    }
    private String loadSql(String filename) {
        try {
            Resource resource = resourceLoader.getResource("classpath:sql/" + filename);
            try (InputStream is = resource.getInputStream()) {
                return new String(is.readAllBytes(), StandardCharsets.UTF_8);
            }
        } catch (Exception e) {
            throw new SqlFileLoadingException("Failed to load SQL file: " + filename, e);
        }
    }

    /**
     * Retrieves all packages from the package_tracking table where deleted = false.
     * <p>
     * This method loads the SQL query from get_all_packages.sql and executes it using JdbcTemplate.
     * Only packages that are not marked as deleted are returned.
     *
     * @return List of PackageDetailsResponse containing details of all non-deleted packages
     * @throws DatabaseOperationException if the query fails
     */
    public List<PackageDetailsResponse> getAllPackages() {
        String sql = loadSql("get_all_packages.sql");
        try {
            return jdbcTemplate.query(sql, (rs, rowNum) -> {
                PackageDetailsResponse dto = new PackageDetailsResponse();
                dto.setPackageId(rs.getString("package_id"));
                dto.setPackageName(rs.getString("package_name"));
                dto.setViewId(rs.getString("view_id"));
                dto.setTableId(rs.getString("table_id"));
                dto.setInputData(rs.getString("input_data"));
                dto.setDeleted(rs.getBoolean("deleted"));
                return dto;
            });
        } catch (Exception e) {
            throw new DatabaseOperationException("Failed to fetch all packages. SQL: " + sql, e);
        }
    }

    /**
     * Soft deletes a package by setting deleted=true for the given packageId.
     * Logs the deletion activity and throws clear errors if the package does not exist or is already deleted.
     * @param packageId the ID of the package to delete
     */
    @Transactional(rollbackFor = {Exception.class})
    public void softDeletePackage(String packageId) {
        if (packageId == null || packageId.trim().isEmpty()) {
            throw new InvalidParameterException("packageId", "Package ID cannot be empty");
        }
        // Check if package exists and is not already deleted
        String checkSql = loadSql("check_package_deleted.sql");
        Boolean deleted;
        try {
            deleted = jdbcTemplate.queryForObject(checkSql, Boolean.class, packageId);
        } catch (Exception e) {
            logger.warn("Attempted to delete non-existent package: {}", packageId);
            throw new ResourceNotFoundException("Package not found for ID: " + packageId);
        }
        if (Boolean.TRUE.equals(deleted)) {
            logger.info("Package {} is already marked as deleted.", packageId);
            throw new InvalidOperationException("Package is already deleted.");
        }
        // Perform soft delete
        String sql = loadSql("update_package_deleted.sql");
        int updated = jdbcTemplate.update(sql, packageId);
        if (updated == 1) {
            logger.info("Soft deleted package with ID: {}", packageId);
        } else {
            logger.error("Failed to soft delete package with ID: {}", packageId);
            throw new DatabaseOperationException("Soft delete", "Failed to soft delete package with ID: " + packageId);
        }
    }
}
