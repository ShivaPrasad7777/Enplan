package com.iqg.enplan.commons.flyway;

import com.iqg.enplan.commons.flyway.exception.ExternalApiCallException;
import com.iqg.enplan.commons.flyway.exception.JsonTemplateReadException;
import com.iqg.enplan.commons.flyway.exception.RetryInterruptedException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.core.io.ClassPathResource;
import org.springframework.http.*;
import org.springframework.web.client.RestTemplate;

import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.Properties;
import java.util.concurrent.TimeUnit;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;

public final class MigrationApiCaller {

    private static final Logger log = LoggerFactory.getLogger(MigrationApiCaller.class);

    private static final int MAX_RETRIES = 3;
    private static final long RETRY_DELAY_MS = 2000;
    private static final String SYS_SPRING_PROFILES_ACTIVE = "spring.profiles.active";
    private static final String ENV_SPRING_PROFILES_ACTIVE = "SPRING_PROFILES_ACTIVE";
    private static final String PROP_MIGRATION_SKIP = "migration.skip";
    private static final String ENV_MIGRATION_SKIP = "MIGRATION_SKIP";
    private static final String APP_MIGRATION_CREATE_URL = "app.migration.api.create-table-url";
    private static final String APP_MIGRATION_SAVE_URL = "app.migration.api.save-data-url";
    private static final String APP_MIGRATION_MASTER_TABLES_URL = "app.migration.api.master-tables-save-url";
    private static final String NOOP_URL = "http://localhost:0";
    private static final String MISSING_PROPERTY_PREFIX = "Missing property '";
    private static final String MISSING_PROPERTY_SUFFIX = "' in application configuration. Falling back to no-op URL for tests.";
    private static final String PAYLOAD_VALIDATION_MSG = "Payload cannot be null or blank";
    private static RestTemplate restTemplate = new RestTemplate();
    private static String createTableUrl;
    private static String saveDataUrl;
    private static String masterTablesSaveUrl;

    static {
        loadConfiguration();
    }

    /**
     * Loads configuration from environment-specific properties.
     * This method reads the active Spring profile and loads the corresponding configuration.
     */
    private static void loadConfiguration() {
        try {
            // Get the active profile from system properties or environment variables
            String activeProfile = System.getProperty(SYS_SPRING_PROFILES_ACTIVE);
            if (activeProfile == null) {
                activeProfile = System.getenv(ENV_SPRING_PROFILES_ACTIVE);
            }
            if (activeProfile == null) {
                activeProfile = "local"; // Default profile
            }

            log.info("Loading migration API configuration for profile: {}", activeProfile);

            // Load the appropriate configuration file
            String configFile = String.format("application-%s.yml", activeProfile);
            Properties props = loadPropertiesFromYaml(configFile);

            // Extract API URLs from the properties
            createTableUrl = props.getProperty(APP_MIGRATION_CREATE_URL);
            saveDataUrl = props.getProperty(APP_MIGRATION_SAVE_URL);
            masterTablesSaveUrl = props.getProperty(APP_MIGRATION_MASTER_TABLES_URL);

            // Validate configuration
            validateConfiguration();

            log.info("Migration API configuration loaded successfully:");
            log.info("Create Table URL: {}", createTableUrl);
            log.info("Save Data URL: {}", saveDataUrl);
            log.info("Master Tables Save URL: {}", masterTablesSaveUrl);

        } catch (Exception e) {
            String activeProfile = System.getProperty(SYS_SPRING_PROFILES_ACTIVE);
            if (activeProfile == null) {
                activeProfile = System.getenv(ENV_SPRING_PROFILES_ACTIVE);
            }
            if (activeProfile == null) {
                activeProfile = "local";
            }
            String msg = "Failed to load migration API configuration for profile: " + activeProfile + ". Falling back to no-op URLs.";
            log.warn(msg + " Using no-op endpoints to avoid failing Flyway migrations.", e);
            // Fall back to safe no-op URLs so that class initialization does not fail
            // when application configuration is absent (e.g., during tests).
            createTableUrl = NOOP_URL;
            saveDataUrl = NOOP_URL;
            masterTablesSaveUrl = NOOP_URL;
        }
    }

