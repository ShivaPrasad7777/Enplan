package com.iqg.enplan.commons.dto;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class QueryColumnTest {

    @Test
    void testGettersAndSetters() {
        QueryColumn queryColumn = new QueryColumn();

        queryColumn.setColumnName("id");
        queryColumn.setDataType("VARCHAR");
        queryColumn.setOutput(true);

        assertEquals("id", queryColumn.getColumnName());
        assertEquals("VARCHAR", queryColumn.getDataType());
        assertTrue(queryColumn.isOutput());
    }

    @Test
    void testDefaultValues() {
        QueryColumn queryColumn = new QueryColumn();

        assertNull(queryColumn.getColumnName());
        assertNull(queryColumn.getDataType());
        assertFalse(queryColumn.isOutput());
    }

    @Test
    void testEqualsAndHashCode() {
        QueryColumn column1 = new QueryColumn();
        column1.setColumnName("id");
        column1.setDataType("VARCHAR");
        column1.setOutput(true);

        QueryColumn column2 = new QueryColumn();
        column2.setColumnName("id");
        column2.setDataType("VARCHAR");
        column2.setOutput(true);

        QueryColumn column3 = new QueryColumn();
        column3.setColumnName("name");
        column3.setDataType("INTEGER");
        column3.setOutput(false);

        assertEquals(column1, column2);
        assertNotEquals(column1, column3);
        assertEquals(column1.hashCode(), column2.hashCode());
        assertNotEquals(column1.hashCode(), column3.hashCode());
    }

    @Test
    void testToString() {
        QueryColumn queryColumn = new QueryColumn();
        queryColumn.setColumnName("id");
        queryColumn.setDataType("VARCHAR");
        queryColumn.setOutput(true);

        String toString = queryColumn.toString();
        assertNotNull(toString);
        assertTrue(toString.contains("id"));
        assertTrue(toString.contains("VARCHAR"));
        assertTrue(toString.contains("true"));
    }
}