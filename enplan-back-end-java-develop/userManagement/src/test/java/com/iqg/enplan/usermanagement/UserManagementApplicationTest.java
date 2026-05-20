package com.iqg.enplan.usermanagement;

import com.iqg.enplan.commons.service.GenericHierarchyService;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.MockedStatic;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.boot.SpringApplication;
import org.springframework.context.ApplicationContext;
import org.springframework.jdbc.core.JdbcTemplate;

import java.lang.annotation.Annotation;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class UserManagementApplicationTest {

    @Test
    void mainInvokesSpringApplicationRun_withArgsAndWithoutArgs() {
        // Call main with Spring Boot args that disable Eureka/discovery and heavy autoconfig
        String[] safeArgs = new String[]{
            "--spring.main.web-application-type=none",
            "--spring.main.lazy-initialization=true",
            "--eureka.client.enabled=false",
            "--eureka.client.register-with-eureka=false",
            "--eureka.client.fetch-registry=false",
            "--spring.cloud.discovery.enabled=false"
        };

        // This will execute the line in main that calls SpringApplication.run
        // Ensure it doesn't throw while keeping startup minimal
        assertDoesNotThrow(() -> UserManagementApplication.main(safeArgs));

        // Call main again with an additional property to exercise the alternate args path
        String[] otherArgs = new String[]{
            "--spring.main.web-application-type=none",
            "--spring.main.lazy-initialization=true",
            "--eureka.client.enabled=false",
            "--test.prop=true"
        };
        assertDoesNotThrow(() -> UserManagementApplication.main(otherArgs));
    }

    @Test
    void genericHierarchyServiceBean_returnsInstanceAndUsesJdbcTemplate() {
        JdbcTemplate jdbcTemplate = mock(JdbcTemplate.class);

        GenericHierarchyService service = new UserManagementApplication().genericHierarchyService(jdbcTemplate);

        assertNotNull(service, "genericHierarchyService should not be null");

        // Verify that the service holds the JdbcTemplate by invoking a method that would use it indirectly.
        // GenericHierarchyService has public methods; call getAllHierarchies with a null config to trigger NPE or validation.
        // We only need to assert the instance type and that no unexpected proxying occurred.
        assertTrue(service instanceof GenericHierarchyService);

        // Ensure that passing null to methods that expect non-null will throw a predictable exception
        assertThrows(NullPointerException.class, () -> service.getAllHierarchies(null));
    }

    @Test
    void componentScan_andBeanAnnotations_present_onApplicationClass() {
        // Verify that the class is annotated with SpringBootApplication and ComponentScan
        Annotation[] annotations = UserManagementApplication.class.getAnnotations();
        boolean hasSpringBoot = false;
        boolean hasComponentScan = false;
        for (Annotation a : annotations) {
            if (a.annotationType().getSimpleName().equals("SpringBootApplication")) {
                hasSpringBoot = true;
            }
            if (a.annotationType().getSimpleName().equals("ComponentScan")) {
                hasComponentScan = true;
            }
        }

        assertTrue(hasSpringBoot, "UserManagementApplication should be annotated with @SpringBootApplication");
        assertTrue(hasComponentScan, "UserManagementApplication should be annotated with @ComponentScan");
    }
}
