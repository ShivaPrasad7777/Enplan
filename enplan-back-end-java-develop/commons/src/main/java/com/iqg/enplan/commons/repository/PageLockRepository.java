package com.iqg.enplan.commons.repository;

import com.iqg.enplan.commons.config.QueryConfig;
import com.iqg.enplan.commons.model.PageLock;
import org.springframework.dao.DataAccessException;
import org.springframework.jdbc.core.BeanPropertyRowMapper;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.util.Optional;

/**
 * Repository class for performing CRUD operations on the PageLock table using JdbcTemplate.
 * It externalizes SQL queries via the QueryConfig class and handles DB interactions.
 */
@Repository
public class PageLockRepository {
    private final JdbcTemplate jdbcTemplate;
    private final QueryConfig queryConfig;

    /**
     * Constructor to inject JdbcTemplate and QueryConfig.
     *
     * @param jdbcTemplate the JdbcTemplate instance for executing SQL queries
     * @param queryConfig  the configuration that loads SQL queries from properties
     */
    public PageLockRepository(JdbcTemplate jdbcTemplate, QueryConfig queryConfig) {
        this.jdbcTemplate = jdbcTemplate;
        this.queryConfig = queryConfig;
    }

    /**
     * Retrieves a PageLock entry based on the provided pageId and parametersJson.
     *
     * @param pageId         the ID of the page
     * @param parametersJson the JSON string representing the dynamic parameters
     * @return Optional containing the found PageLock if it exists; otherwise, empty
     */
    public Optional<PageLock> findByPageIdAndParametersJson(String pageId, String parametersJson) {
        try {
            PageLock lock = jdbcTemplate.queryForObject(
                    queryConfig.getQuery("findLock"),                          // externalized SQL
                    new BeanPropertyRowMapper<>(PageLock.class),              // map result to PageLock object
                    pageId, parametersJson                                     // query parameters
            );
            return Optional.ofNullable(lock);
        } catch (DataAccessException e) {
            // Return empty if no matching result is found or any DB access error occurs
            return Optional.empty();
        }
    }

    /**
     * Inserts a new PageLock record into the database.
     *
     * @param lock the PageLock object to be inserted
     */
    public void insert(PageLock lock) {
        jdbcTemplate.update(
                queryConfig.getQuery("insertLock"),                          // externalized insert query
                lock.getPageId(),                                            // pageId param
                lock.getParametersJson(),                                    // JSON params
                lock.isLocked()                                              // initial lock state
        );
    }

    /**
     * Updates the lock status (locked/unlocked) of an existing PageLock record
     * identified by a specific combination of page ID and parameters JSON.
     * <p>
     * This method executes an SQL UPDATE statement using externally defined queries.
     * It is used to toggle the lock state without requiring the internal database ID.
     *
     * @param pageId         the ID of the page whose lock status needs to be updated
     * @param parametersJson the JSON string representing dynamic parameters that identify the lock
     * @param locked         the new lock status to set (true for locked, false for unlocked)
     */
    public void updateLockStatus(String pageId, String parametersJson, boolean locked) {
        jdbcTemplate.update(
                queryConfig.getQuery("updateLock"),
                locked, pageId, parametersJson
        );
    }
}
