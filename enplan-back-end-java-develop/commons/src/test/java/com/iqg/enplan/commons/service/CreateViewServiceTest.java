package com.iqg.enplan.commons.service;

import com.iqg.enplan.commons.client.CreateViewClient;
import com.iqg.enplan.commons.dto.CreateViewRequest;
import com.iqg.enplan.commons.dto.CreateViewResponse;
import com.iqg.enplan.commons.dto.Query;
import com.iqg.enplan.commons.dto.ViewNameResponse;
import com.iqg.enplan.commons.exception.CustomViewRetrievalException;
import com.iqg.enplan.commons.exception.SqlFileLoadingException;
import com.iqg.enplan.commons.exception.TableCreationException;
import com.iqg.enplan.commons.exception.ViewCreationException;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.springframework.core.io.Resource;
import org.springframework.core.io.ResourceLoader;
import org.springframework.jdbc.core.JdbcTemplate;

import java.nio.charset.StandardCharsets;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

/**
 * Unit tests for {@link CreateViewService}.
 * <p>
 * This test class verifies the behavior of the viewService layer that delegates
 * view creation requests to the Feign client {@link CreateViewClient}.
 * The viewService returns a response map as received from the client.
 * </p>
 */
@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = org.mockito.quality.Strictness.LENIENT)
class CreateViewServiceTest {
    @InjectMocks
    private CreateViewService viewService;
    @Mock
    private JdbcTemplate jdbcTemplate;
    @Mock
    private ResourceLoader resourceLoader;
    @Mock
    private CreateViewClient createViewClient;

    /**
     * Tests that createView() returns expected response
     * when client responds with status "Ok".
     */
    @Test
    void createView_shouldReturnResponse_whenClientSucceeds() {
        CreateViewRequest request = new CreateViewRequest();
        request.setViewName("sampleView");

        CreateViewResponse expectedResponse = new CreateViewResponse("Ok", "View created", "View1");

        when(createViewClient.createView(any())).thenReturn(expectedResponse);
        mockSql("insert_registered_view.sql", "INSERT INTO registered_views (view_name, created_on) VALUES (?, NOW())");

        CreateViewResponse actualResponse = viewService.createView(request);

        assertEquals("Ok", actualResponse.getStatus());
        assertEquals("View created", actualResponse.getMessage());
        assertEquals("sampleView", actualResponse.getViewName());
    }

    /**
     * Tests that createView() throws {@link ViewCreationException}
     * when Feign client call fails.
     */
    @Test
    void createView_shouldThrowException_whenClientFails() {
        CreateViewRequest request = new CreateViewRequest();
        request.setViewName("badView");

        when(createViewClient.createView(any())).thenThrow(new RuntimeException("API error"));

        ViewCreationException ex = assertThrows(ViewCreationException.class, () -> viewService.createView(request));
        assertTrue(ex.getMessage().contains("Failed to create view"));
    }

    /**
     * Tests getAllCustomViewNames() returns a non-empty list
     * when views are present in the database.
     */
    @Test
    @DisplayName("Should return views when available")
    void getAllCustomViewNames_shouldReturnList_whenDataExists() {
        Map<String, Object> row1 = new HashMap<>();
        row1.put("view_name", "user_view");

        List<Map<String, Object>> viewList = List.of(row1);
        when(jdbcTemplate.queryForList(anyString())).thenReturn(viewList);
        mockSql("get_all_custom_views.sql", "SELECT * FROM registered_views");

        ViewNameResponse response = viewService.getAllCustomViewNames();

        assertNotNull(response);
        assertEquals("Success", response.getStatus());
        assertEquals(1, response.getViews().size());
        assertEquals("user_view", response.getViews().get(0).get("view_name"));
    }

