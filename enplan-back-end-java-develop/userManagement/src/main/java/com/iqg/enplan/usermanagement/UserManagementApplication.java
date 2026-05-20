package com.iqg.enplan.usermanagement;

import com.iqg.enplan.commons.service.GenericHierarchyService;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.ComponentScan;
import org.springframework.context.annotation.FilterType;
import org.springframework.jdbc.core.JdbcTemplate;

@SpringBootApplication
@ComponentScan(
    basePackages = {
        "com.iqg.enplan.usermanagement",
        "com.iqg.enplan.commons.dto",
        "com.iqg.enplan.commons.factory",
        "com.iqg.enplan.commons.converter"
    },
    excludeFilters = {
        @ComponentScan.Filter(
            type = FilterType.REGEX,
            pattern = "com\\.iqg\\.enplan\\.commons\\.(config|client|controller|exception|model|repository|flyway|service\\.(?!GenericHierarchyService)).*"
        )
    }
)
public class UserManagementApplication {
    public static void main(String[] args) {
        SpringApplication.run(UserManagementApplication.class, args);
    }
    
    /**
     * Manually create GenericHierarchyService bean to avoid scanning other services
     * that have dependencies we don't need (like AuthClient).
     */
    @Bean
    public GenericHierarchyService genericHierarchyService(JdbcTemplate jdbcTemplate) {
        return new GenericHierarchyService(jdbcTemplate);
    }
}