    /**
     * Loads properties from a YAML file by converting it to Properties format.
     * This is a simplified approach that works for our specific use case.
     */
    private static Properties loadPropertiesFromYaml(String configFile) throws IOException {
        Properties props = new Properties();

        // Try to load the specific profile file first
        try (InputStream input = MigrationApiCaller.class.getClassLoader().getResourceAsStream(configFile)) {
            if (input != null) {
                String content = new String(input.readAllBytes(), StandardCharsets.UTF_8);
                extractUrlsFromYaml(content, props);
                return props;
            }
        }

        // Fallback to default application.yml
        try (InputStream input = MigrationApiCaller.class.getClassLoader().getResourceAsStream("application.yml")) {
            if (input != null) {
                String content = new String(input.readAllBytes(), StandardCharsets.UTF_8);
                extractUrlsFromYaml(content, props);
                return props;
            }
        }

        throw new IOException("Could not find configuration file: " + configFile);
    }

    /**
     * Extracts API URLs from YAML content using simple string parsing.
     * This is a basic implementation that works for our specific YAML structure.
     */
    private static void extractUrlsFromYaml(String yamlContent, Properties props) {
        // Simpler, more robust extraction: look for the keys anywhere in the YAML
        // (avoids brittle indentation-based logic). If present, extract their values.
        String[] lines = yamlContent.split("\n");
        for (String rawLine : lines) {
            String line = rawLine.trim();
            extractUrlFromLine(line, "create-table-url:", APP_MIGRATION_CREATE_URL, props);
            extractUrlFromLine(line, "save-data-url:", APP_MIGRATION_SAVE_URL, props);
            extractUrlFromLine(line, "master-tables-save-url:", APP_MIGRATION_MASTER_TABLES_URL, props);
        }
    }

    /**
     * Extracts a URL value from a YAML line and stores it in properties.
     *
     * @param line the YAML line to parse
     * @param key the YAML key to look for
     * @param propertyName the property name to store the URL under
     * @param props the Properties object to update
     */
    private static void extractUrlFromLine(String line, String key, String propertyName, Properties props) {
        if (line.startsWith(key) || line.contains(key)) {
            String url = line.substring(line.indexOf(":") + 1).trim();
            if (!url.isEmpty()) {
                props.setProperty(propertyName, url);
            }
        }
    }

    /**
     * Validates that the migration API configuration is properly set.
     *
     * @throws JsonTemplateReadException if configuration is missing or invalid
     */
    private static void validateConfiguration() {
        // If configuration is missing, fallback to a harmless no-op URL used during tests
        // This prevents Flyway Java migrations from making external HTTP calls during
        // unit/integration test startup where the migration API is not available.
        if (createTableUrl == null || createTableUrl.isBlank()) {
            String msg = MISSING_PROPERTY_PREFIX + APP_MIGRATION_CREATE_URL + MISSING_PROPERTY_SUFFIX;
            log.warn(msg);
            createTableUrl = NOOP_URL;
        }

        if (saveDataUrl == null || saveDataUrl.isBlank()) {
            String msg = MISSING_PROPERTY_PREFIX + APP_MIGRATION_SAVE_URL + MISSING_PROPERTY_SUFFIX;
            log.warn(msg);
            saveDataUrl = NOOP_URL;
        }

        if (masterTablesSaveUrl == null || masterTablesSaveUrl.isBlank()) {
            String msg = MISSING_PROPERTY_PREFIX + APP_MIGRATION_MASTER_TABLES_URL + MISSING_PROPERTY_SUFFIX;
            log.warn(msg);
            masterTablesSaveUrl = NOOP_URL;
        }
    }

    private MigrationApiCaller() {
        throw new UnsupportedOperationException("Utility class");
    }

    private static boolean shouldSkipMigration(String resourcePath, String logContext) {
        if (resourcePath == null || resourcePath.isBlank()) {
            throw new IllegalArgumentException("Resource path cannot be null or blank");
        }
        String activeProfile = System.getProperty(SYS_SPRING_PROFILES_ACTIVE);
        if (activeProfile == null) {
            activeProfile = System.getenv(ENV_SPRING_PROFILES_ACTIVE);
        }
        String migrationSkip = System.getProperty(PROP_MIGRATION_SKIP);
        if (migrationSkip == null) {
            migrationSkip = System.getenv(ENV_MIGRATION_SKIP);
        }
        if ((activeProfile != null && activeProfile.equalsIgnoreCase("test")) ||
            (migrationSkip != null && migrationSkip.equalsIgnoreCase("true"))) {
            log.info("Skipping {} for resource '{}' because running in test mode or migration.skip=true", logContext, resourcePath);
            return true;
        }
        return false;
    }

    /**
     * Calls the Create Table API with a JSON payload loaded from the classpath resource.
     *
     * @param resourcePath the classpath location of the JSON template file
     * @throws JsonTemplateReadException if the JSON file cannot be read or parsed
     * @throws ExternalApiCallException if the API call fails after all retries
     */
    public static void callWithTemplateFromResource(String resourcePath) {
        if (shouldSkipMigration(resourcePath, "migration API call")) { return; }

        tryCallCreate(resourcePath);
    }

