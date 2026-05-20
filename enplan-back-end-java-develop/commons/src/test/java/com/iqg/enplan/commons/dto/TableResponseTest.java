package com.iqg.enplan.commons.dto;

import org.junit.jupiter.api.Test;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Unit tests for {@link TableResponse}.
 * <p>
 * Ensures all constructors, getters, and setters are fully exercised
 * and behave correctly under various scenarios.
 * </p>
 */
class TableResponseTest {

    /**
     * Test the no-args constructor and verify default state.
     */
    @Test
    void testNoArgsConstructor() {
        // Arrange & Act
        TableResponse response = new TableResponse();

        // Assert
        assertNull(response.getTables(), "Tables should be null by default");
        assertEquals(0, response.getTotalTables(), "Total tables should be 0 by default");
        assertNull(response.getStatus(), "Status should be null by default");
    }

    /**
     * Test the all-args constructor and verify correct initialization.
     */
    @Test
    void testAllArgsConstructor() {
        // Arrange
        List<Map<String, Object>> testTables = createSampleTableList();
        int totalTables = 2;
        String status = "success";

        // Act
        TableResponse response = new TableResponse(testTables, totalTables, status);

        // Assert
        assertEquals(testTables, response.getTables(), "Tables should match input");
        assertEquals(totalTables, response.getTotalTables(), "Total tables should match input");
        assertEquals(status, response.getStatus(), "Status should match input");
    }

    /**
     * Test setters and getters for comprehensive coverage.
     */
    @Test
    void testSettersAndGetters() {
        // Arrange
        TableResponse response = new TableResponse();

        // Act & Assert
        // Test tables setter and getter
        List<Map<String, Object>> testTables = createSampleTableList();
        response.setTables(testTables);
        assertEquals(testTables, response.getTables(), "Tables setter and getter should work correctly");

        // Test total tables setter and getter
        response.setTotalTables(3);
        assertEquals(3, response.getTotalTables(), "Total tables setter and getter should work correctly");

        // Test status setter and getter
        response.setStatus("completed");
        assertEquals("completed", response.getStatus(), "Status setter and getter should work correctly");
    }

    /**
     * Test various input scenarios for tables.
     */
    @Test
    void testTableInputScenarios() {
        // Scenario 1: Empty table list
        TableResponse emptyResponse = new TableResponse(new ArrayList<>(), 0, "empty");
        assertTrue(emptyResponse.getTables().isEmpty(), "Should handle empty table list");

        // Scenario 2: Null table list
        TableResponse nullResponse = new TableResponse(null, 0, "null");
        assertNull(nullResponse.getTables(), "Should handle null table list");

        // Scenario 3: Table list with multiple entries
        List<Map<String, Object>> multiTableList = createMultipleTableList();
        TableResponse multiResponse = new TableResponse(multiTableList, multiTableList.size(), "success");
        assertEquals(multiTableList.size(), multiResponse.getTotalTables(), "Total tables should match list size");
    }

    /**
     * Test edge cases and boundary conditions.
     */
    @Test
    void testEdgeCaseScenarios() {
        // Scenario 1: Extreme total tables value
        TableResponse extremeResponse = new TableResponse();
        extremeResponse.setTotalTables(Integer.MAX_VALUE);
        assertEquals(Integer.MAX_VALUE, extremeResponse.getTotalTables(), "Should handle extreme total tables value");

        // Scenario 2: Special characters in status
        String specialStatus = "success@#$%^&*()_+";
        TableResponse specialStatusResponse = new TableResponse();
        specialStatusResponse.setStatus(specialStatus);
        assertEquals(specialStatus, specialStatusResponse.getStatus(), "Should handle special characters in status");
    }

    /**
     * Test input validation and error scenarios.
     */
    @Test
    void testInputValidationScenarios() {
        // Scenario 1: Negative total tables
        TableResponse negativeResponse = new TableResponse();
        negativeResponse.setTotalTables(-1);
        assertEquals(-1, negativeResponse.getTotalTables(), "Should allow negative total tables");

        // Scenario 2: Null or empty status
        TableResponse nullStatusResponse = new TableResponse();
        nullStatusResponse.setStatus(null);
        assertNull(nullStatusResponse.getStatus(), "Should handle null status");

        nullStatusResponse.setStatus("");
        assertEquals("", nullStatusResponse.getStatus(), "Should handle empty status");
    }

    /**
     * Helper method to create a sample table list for testing.
     *
     * @return List of sample table maps
     */
    private List<Map<String, Object>> createSampleTableList() {
        List<Map<String, Object>> tables = new ArrayList<>();

        Map<String, Object> table1 = new HashMap<>();
        table1.put("id", 1);
        table1.put("name", "Table1");
        tables.add(table1);

        Map<String, Object> table2 = new HashMap<>();
        table2.put("id", 2);
        table2.put("name", "Table2");
        tables.add(table2);

        return tables;
    }

    /**
     * Helper method to create multiple table list for testing.
     *
     * @return List of multiple table maps
     */
    private List<Map<String, Object>> createMultipleTableList() {
        List<Map<String, Object>> tables = new ArrayList<>();

        for (int i = 0; i < 5; i++) {
            Map<String, Object> table = new HashMap<>();
            table.put("id", i);
            table.put("name", "Table" + i);
            tables.add(table);
        }

        return tables;
    }
}
