package com.iqg.enplan.commons.dto;

import org.junit.jupiter.api.Test;
import java.util.ArrayList;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Comprehensive unit tests for {@link Query} and its nested classes.
 * <p>
 * Ensures all constructors, getters, setters, and core functionalities
 * are fully exercised for 100% code coverage.
 * </p>
 */
class QueryTest {

    /**
     * Test Query class basic functionality and default state.
     */
    @Test
    void testQueryClassBasicFunctionality() {
        // Arrange
        Query query = new Query();

        // Assert default state
        assertNull(query.getOptions());
        assertNull(query.getColumns());
    }

    /**
     * Test Query class setters and getters.
     */
    @Test
    void testQueryClassSettersAndGetters() {
        // Arrange
        Query query = new Query();

        // Prepare test data
        Query.Options options = new Query.Options();
        List<Query.Column> columns = new ArrayList<>();
        List<Query.CaseStatement> caseStatements = new ArrayList<>();
        List<String> tables = new ArrayList<>();
        Query.SearchFilter searchFilter = new Query.SearchFilter();
        List<Query.Join> joins = new ArrayList<>();
        List<Query.OrderBy> orderBy = new ArrayList<>();

        // Act
        query.setOptions(options);
        query.setColumns(columns);
        query.setCaseStatements(caseStatements);
        query.setTables(tables);
        query.setSearchFilter(searchFilter);
        query.setJoins(joins);
        query.setOrderBy(orderBy);
        query.setPage(5);
        query.setPageSize(10);

        // Assert
        assertSame(options, query.getOptions());
        assertSame(columns, query.getColumns());
        assertSame(caseStatements, query.getCaseStatements());
        assertSame(tables, query.getTables());
        assertSame(searchFilter, query.getSearchFilter());
        assertSame(joins, query.getJoins());
        assertSame(orderBy, query.getOrderBy());
        assertEquals(5, query.getPage());
        assertEquals(10, query.getPageSize());
    }

    /**
     * Test Options nested class functionality.
     */
    @Test
    void testOptionsNestedClass() {
        // Arrange
        Query.Options options = new Query.Options();
        Query.Options.Top top = new Query.Options.Top();

        // Act
        options.setDistinct(true);
        top.setValue(10);
        top.setPercent(true);
        options.setTop(top);

        // Assert
        assertTrue(options.isDistinct());
        assertNotNull(options.getTop());
        assertEquals(10, options.getTop().getValue());
        assertTrue(options.getTop().isPercent());
    }

    /**
     * Test Column nested class functionality.
     */
    @Test
    void testColumnNestedClass() {
        // Arrange
        Query.Column column = new Query.Column();

        // Act
        column.setDboName("testDbo");
        column.setColumnName("testColumn");
        column.setDataType("VARCHAR");
        column.setAliasName("aliasTest");
        column.setOutput(true);
        column.setAggregateFunction("SUM");
        column.setGroupBy(false);

        // Assert
        assertEquals("testDbo", column.getDboName());
        assertEquals("testColumn", column.getColumnName());
        assertEquals("VARCHAR", column.getDataType());
        assertEquals("aliasTest", column.getAliasName());
        assertTrue(column.isOutput());
        assertEquals("SUM", column.getAggregateFunction());
        assertFalse(column.isGroupBy());
    }

    /**
     * Test CaseStatement nested class functionality.
     */
    @Test
    void testCaseStatementNestedClass() {
        // Arrange
        Query.CaseStatement caseStatement = new Query.CaseStatement();
        List<Query.CaseStatement.Case> cases = new ArrayList<>();
        Query.CaseStatement.ElseResult elseResult = new Query.CaseStatement.ElseResult();

        // Act
        caseStatement.setColumnAlias("testAlias");
        caseStatement.setCases(cases);
        elseResult.setDboName("elseDbo");
        elseResult.setColumnName("elseColumn");
        caseStatement.setElseResult(elseResult);

        // Assert
        assertEquals("testAlias", caseStatement.getColumnAlias());
        assertSame(cases, caseStatement.getCases());
        assertNotNull(caseStatement.getElseResult());
        assertEquals("elseDbo", caseStatement.getElseResult().getDboName());
        assertEquals("elseColumn", caseStatement.getElseResult().getColumnName());
    }

