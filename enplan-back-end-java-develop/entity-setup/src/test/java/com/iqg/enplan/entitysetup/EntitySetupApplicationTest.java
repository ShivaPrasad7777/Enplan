package com.iqg.enplan.entitysetup;

import org.junit.jupiter.api.Test;
import org.springframework.boot.SpringApplication;
import org.springframework.context.ConfigurableApplicationContext;

import static org.junit.jupiter.api.Assertions.assertNotNull;

/**
 * Unit test for {@link EntitySetupApplication}.
 */
class EntitySetupApplicationTest {

    @Test
    void testMainMethod() {
        // Simulate running the main method
        String[] args = {};
        ConfigurableApplicationContext context = SpringApplication.run(EntitySetupApplication.class, args);

        // Verify that the application context is not null
        assertNotNull(context);

        // Close the context to avoid resource leaks
        context.close();
    }
}