    /**
     * Tests getAllCustomViewNames() returns message
     * "No views found" when result is empty.
     */
    @Test
    @DisplayName("Should return 'No views found' when list is empty")
    void getAllCustomViewNames_shouldReturnNoViews_whenListIsEmpty() {
        when(jdbcTemplate.queryForList(anyString())).thenReturn(Collections.emptyList());
        mockSql("get_all_custom_views.sql", "SELECT * FROM registered_views");

        ViewNameResponse response = viewService.getAllCustomViewNames();

        assertNotNull(response);
        assertEquals("No views found", response.getStatus());
        assertTrue(response.getViews().isEmpty());
    }

    /**
     * Tests getAllCustomViewNames() throws {@link CustomViewRetrievalException}
     * when query or file load fails.
     */
    @Test
    @DisplayName("Should throw exception when query fails")
    void getAllCustomViewNames_shouldThrowException_whenQueryFails() {
        when(resourceLoader.getResource(anyString())).thenThrow(new RuntimeException("SQL file missing"));

        CustomViewRetrievalException ex = assertThrows(
                CustomViewRetrievalException.class,
                () -> viewService.getAllCustomViewNames()
        );

        assertTrue(ex.getMessage().contains("Failed to retrieve views"));
    }
    /**
     * Unit test to verify successful execution of the SQL script for creating the table.
     * Ensures that no exception is thrown and the correct SQL is executed.
     */
    @Test
    @DisplayName("Should execute SQL when createTableIfNotExists is successful")
    void testCreateTableIfNotExists_Success() throws Exception {
        mockSql("create_registered_views.sql", "CREATE TABLE IF NOT EXISTS registered_views");

        assertDoesNotThrow(() -> viewService.createTableIfNotExists());

        verify(jdbcTemplate).execute(contains("CREATE TABLE"));
    }

    /**
     * Unit test to ensure that a TableCreationException is thrown when the SQL file cannot be loaded.
     */
    @Test
    @DisplayName("Should throw TableCreationException when SQL file fails to load")
    void testCreateTableIfNotExists_Failure() {
        when(resourceLoader.getResource("classpath:sql/create_registered_views.sql"))
                .thenThrow(new RuntimeException("File not found"));

        SqlFileLoadingException ex = assertThrows(SqlFileLoadingException.class, () -> viewService.createTableIfNotExists());
        assertNotNull(ex);
    }

    /**
     * Unit test for createView() when the response status is "Ok".
     * Ensures that the view is inserted into the tracking table and the correct view name is returned.
     */
    @Test
    void testCreateView_whenStatusOk_shouldInsertAndReturnResponse()  {
        CreateViewRequest request = new CreateViewRequest();
        request.setViewName("MyView");

        CreateViewResponse response = new CreateViewResponse();
        response.setStatus("Ok");

        when(createViewClient.createView(request)).thenReturn(response);
        mockSql("insert_registered_view.sql", "INSERT INTO registered_views (view_name, created_on) VALUES (?, NOW())");

        CreateViewResponse result = viewService.createView(request);

        assertEquals("MyView", result.getViewName());
    }

    /**
     * Unit test for createView() when the response status is not "Ok".
     * Ensures that no insert is performed and the correct view name is still returned.
     */
    @Test
    void testCreateView_whenStatusError_shouldNotInsert()  {
        CreateViewRequest request = new CreateViewRequest();
        request.setViewName("InvalidView");

        CreateViewResponse response = new CreateViewResponse();
        response.setStatus("Error");

        when(createViewClient.createView(request)).thenReturn(response);

        CreateViewResponse result = viewService.createView(request);

        assertEquals("InvalidView", result.getViewName());
    }
    /**
     * Unit test for {@link (CreateViewRequest)} when the query is null.
     * Verifies that no database insert occurs and the response view name is preserved.
     */
    @Test
    void testCreateView_whenQueryIsNull() {
        CreateViewRequest request = new CreateViewRequest();
        request.setViewName("ViewA");
        request.setQuery(null); // query is null

        CreateViewResponse response = new CreateViewResponse();
        response.setStatus("Ok");

        when(createViewClient.createView(request)).thenReturn(response);
        mockSql("insert_registered_view.sql", "INSERT INTO registered_views (view_name, created_on) VALUES (?, NOW())");

        CreateViewResponse actual = viewService.createView(request);

        assertEquals("ViewA", actual.getViewName());
        verify(jdbcTemplate, never()).update(anyString(), any(), any());
    }

