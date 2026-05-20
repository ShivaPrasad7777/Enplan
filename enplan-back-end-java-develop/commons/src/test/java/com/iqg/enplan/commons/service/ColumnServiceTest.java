package com.iqg.enplan.commons.service;

import com.iqg.enplan.commons.dto.ColumnResponse;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.core.io.Resource;
import org.springframework.jdbc.core.JdbcTemplate;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

/**
 * Unit tests for {@link ColumnService}.
 * <p>
 * This class verifies the behavior of ColumnService under various conditions such as:
 * <ul>
 *   <li>Successful retrieval of column metadata</li>
 *   <li>Database query failures</li>
 *   <li>SQL file not found</li>
 *   <li>IOException while reading SQL file</li>
 * </ul>
 */
class ColumnServiceTest {

    private JdbcTemplate jdbcTemplate;
    private Resource sqlResource;
    private ColumnService columnService;

    private final String dummySql = "SELECT * FROM columns WHERE table_name = ?";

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
        when(sqlResource.getFilename()).thenReturn("get_all_columns.sql");

        columnService = new ColumnService(jdbcTemplate, sqlResource);
        columnService.loadSql();
    }

    /**
     * Verifies that {@link ColumnService#getColumnsByTableName(String)} returns a valid response
     * when the query executes successfully.
     */
    @Test
    void testGetColumnsByTableNameSuccess() {
        List<Map<String, Object>> mockColumns = new ArrayList<>();
        Map<String, Object> col1 = new HashMap<>();
        col1.put("column_name", "id");
        mockColumns.add(col1);

        when(jdbcTemplate.queryForList(dummySql, "test_table")).thenReturn(mockColumns);

        ColumnResponse response = columnService.getColumnsByTableName("test_table");

        assertNotNull(response);
        assertEquals("test_table", response.getTableName());
        assertEquals(1, response.getTotalColumns());
        assertEquals("SUCCESS", response.getStatus());
        assertEquals(mockColumns, response.getColumns());
    }

    /**
     * Verifies that {@link ColumnService#getColumnsByTableName(String)} returns a failure response
     * when an exception is thrown during query execution.
     */
    @Test
    void testGetColumnsByTableNameFailure() {
        when(jdbcTemplate.queryForList(dummySql, "invalid_table"))
                .thenThrow(new RuntimeException("Simulated DB error"));

        ColumnResponse response = columnService.getColumnsByTableName("invalid_table");

        assertNotNull(response);
        assertEquals("invalid_table", response.getTableName());
        assertEquals(0, response.getTotalColumns());
        assertEquals("FAILURE", response.getStatus());
        assertTrue(response.getColumns().isEmpty());
    }

    /**
     * Verifies that an {@link IllegalStateException} is thrown when the SQL resource file does not exist.
     */
    @Test
    void testLoadSqlFileNotFound() {
        Resource missingResource = mock(Resource.class);
        when(missingResource.exists()).thenReturn(false);
        when(missingResource.getFilename()).thenReturn("missing.sql");

        ColumnService service = new ColumnService(jdbcTemplate, missingResource);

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
        Resource brokenResource = mock(Resource.class);
        when(brokenResource.exists()).thenReturn(true);
        when(brokenResource.getInputStream()).thenThrow(new IOException("Failed to read"));
        when(brokenResource.getFilename()).thenReturn("get_all_columns.sql");

        ColumnService service = new ColumnService(jdbcTemplate, brokenResource);

        IllegalStateException exception = assertThrows(IllegalStateException.class, service::loadSql);
        assertTrue(exception.getMessage().contains("Failed to load SQL file"));
    }
}
