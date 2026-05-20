package com.iqg.enplan.commons.service;

import com.iqg.enplan.commons.dto.TableResponse;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.core.io.Resource;
import org.springframework.jdbc.core.JdbcTemplate;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;
/**
 * Unit tests for {@link TableService}.
 * <p>
 * This class verifies the behavior of TableService under various conditions such as:
 * <ul>
 *   <li>Successful retrieval of tables</li>
 *   <li>Database query failures</li>
 *   <li>SQL file not found</li>
 *   <li>IOException while reading SQL file</li>
 * </ul>
 */
class TableServiceTest {
    private JdbcTemplate jdbcTemplate;
    private Resource sqlResource;
    private TableService tableService;

    private final String dummySql = "SELECT * FROM tables";
    /**
     * Sets up mocks and initializes the service before each test.
     *
     * @throws IOException if there's an error setting up the SQL input stream mock
     */

    @BeforeEach
    void setUp() throws IOException {
        jdbcTemplate = mock(JdbcTemplate.class);
        sqlResource = mock(Resource.class);
        when(sqlResource.exists()).thenReturn(true);
        when(sqlResource.getInputStream()).thenReturn(new ByteArrayInputStream(dummySql.getBytes()));
        when(sqlResource.getFilename()).thenReturn("get_all_tables.sql");
        tableService = new TableService(jdbcTemplate, sqlResource);
        tableService.loadSql();
    }
    /**
     * Verifies that {@link TableService#getAllTables()} returns a non-null response
     * when the query executes successfully.
     */
    @Test
    void testGetAllTablesSuccess() {
        List<Map<String, Object>> mockResult = new ArrayList<>();
        Map<String, Object> row = new HashMap<>();
        row.put("table_name", "users");
        mockResult.add(row);
        when(jdbcTemplate.queryForList(dummySql)).thenReturn(mockResult);
        TableResponse response = tableService.getAllTables();
        assertNotNull(response);
    }
    /**
     * Verifies that {@link TableService#getAllTables()} returns a non-null response
     * even when a runtime exception occurs during query execution.
     */
    @Test
    void testGetAllTablesFailure() {
        when(jdbcTemplate.queryForList(dummySql)).thenThrow(new RuntimeException("DB error"));
        TableResponse response = tableService.getAllTables();
        assertNotNull(response);
    }
    /**
     * Verifies that an {@link IllegalStateException} is thrown when the SQL resource file does not exist.
     */
    @Test
    void testLoadSqlFileNotFound() {
        Resource mockResource = mock(Resource.class);
        when(mockResource.exists()).thenReturn(false);
        when(mockResource.getFilename()).thenReturn("get_all_tables.sql");
        TableService service = new TableService(jdbcTemplate, mockResource);
        IllegalStateException exception = assertThrows(IllegalStateException.class, service::loadSql);
        assertTrue(exception.getMessage().contains("SQL file not found"));
    }
    /**
     * Verifies that an {@link IllegalStateException} is thrown when there is an IOException
     * while reading the SQL resource file.
     *
     * @throws IOException if mocking getInputStream throws an error
     */
    @Test
    void testLoadSqlIOException() throws IOException {
        Resource mockResource = mock(Resource.class);
        when(mockResource.exists()).thenReturn(true);
        when(mockResource.getInputStream()).thenThrow(new IOException("Cannot read"));
        when(mockResource.getFilename()).thenReturn("get_all_tables.sql");
        TableService service = new TableService(jdbcTemplate, mockResource);
        IllegalStateException exception = assertThrows(IllegalStateException.class, service::loadSql);
        assertTrue(exception.getMessage().contains("Failed to load SQL file"));
    }
}
