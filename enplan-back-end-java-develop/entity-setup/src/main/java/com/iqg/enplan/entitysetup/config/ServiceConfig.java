package com.iqg.enplan.entitysetup.config;

import com.iqg.enplan.entitysetup.service.EntityHierarchyService;
import com.iqg.enplan.entitysetup.service.impl.EntityHierarchyJdbcServiceImpl;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Primary;

/**
 * Configuration class for service implementations.
 * Allows easy switching between different service implementations.
 */
@Configuration
public class ServiceConfig {

    /**
     * Sets the JDBC service as the primary implementation.
     * This service provides the best performance using advanced SQL with CTEs.
     */
    @Bean
    @Primary
    public EntityHierarchyService entityHierarchyService(EntityHierarchyJdbcServiceImpl jdbcService) {
        return jdbcService;
    }


}
