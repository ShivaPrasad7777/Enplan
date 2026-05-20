package com.iqg.enplan.commons.service;

import com.iqg.enplan.commons.dto.ColumnResponse;
import jakarta.annotation.PostConstruct;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.Collections;
import java.util.List;
import java.util.Map;
/**
 * Service class responsible for retrieving column metadata from the database.
 * It loads a SQL query from an external file and executes it using {@link JdbcTemplate}.
 */
@Service
public class ColumnService {
    private static final Logger log = LoggerFactory.getLogger(ColumnService.class);
    private final JdbcTemplate jdbcTemplate;
    private final Resource resource;
    private String sql;
    /**
     * Constructs a new {@code ColumnService} with the provided JDBC template and SQL resource file.
     *
     * @param jdbcTemplate the JDBC template used to query the database
     * @param resource the resource pointing to the SQL file used to retrieve column metadata
     */
    public ColumnService(JdbcTemplate jdbcTemplate,  @Value("classpath:sql/get_all_columns.sql") Resource resource) {
        this.jdbcTemplate = jdbcTemplate;
        this.resource = resource;
    }
    /**
     * Loads the SQL query from the provided resource file at application startup.
     * This method is automatically invoked by Spring after bean construction.
     *
     * @throws IllegalStateException if the SQL file is not found or cannot be read
     */
    @PostConstruct
    public void loadSql() {
        try {
            if (!resource.exists()) {
                throw new IllegalStateException("SQL file not found: " + resource.getFilename());
            }
            sql = new String(resource.getInputStream().readAllBytes(), StandardCharsets.UTF_8);
            log.info("Loaded SQL from {}", resource.getFilename());
        } catch (IOException e) {
            throw new IllegalStateException("Failed to load SQL file: " + resource.getFilename(), e);
        }
    }
    /**
     * Retrieves metadata for all columns of the specified table using the preloaded SQL query.
     *
     * @param tableName the name of the table whose column metadata is to be retrieved
     * @return a {@link ColumnResponse} containing column metadata, column count, and status
     */
    public ColumnResponse getColumnsByTableName(String tableName) {
        try {
            List<Map<String, Object>> columnList = jdbcTemplate.queryForList(sql, tableName);
            return new ColumnResponse(tableName, columnList, columnList.size(), "SUCCESS");
        } catch (Exception e) {
            log.error("Failed to retrieve column metadata", e);
            return new ColumnResponse(tableName, Collections.emptyList(), 0, "FAILURE");
        }
    }
}
