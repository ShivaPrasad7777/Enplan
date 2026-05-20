package com.iqg.enplan.commons.model;

import lombok.Data;

@Data
public class PageLock {
    /**
     * Page identifier. Kept for JDBC mapping via BeanPropertyRowMapper
     * and for compatibility with the SQL query aliases in queries.properties.
     * Accessed reflectively by the repository and service layer; not referenced
     * directly in some compilation units which can trigger Sonar "unused".
     */
    @SuppressWarnings("unused")
    private String pageId;

    /**
     * JSON representation of page parameters. Kept for JDBC mapping and
     * repository operations. Not referenced directly by static analysis
     * but required for DB reads/writes.
     */
    @SuppressWarnings("unused")
    private String parametersJson;

    /**
     * Lock state for the page/parameters combination. Kept for JDBC mapping.
     */
    @SuppressWarnings("unused")
    private boolean locked;
}