    /**
     * Test SearchFilter nested class functionality.
     */
    @Test
    void testSearchFilterNestedClass() {
        // Arrange
        Query.SearchFilter searchFilter = new Query.SearchFilter();
        List<Query.SearchFilter.Filter> filters = new ArrayList<>();
        Query.SearchFilter.Filter filter = new Query.SearchFilter.Filter();

        // Act
        searchFilter.setConditionOperator(1);
        filter.setPropertyName("testProperty");
        filter.setOperator(2);
        filter.setValue("testValue");
        filter.setDataType(3);
        filter.setCaseSensitive(true);
        filter.setSearchFilter("testSearchFilter");
        filters.add(filter);
        searchFilter.setFilters(filters);

        // Assert
        assertEquals(1, searchFilter.getConditionOperator());
        assertFalse(searchFilter.getFilters().isEmpty());
        assertEquals("testProperty", searchFilter.getFilters().get(0).getPropertyName());
        assertEquals(2, searchFilter.getFilters().get(0).getOperator());
        assertEquals("testValue", searchFilter.getFilters().get(0).getValue());
        assertEquals(3, searchFilter.getFilters().get(0).getDataType());
        assertTrue(searchFilter.getFilters().get(0).isCaseSensitive());
        assertEquals("testSearchFilter", searchFilter.getFilters().get(0).getSearchFilter());
    }

    /**
     * Test Join nested class functionality.
     */
    @Test
    void testJoinNestedClass() {
        // Arrange
        Query.Join join = new Query.Join();
        Query.Column leftColumn = new Query.Column();
        Query.Column rightColumn = new Query.Column();
        Query.SearchFilter searchFilter = new Query.SearchFilter();

        // Act
        join.setJoinType("INNER");
        leftColumn.setColumnName("leftCol");
        rightColumn.setColumnName("rightCol");
        join.setLeftColumn(leftColumn);
        join.setCriteria("ON");
        join.setRightColumn(rightColumn);
        join.setSearchFilter(searchFilter);

        // Assert
        assertEquals("INNER", join.getJoinType());
        assertEquals("leftCol", join.getLeftColumn().getColumnName());
        assertEquals("ON", join.getCriteria());
        assertEquals("rightCol", join.getRightColumn().getColumnName());
        assertSame(searchFilter, join.getSearchFilter());
    }

    /**
     * Test OrderBy nested class functionality.
     */
    @Test
    void testOrderByNestedClass() {
        // Arrange
        Query.OrderBy orderBy = new Query.OrderBy();

        // Act
        orderBy.setColumnName("testColumn");
        orderBy.setSortType(1);

        // Assert
        assertEquals("testColumn", orderBy.getColumnName());
        assertEquals(1, orderBy.getSortType());
    }

    /**
     * Comprehensive test for nested class interactions.
     */
    @Test
    void testNestedClassInteractions() {
        // Create a comprehensive query with all nested components
        Query query = new Query();

        // Prepare nested objects
        Query.Options options = new Query.Options();
        options.setDistinct(true);

        Query.Column column = new Query.Column();
        column.setColumnName("testColumn");

        Query.CaseStatement caseStatement = new Query.CaseStatement();

        Query.SearchFilter searchFilter = new Query.SearchFilter();

        Query.Join join = new Query.Join();

        Query.OrderBy orderBy = new Query.OrderBy();
        orderBy.setColumnName("sortColumn");

        // Set up query
        query.setOptions(options);
        query.setColumns(List.of(column));
        query.setCaseStatements(List.of(caseStatement));
        query.setTables(List.of("table1", "table2"));
        query.setSearchFilter(searchFilter);
        query.setJoins(List.of(join));
        query.setOrderBy(List.of(orderBy));
        query.setPage(1);
        query.setPageSize(10);

        // Assert comprehensive setup
        assertNotNull(query.getOptions());
        assertFalse(query.getColumns().isEmpty());
        assertFalse(query.getCaseStatements().isEmpty());
        assertFalse(query.getTables().isEmpty());
        assertNotNull(query.getSearchFilter());
        assertFalse(query.getJoins().isEmpty());
        assertFalse(query.getOrderBy().isEmpty());
        assertEquals(1, query.getPage());
        assertEquals(10, query.getPageSize());
    }
}