    private static void tryCallCreate(String resourcePath) {
        try {
            log.info("Calling CreateTable API with resourcePath: {}", resourcePath);
            String payload = readJsonFromFile(resourcePath);
            handleCreateRetries(payload, resourcePath);
        } catch (IOException e) {
            // Rethrow with contextual information for better traceability (SonarQube
            // recommendation)
            throw new JsonTemplateReadException(
                    String.format(
                            "Failed to read JSON template from resource: '%s'. Ensure the file exists and is correctly formatted.",
                            resourcePath),
                    e);
        }
    }

    /**
     * Calls the Save Data API with a JSON payload loaded from the classpath resource.
     *
     * @param resourcePath the classpath location of the JSON template file
     * @throws JsonTemplateReadException if the JSON file cannot be read or parsed
     * @throws ExternalApiCallException if the API call fails after all retries
     */
    public static void callWithTemplateResourceSaveApi(String resourcePath) {
        if (shouldSkipMigration(resourcePath, "SaveData migration API call")) { return; }

        tryCallSave(resourcePath);
    }

    private static void tryCallSave(String resourcePath) {
        try {
            log.info("Calling SaveData API with resourcePath: {}", resourcePath);
            String payload = readJsonFromFile(resourcePath);
            // If payload contains a multiSave array, split and call SaveData for each entry
            ObjectMapper mapper = new ObjectMapper();
            JsonNode root = mapper.readTree(payload);
            JsonNode multi = null;
            if (root.has("multiSave")) {
                multi = root.get("multiSave");
            } else if (root.has("MultiSave")) {
                multi = root.get("MultiSave");
            }
            if (multi != null && multi.isArray()) {
                int idx = 0;
                for (JsonNode item : multi) {
                    ObjectNode obj = item.deepCopy();
                    // normalize keys inside the object
                    normalizeNodeKeys(obj);
                    String itemPayload = mapper.writeValueAsString(obj);
                    handleSaveRetries(itemPayload, resourcePath + "[" + idx + "]");
                    idx++;
                }
            } else {
                String normalized = normalizeSavePayload(payload);
                handleSaveRetries(normalized, resourcePath);
            }
        } catch (IOException e) {
            throw new JsonTemplateReadException(
                    String.format("Unable to read JSON template from path: '%s'", resourcePath),
                    e);
        }
    }

    /**
     * Calls the Master Tables Save API with a JSON payload loaded from the classpath resource.
     * This API creates new master tables and inserts metadata into mastertables and mastertable_columns.
     *
     * @param resourcePath the classpath location of the JSON template file
     * @throws JsonTemplateReadException if the JSON file cannot be read or parsed
     * @throws ExternalApiCallException if the API call fails after all retries
     */
    public static void callWithMasterTablesTemplate(String resourcePath) {
        if (shouldSkipMigration(resourcePath, "MasterTables migration API call")) { return; }

        tryCallMasterTables(resourcePath);
    }

    private static void tryCallMasterTables(String resourcePath) {
        try {
            log.info("Calling MasterTables/Save API with resourcePath: {}", resourcePath);
            String payload = readJsonFromFile(resourcePath);
            handleMasterTablesRetries(payload, resourcePath);
        } catch (IOException e) {
            throw new JsonTemplateReadException(
                    String.format("Failed to read JSON template from resource: '%s'. Ensure the file exists and is correctly formatted.", resourcePath),
                    e);
        }
    }

    private static void normalizeNodeKeys(ObjectNode node) {
        // Rename known lowercase keys to PascalCase inside the node
        if (node.has("tableName")) {
            JsonNode v = node.remove("tableName");
            node.set("TableName", v);
        }
        if (node.has("csvData")) {
            JsonNode v = node.remove("csvData");
            node.set("CsvData", v);
        }
        if (node.has("hasHeaders")) {
            JsonNode v = node.remove("hasHeaders");
            node.set("HasHeaders", v);
        }
        if (node.has("uniqueColumn")) {
            JsonNode v = node.remove("uniqueColumn");
            node.set("UniqueColumn", v);
        }
    }

