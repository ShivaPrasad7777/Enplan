package com.iqg.enplan.commons.dto;

import org.junit.jupiter.api.Test;

import java.util.*;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Unit tests for {@link ColumnResponse}.
 * <p>
 * This class verifies that the {@link ColumnResponse} class behaves correctly
 * by covering:
 * <ul>
 *   <li>No-argument constructor and setter methods</li>
 *   <li>All-arguments constructor</li>
 *   <li>Getter methods</li>
 * </ul>
 * The goal is to ensure complete code coverage for this simple DTO.
 */
class ColumnResponseTest {

    /**
     * Tests the no-args constructor and all setter methods of {@link ColumnResponse}.
     * <p>
     * It creates a new instance using the no-args constructor, sets all fields using setters,
     * and verifies values via getters.
     */
    @Test
    void testNoArgsConstructorAndSetters() {
        ColumnResponse response = new ColumnResponse();

        List<Map<String, Object>> columns = new ArrayList<>();
        Map<String, Object> column1 = new HashMap<>();
        column1.put("column_name", "id");
        column1.put("data_type", "int");
        columns.add(column1);

        response.setTableName("my_table");
        response.setColumns(columns);
        response.setTotalColumns(1);
        response.setStatus("SUCCESS");

        assertEquals("my_table", response.getTableName());
        assertEquals(columns, response.getColumns());
        assertEquals(1, response.getTotalColumns());
        assertEquals("SUCCESS", response.getStatus());
    }

    /**
     * Tests for {@link QueryColumn} DTO: getters, setters and edge cases.
     */
    @Test
    void testQueryColumnGettersSettersAndEdgeCases() {
        QueryColumn qc = new QueryColumn();

        // defaults
        assertNull(qc.getColumnName());
        assertNull(qc.getDataType());
        assertFalse(qc.isOutput());

        // set values
        qc.setColumnName("price");
        qc.setDataType("NUMERIC");
        qc.setOutput(true);

        assertEquals("price", qc.getColumnName());
        assertEquals("NUMERIC", qc.getDataType());
        assertTrue(qc.isOutput());

        // edge cases: null and toggling
        qc.setColumnName(null);
        qc.setDataType(null);
        qc.setOutput(false);

        assertNull(qc.getColumnName());
        assertNull(qc.getDataType());
        assertFalse(qc.isOutput());
    }

    /**
     * Tests the all-args constructor of {@link ColumnResponse}.
     * <p>
     * It initializes the object with all properties and verifies that getter methods return the expected values.
     */
    @Test
    void testAllArgsConstructor() {
        List<Map<String, Object>> columns = new ArrayList<>();
        Map<String, Object> column = new HashMap<>();
        column.put("column_name", "name");
        columns.add(column);

        ColumnResponse response = new ColumnResponse("test_table", columns, 1, "OK");

        assertEquals("test_table", response.getTableName());
        assertEquals(columns, response.getColumns());
        assertEquals(1, response.getTotalColumns());
        assertEquals("OK", response.getStatus());
    }
}
