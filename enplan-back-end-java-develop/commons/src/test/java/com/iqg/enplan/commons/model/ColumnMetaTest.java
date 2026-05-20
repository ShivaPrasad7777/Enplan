package com.iqg.enplan.commons.model;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class ColumnMetaTest {

    @Test
    void testAllArgsConstructor() {
        ColumnMeta columnMeta = new ColumnMeta("columnName", "dataType");
        assertEquals("columnName", columnMeta.getColumnName());
        assertEquals("dataType", columnMeta.getDataType());
    }

    @Test
    void testSettersAndGetters() {
        ColumnMeta columnMeta = new ColumnMeta("", "");
        columnMeta.setColumnName("newColumnName");
        columnMeta.setDataType("newDataType");

        assertEquals("newColumnName", columnMeta.getColumnName());
        assertEquals("newDataType", columnMeta.getDataType());
    }

    @Test
    void testEqualsAndHashCode() {
        ColumnMeta columnMeta1 = new ColumnMeta("columnName", "dataType");
        ColumnMeta columnMeta2 = new ColumnMeta("columnName", "dataType");
        ColumnMeta columnMeta3 = new ColumnMeta("differentColumn", "differentType");

        assertEquals(columnMeta1, columnMeta2);
        assertNotEquals(columnMeta1, columnMeta3);
        assertEquals(columnMeta1.hashCode(), columnMeta2.hashCode());
        assertNotEquals(columnMeta1.hashCode(), columnMeta3.hashCode());
    }

    @Test
    void testToString() {
        ColumnMeta columnMeta = new ColumnMeta("columnName", "dataType");
        String expected = "ColumnMeta(columnName=columnName, dataType=dataType)";
        assertEquals(expected, columnMeta.toString());
    }
}