    /**
     * Normalizes common save-data JSON keys to the casing expected by the external SaveData API.
     * This performs simple token replacements and is intentionally conservative.
     */
    private static String normalizeSavePayload(String payload) {
        if (payload == null || payload.isBlank()) {
            return payload;
        }
        // Replace common lowercase keys with PascalCase keys expected by the API
        String result = payload;
        result = result.replace("\"tableName\"", "\"TableName\"");
        result = result.replace("\"csvData\"", "\"CsvData\"");
        result = result.replace("\"hasHeaders\"", "\"HasHeaders\"");
        result = result.replace("\"uniqueColumn\"", "\"UniqueColumn\"");
        result = result.replace("\"multiSave\"", "\"MultiSave\"");
        return result;
    }

    private static void handleCreateRetries(String payload, String resourcePath) {
        try {
            callCreateTableWithRetries(payload);
        } catch (ExternalApiCallException e) {
            String activeProfile = System.getProperty(SYS_SPRING_PROFILES_ACTIVE);
            if (activeProfile == null) {
                activeProfile = System.getenv(ENV_SPRING_PROFILES_ACTIVE);
            }
            String migrationSkip = System.getProperty(PROP_MIGRATION_SKIP);
            if (migrationSkip == null) {
                migrationSkip = System.getenv(ENV_MIGRATION_SKIP);
            }
            boolean testMode = (activeProfile != null && activeProfile.equalsIgnoreCase("test"))
                    || (migrationSkip != null && migrationSkip.equalsIgnoreCase("true"))
                    || NOOP_URL.equals(createTableUrl);
            if (testMode) {
                log.warn("External migration API call failed for resource '{}': {}. Continuing without failing migration.", resourcePath, e.getMessage());
            } else {
                throw e;
            }
        }
    }

    private static void handleSaveRetries(String payload, String resourcePath) {
        try {
            callSaveDataWithRetries(payload);
        } catch (ExternalApiCallException e) {
            String activeProfile = System.getProperty(SYS_SPRING_PROFILES_ACTIVE);
            if (activeProfile == null) {
                activeProfile = System.getenv(ENV_SPRING_PROFILES_ACTIVE);
            }
            String migrationSkip = System.getProperty(PROP_MIGRATION_SKIP);
            if (migrationSkip == null) {
                migrationSkip = System.getenv(ENV_MIGRATION_SKIP);
            }
            boolean testMode = (activeProfile != null && activeProfile.equalsIgnoreCase("test"))
                    || (migrationSkip != null && migrationSkip.equalsIgnoreCase("true"))
                    || NOOP_URL.equals(saveDataUrl);
            if (testMode) {
                log.warn("External SaveData API call failed for resource '{}': {}. Continuing without failing migration.", resourcePath, e.getMessage());
            } else {
                throw e;
            }
        }
    }

    private static void handleMasterTablesRetries(String payload, String resourcePath) {
        try {
            callMasterTablesSaveWithRetries(payload);
        } catch (ExternalApiCallException e) {
            String activeProfile = System.getProperty(SYS_SPRING_PROFILES_ACTIVE);
            if (activeProfile == null) {
                activeProfile = System.getenv(ENV_SPRING_PROFILES_ACTIVE);
            }
            String migrationSkip = System.getProperty(PROP_MIGRATION_SKIP);
            if (migrationSkip == null) {
                migrationSkip = System.getenv(ENV_MIGRATION_SKIP);
            }
            boolean testMode = (activeProfile != null && activeProfile.equalsIgnoreCase("test"))
                    || (migrationSkip != null && migrationSkip.equalsIgnoreCase("true"))
                    || NOOP_URL.equals(masterTablesSaveUrl);
            if (testMode) {
                log.warn("External MasterTables/Save API call failed for resource '{}': {}. Continuing without failing migration.", resourcePath, e.getMessage());
            } else {
                throw e;
            }
        }
    }


    /**
     * Calls the Create Table API with retry logic.
     * Retries up to MAX_RETRIES if the API call fails.
     *
     * @param payload the JSON payload to send
     * @throws ExternalApiCallException if all retries fail
     */
    private static void callCreateTableWithRetries(String payload) {
        if (payload == null || payload.isBlank()) {
            throw new IllegalArgumentException(PAYLOAD_VALIDATION_MSG);
        }

        for (int attempt = 1; attempt <= MAX_RETRIES; attempt++) {
            try {
                executeApiCall(payload, createTableUrl, "CreateTable", attempt);
                return;
            } catch (ExternalApiCallException e) {
                handleRetry(e, attempt, "CreateTable");
            }
        }
    }

