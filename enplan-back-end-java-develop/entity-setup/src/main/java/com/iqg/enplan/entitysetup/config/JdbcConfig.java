package com.iqg.enplan.entitysetup.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.jdbc.core.JdbcTemplate;

import javax.sql.DataSource;

/**
 * Configuration class for JDBC-related beans.
 * Ensures JdbcTemplate is available for custom SQL queries.
 */
@Configuration
public class JdbcConfig {

    /**
     * Creates a JdbcTemplate bean using the configured DataSource.
     * This allows us to use custom SQL queries instead of JPA.
     */
    @Bean
    public JdbcTemplate jdbcTemplate(DataSource dataSource) {
        return new JdbcTemplate(dataSource);
    }
}
