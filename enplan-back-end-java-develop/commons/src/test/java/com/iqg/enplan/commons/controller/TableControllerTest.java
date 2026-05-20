package com.iqg.enplan.commons.controller;

import com.iqg.enplan.commons.dto.TableResponse;
import com.iqg.enplan.commons.service.TableService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.ResponseEntity;

import java.util.Collections;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;
/**
 * Unit tests for the {@link TableController} class.
 * <p>
 * Verifies the behavior of the REST controller that handles requests for retrieving table metadata.
 */
 class TableControllerTest {
    private TableService tableService;
    private TableController tableController;
    /**
     * Initializes mocks and the controller before each test case.
     */
    @BeforeEach
    public void setUp() {
        tableService = mock(TableService.class);
        tableController = new TableController(tableService);
    }
    /**
     * Tests the {@link TableController#getAllTables()} method to ensure it returns
     * a non-null {@link ResponseEntity} when the service returns a successful response.
     */
    @Test
     void testGetAllTables_success() {
        List<Map<String, Object>> tableList = Collections.singletonList(
                Map.of("table_name", "users", "schema_name", "public", "description", "User table")
        );
        TableResponse mockResponse = new TableResponse(tableList, tableList.size(), "SUCCESS");
        when(tableService.getAllTables()).thenReturn(mockResponse);
        ResponseEntity<TableResponse> responseEntity = tableController.getAllTables();
       assertNotNull(responseEntity);
    }
}