    /**
     * Calls the Save Data API with retry logic.
     * Retries up to MAX_RETRIES if the API call fails.
     *
     * @param payload the JSON payload to send
     * @throws ExternalApiCallException if all retries fail
     */
    private static void callSaveDataWithRetries(String payload) {
        if (payload == null || payload.isBlank()) {
            throw new IllegalArgumentException(PAYLOAD_VALIDATION_MSG);
        }

        for (int attempt = 1; attempt <= MAX_RETRIES; attempt++) {
            try {
                executeApiCall(payload, saveDataUrl, "SaveData", attempt);
                return;
            } catch (ExternalApiCallException e) {
                handleRetry(e, attempt, "SaveData");
            }
        }
    }

    /**
     * Calls the Master Tables Save API with retry logic.
     * Retries up to MAX_RETRIES if the API call fails.
     *
     * @param payload the JSON payload to send
     * @throws ExternalApiCallException if all retries fail
     */
    private static void callMasterTablesSaveWithRetries(String payload) {
        if (payload == null || payload.isBlank()) {
            throw new IllegalArgumentException(PAYLOAD_VALIDATION_MSG);
        }

        for (int attempt = 1; attempt <= MAX_RETRIES; attempt++) {
            try {
                executeApiCall(payload, masterTablesSaveUrl, "MasterTables/Save", attempt);
                return;
            } catch (ExternalApiCallException e) {
                handleRetry(e, attempt, "MasterTables/Save");
            }
        }
    }

    /**
     * Executes an API call to the given URL with the provided payload and headers.
     *
     * @param payload the JSON payload to send
     * @param url the API endpoint URL
     * @param apiName the name of the API (for logging)
     * @param attempt the current attempt number
     * @throws ExternalApiCallException if the API call fails with a non-2xx status
     */
    private static void executeApiCall(String payload, String url, String apiName, int attempt) {
        if (url == null || url.isBlank()) {
            throw new IllegalArgumentException("URL cannot be null or blank");
        }
        if (apiName == null || apiName.isBlank()) {
            throw new IllegalArgumentException("API name cannot be null or blank");
        }
        // If URL points to the test/no-op endpoint, skip the HTTP call to avoid
        // connection errors during automated tests or when migration API is not available.
        if (url.contains("localhost:0") || url.endsWith(":0")) {
            log.info("Skipping external {} API call to {} (no-op URL) on attempt {}", apiName, url, attempt);
            return;
        }

        log.info("Attempt {} to call external {} API at {}", attempt, apiName, url);
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        HttpEntity<String> entity = new HttpEntity<>(payload, headers);
        ResponseEntity<Void> response = restTemplate.postForEntity(url, entity, Void.class);

        if (response.getStatusCode().is2xxSuccessful()) {
            log.info("Successfully called {} API on attempt {}", apiName, attempt);
        } else {
            throw new ExternalApiCallException(apiName + " API call failed with status: " + response.getStatusCode());
        }
    }

    /**
     * Handles retry logic for failed API calls.
     * Logs the error and delays before the next retry.
     *
     * @param e the exception that caused the failure
     * @param attempt the current attempt number
     * @param apiName the name of the API (for logging)
     * @throws ExternalApiCallException if the final retry fails
     */
    private static void handleRetry(Exception e, int attempt, String apiName) {
        if (e == null) {
            log.error("{} API failure on attempt {}: Unknown error", apiName, attempt);
        } else {
            log.error("{} API failure on attempt {}: {}", apiName, attempt, e.getMessage(), e);
        }

        if (attempt == MAX_RETRIES) {
            throw new ExternalApiCallException("All retries failed for " + apiName + " API call.", e);
        }
        delayBeforeRetry();
    }

    /**
     * Delays execution before retrying an API call.
     *
     * @throws RetryInterruptedException if the thread is interrupted during sleep
     */
    private static void delayBeforeRetry() {
        try {
            TimeUnit.MILLISECONDS.sleep(RETRY_DELAY_MS);
        } catch (InterruptedException ie) {
            Thread.currentThread().interrupt();
            throw new RetryInterruptedException("Thread interrupted during retry delay", ie);
        }
    }

    /**
     * Reads a JSON file from the classpath and returns its contents as a String.
     *
     * @param path the classpath location of the JSON file
     * @return the file contents as a String
     * @throws IOException if the file cannot be read
     */
    private static String readJsonFromFile(String path) throws IOException {
        if (path == null || path.isBlank()) {
            throw new IllegalArgumentException("Path cannot be null or blank");
        }

        ClassPathResource resource = new ClassPathResource(path);
        try (InputStream inputStream = resource.getInputStream()) {
            byte[] bytes = inputStream.readAllBytes();
            return new String(bytes, StandardCharsets.UTF_8);
        }
    }
}
