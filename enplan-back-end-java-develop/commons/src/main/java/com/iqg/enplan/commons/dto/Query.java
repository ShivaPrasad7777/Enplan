package com.iqg.enplan.commons.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

import java.util.ArrayList;
import java.util.List;

/**
 * Represents a complex SQL query definition used to create views dynamically.
 * This class supports options like DISTINCT, column selections, joins, filters,
 * ordering, pagination, and CASE statements.
 */
@Data
@JsonInclude(JsonInclude.Include.NON_NULL)
public class Query {

    /**
     * Additional SQL options such as DISTINCT and TOP clause.
     */
    @SuppressWarnings("unused")
    private Options options;

    /**
     * List of columns to be selected in the view.
     */
    @SuppressWarnings("unused")
    private List<Column> columns;

    /**
     * List of CASE statements to be applied on the data.
     */
    @SuppressWarnings("unused")
    private List<CaseStatement> caseStatements = new ArrayList<>();

    /**
     * List of table names involved in the query.
     */
    @SuppressWarnings("unused")
    private List<String> tables;

    /**
     * Global search filter conditions for the entire query.
     */
    @SuppressWarnings("unused")
    private SearchFilter searchFilter;

    /**
     * Join conditions used in the query.
     */
    @SuppressWarnings("unused")
    private List<Join> joins;

    /**
     * Order-by clause for sorting the result set.
     */
    @SuppressWarnings("unused")
    private List<OrderBy> orderBy;

    /**
     * The current page number for paginated queries.
     */
    @SuppressWarnings("unused")
    private int page;

    /**
     * The number of records per page for pagination.
     */
    @SuppressWarnings("unused")
    private int pageSize;

    // ====== Nested Classes ======

    /**
     * Represents SQL options like DISTINCT and TOP.
     */
    @Data
    @JsonInclude(JsonInclude.Include.NON_EMPTY)
    public static class Options {
        /**
         * Indicates whether the query should return distinct rows.
         */
        @SuppressWarnings("unused")
        private boolean isDistinct;

        /**
         * Specifies TOP N or TOP N PERCENT logic.
         */
        @SuppressWarnings("unused")
        private Top top;

        /**
         * Defines the TOP clause value and percent flag.
         */
        @Data
        @JsonInclude(JsonInclude.Include.NON_EMPTY)
        public static class Top {
            /**
             * The numeric value for TOP (e.g., 10 or 20).
             */
            @SuppressWarnings("unused")
            private int value;

            /**
             * If true, the value is treated as a percentage.
             */
            @SuppressWarnings("unused")
            private boolean isPercent;
        }
    }

    /**
     * Represents a column used in SELECT clause.
     */
    @Data
    @JsonInclude(JsonInclude.Include.NON_EMPTY)
    @SuppressWarnings("unused")
    public static class Column {
        private String dboName;
        private String columnName;
        private String dataType;
        private String aliasName;
        private boolean output;
        private String aggregateFunction;
        private boolean groupBy;
        private int index;
        // `isEditable` removed as an instance field because callers only
        // set it briefly and it's not read elsewhere. Callers should
        // compute `boolean isEditable` as a local variable when needed.
        // Keep a no-op setter to preserve existing call sites that set
        // the property (avoids cascading code changes in many places).
        public void setEditable(boolean editable) {
            // intentionally no-op: `isEditable` is computed locally where required
        }
    }

    /**
     * Represents a SQL CASE statement with WHEN-THEN-ELSE conditions.
     */
    @Data
    @JsonInclude(JsonInclude.Include.NON_NULL)
    @SuppressWarnings("unused")
    public static class CaseStatement {
        private String columnAlias;
        private List<Case> cases;

        /**
         * Represents the ELSE part of the CASE statement.
         */
        @JsonProperty("else")
        private ElseResult elseResult;

        /**
         * A single WHEN-THEN pair in the CASE statement.
         */
        @Data
        @JsonInclude(JsonInclude.Include.NON_EMPTY)
        @SuppressWarnings("unused")
        public static class Case {
            private WhenCondition whenCondition;
            private ThenResult thenResult;
        }

        /**
         * The WHEN condition inside a CASE.
         */
        @Data
        @JsonInclude(JsonInclude.Include.NON_EMPTY)
        @SuppressWarnings("unused")
        public static class WhenCondition {
            private String dboName;
            private String columnName;
            private int operator;
            private String value;
            private int dataType;
            private boolean caseSensitive;
        }

        /**
         * The THEN result inside a CASE.
         */
        @Data
        @JsonInclude(JsonInclude.Include.NON_EMPTY)
        @SuppressWarnings("unused")
        public static class ThenResult {
            private String dboName;
            private String columnName;
        }

        /**
         * The ELSE result in a CASE statement.
         */
        @Data
        @JsonInclude(JsonInclude.Include.NON_EMPTY)
        @SuppressWarnings("unused")
        public static class ElseResult {
            private String dboName;
            private String columnName;
        }
    }

    /**
     * Represents filters applied globally or within a JOIN.
     */
    @Data
    @JsonInclude(JsonInclude.Include.NON_NULL)
    @SuppressWarnings("unused")
    public static class SearchFilter {
        private int conditionOperator;

        /**
         * A list of individual filter conditions.
         */
        @JsonProperty(required = true)
        private List<Filter> filters = new ArrayList<>();

        /**
         * A single filter condition.
         */
        @Data
        @JsonInclude(JsonInclude.Include.NON_NULL)
        @SuppressWarnings("unused")
        public static class Filter {
            private String propertyName;
            private int operator;
            private String value;
            private int dataType;
            private boolean caseSensitive;
            private String searchFilter;
        }
    }

    /**
     * Represents a JOIN between two tables in the query.
     */
    @Data
    @JsonInclude(JsonInclude.Include.NON_NULL)
    @SuppressWarnings("unused")
    public static class Join {
        private String joinType;
        private Column leftColumn;
        private String criteria;
        private Column rightColumn;
        private SearchFilter searchFilter;
    }

    /**
     * Represents sorting options for the query result.
     */
    @Data
    @JsonInclude(JsonInclude.Include.NON_EMPTY)
    @SuppressWarnings("unused")
    public static class OrderBy {
        private String columnName;

        /**
         * 0 for ascending, 1 for descending (or your custom enum or convention).
         */
        private int sortType;
    }
}