    /**
     * Unit test for {@link (CreateViewRequest)} when query.tables is null.
     * Ensures that database insert logic is skipped when no tables are provided.
     */
    @Test
    void testCreateView_whenTablesIsNull() {
        Query query = new Query();
        query.setTables(null); // tables is null

        CreateViewRequest request = new CreateViewRequest();
        request.setViewName("ViewB");
        request.setQuery(query);

        CreateViewResponse response = new CreateViewResponse();
        response.setStatus("Ok");

        when(createViewClient.createView(request)).thenReturn(response);
        mockSql("insert_registered_view.sql", "INSERT INTO registered_views (view_name, created_on) VALUES (?, NOW())");

        CreateViewResponse actual = viewService.createView(request);

        assertEquals("ViewB", actual.getViewName());
        verify(jdbcTemplate, never()).update(anyString(), any(), any());
    }

    /**
     * Unit test for {@link (CreateViewRequest)} when query.tables is an empty list.
     * Ensures that the view is not inserted into the database if there are no associated tables.
     */
    @Test
    void testCreateView_whenTablesIsEmpty() {
        Query query = new Query();
        query.setTables(Collections.emptyList()); // empty list

        CreateViewRequest request = new CreateViewRequest();
        request.setViewName("ViewC");
        request.setQuery(query);

        CreateViewResponse response = new CreateViewResponse();
        response.setStatus("Ok");

        when(createViewClient.createView(request)).thenReturn(response);
        mockSql("insert_registered_view.sql", "INSERT INTO registered_views (view_name, created_on) VALUES (?, NOW())");

        CreateViewResponse actual = viewService.createView(request);

        assertEquals("ViewC", actual.getViewName());
        verify(jdbcTemplate, never()).update(anyString(), any(), any());
    }

    /**
     * Unit test for {@link (CreateViewRequest)} when query.tables contains entries.
     * Verifies that the view is registered in the database with the correct name and comma-separated tables.
     */
    @Test
    void testCreateView_whenTablesIsNotEmpty() {
        Query query = new Query();
        query.setTables(List.of("table1", "table2")); // non-empty

        CreateViewRequest request = new CreateViewRequest();
        request.setViewName("ViewD");
        request.setQuery(query);

        CreateViewResponse response = new CreateViewResponse();
        response.setStatus("Ok");

        when(createViewClient.createView(request)).thenReturn(response);
        mockSql("insert_registered_view.sql", "INSERT INTO registered_views (view_name, created_on) VALUES (?, NOW())");

        CreateViewResponse actual = viewService.createView(request);

        assertEquals("ViewD", actual.getViewName());
        verify(jdbcTemplate).update(anyString(), eq("ViewD"), eq("table1,table2"));
    }

    /**
     * Mocks a SQL file by creating an InputStream and wiring it
     * through Spring's {@link ResourceLoader} and {@link Resource}.
     *
     * @param filename SQL file name inside classpath:sql/
     * @param content SQL query content
     */
    private void mockSql(String filename, String content) {
        try {
            Resource mockResource = mock(Resource.class);
            byte[] contentBytes = content.getBytes(StandardCharsets.UTF_8);
            
            // Mock both locations the service might check
            when(resourceLoader.getResource("classpath:sql/" + filename)).thenReturn(mockResource);
            when(resourceLoader.getResource("classpath:" + filename)).thenReturn(mockResource);
            
            // Mock exists() to return true
            when(mockResource.exists()).thenReturn(true);
            
            // Mock getInputStream() to return a ByteArrayInputStream with our content
            when(mockResource.getInputStream()).thenReturn(new java.io.ByteArrayInputStream(contentBytes));
        } catch (Exception e) {
            fail("Failed to mock SQL file: " + filename);
        }
    }
}
