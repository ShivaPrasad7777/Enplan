package com.iqg.enplan.commons.service;


import com.iqg.enplan.commons.dto.TableResponse;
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

@Service
public class TableService {
    private static final Logger log = LoggerFactory.getLogger(TableService.class);

    private final JdbcTemplate jdbcTemplate;
    private final Resource sqlResource;

    private String sql;
    /**
     * Constructs a new {@code TableService} with the given {@code JdbcTemplate}
     * and SQL file resource.
     *
     * @param jdbcTemplate the JdbcTemplate for executing SQL queries
     * @param sqlResource  the SQL file resource containing the query to load
     */
    public TableService(JdbcTemplate jdbcTemplate, @Value("classpath:sql/get_all_tables.sql") Resource sqlResource) {
        this.jdbcTemplate = jdbcTemplate;
        this.sqlResource = sqlResource;
    }
    /**
     * Loads the SQL query from the specified SQL file on application startup.
     * <p>
     * This method is annotated with {@code @PostConstruct} to ensure the SQL is loaded
     * once the service bean is initialized. If the SQL file is missing or unreadable,
     * it throws an {@code IllegalStateException}.
     * </p>
     */
    @PostConstruct
    public void loadSql() {
        try {
            if (!sqlResource.exists()) {
                throw new IllegalStateException("SQL file not found: " + sqlResource.getFilename());
            }
            sql = new String(sqlResource.getInputStream().readAllBytes(), StandardCharsets.UTF_8);
            log.info("Loaded SQL from {}", sqlResource.getFilename());
        } catch (IOException e) {
            throw new IllegalStateException("Failed to load SQL file: " + sqlResource.getFilename(), e);
        }
    }
    /**
     * Executes the loaded SQL query to retrieve metadata about all database tables.
     *
     * @return a {@link TableResponse} containing the list of tables, total count,
     * and a status string indicating "SUCCESS" or "FAILURE"
     */
    public TableResponse getAllTables() {
        try {
            List<Map<String, Object>> tableList = jdbcTemplate.queryForList(sql);
            return new TableResponse(tableList, tableList.size(), "SUCCESS");
        } catch (Exception e) {
            return new TableResponse(Collections.emptyList(), 0, "FAILURE: Unexpected error");
        }
    }
}
