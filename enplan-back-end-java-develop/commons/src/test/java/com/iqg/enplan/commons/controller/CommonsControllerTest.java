package com.iqg.enplan.commons.controller;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Unit tests for {@link CommonsController}.
 * <p>
 * Ensures all controller methods and annotations
 * are fully exercised for comprehensive coverage.
 * </p>
 */
class CommonsControllerTest {

    private CommonsController commonsController;

    @BeforeEach
    void setUp() {
        commonsController = new CommonsController();
    }

    /**
     * Test the hello endpoint to verify basic functionality.
     */
    @Test
    void testHelloEndpoint() {
        String response = commonsController.hello();

        assertEquals("Common Service is Running!", response);
    }

    /**
     * Test controller class-level annotations.
     */
    @Test
    void testControllerAnnotations() {
        // Verify @RestController annotation
        assertTrue(CommonsController.class.isAnnotationPresent(RestController.class));

        // Verify @RequestMapping annotation
        assertTrue(CommonsController.class.isAnnotationPresent(RequestMapping.class));

        // Verify RequestMapping value
        RequestMapping requestMapping =
                CommonsController.class.getAnnotation(RequestMapping.class);
        assertEquals("/commons", requestMapping.value()[0]);
    }

    /**
     * Test method-level annotations for the hello endpoint.
     */
    @Test
    void testEndpointMethodAnnotations() throws NoSuchMethodException {
        // Verify @GetMapping annotation
        java.lang.reflect.Method helloMethod =
                CommonsController.class.getMethod("hello");

        assertTrue(helloMethod.isAnnotationPresent(GetMapping.class));

        // Verify GetMapping value
        GetMapping getMapping = helloMethod.getAnnotation(GetMapping.class);
        assertEquals("/", getMapping.value()[0]);
    }

    /**
     * Test response characteristics and consistency.
     */
    @Test
    void testResponseCharacteristics() {
        // Scenario 1: Basic response validation
        String response = commonsController.hello();

        assertNotNull(response);
        assertFalse(response.isEmpty());
        assertTrue(response.contains("Running"));
    }

    /**
     * Test multiple invocations to ensure consistent behavior.
     */
    @Test
    void testMultipleInvocations() {
        String expectedResponse = "Common Service is Running!";

        for (int i = 0; i < 5; i++) {
            String response = commonsController.hello();
            assertEquals(expectedResponse, response);
        }
    }

    /**
     * Performance testing for endpoint response.
     */
    @Test
    void testEndpointPerformance() {
        long startTime = System.nanoTime();
        commonsController.hello();
        long endTime = System.nanoTime();

        long responseDuration = endTime - startTime;
        assertTrue(responseDuration < 1_000_000,
                "Endpoint response time should be less than 1 millisecond");
    }

    /**
     * Test edge cases and boundary conditions.
     */
    @Test
    void testEdgeCaseScenarios() {
        // Scenario 1: Verify response type
        assertTrue(commonsController.hello() instanceof String);

        // Scenario 2: Verify response content
        String response = commonsController.hello();
        assertTrue(response.contains("Service"));
        assertTrue(response.contains("Running"));
    }

    /**
     * Test extreme input scenarios (though not applicable for this simple method).
     */
    @Test
    void testExtremeInputScenarios() {
        // Verify consistent behavior with multiple rapid invocations
        String[] responses = new String[1000];

        for (int i = 0; i < responses.length; i++) {
            responses[i] = commonsController.hello();
        }

        // Verify all responses are identical
        for (String response : responses) {
            assertEquals("Common Service is Running!", response);
        }
    }

    /**
     * Test the status endpoint to verify basic functionality.
     */
    @Test
    void testStatusEndpoint() {
        String response = commonsController.status();

        assertEquals("Status Ok Common Service is up and running", response);
    }

    /**
     * Test the testing endpoint to verify basic functionality.
     */
    @Test
    void testTestingEndpoint() {
        String response = commonsController.testing();

        assertEquals("Testing Common Service is Up and Running", response);
    }

    /**
     * Test the testSchedulersCommon endpoint to verify basic functionality.
     */
    @Test
    void testTestSchedulersEndpoint() {
        String response = commonsController.testSchedulers();

        assertEquals("Testing testSchedulers for Commons", response);
    }

    /**
     * Test the health endpoint to verify basic functionality.
     */
    @Test
    void testHealthEndpoint() {
        String response = commonsController.health();

        assertEquals("Health Check OK - Commons Service is Healthy.", response);
    }

    /**
     * Test method-level annotations for all endpoints.
     */
    @Test
    void testAllEndpointMethodAnnotations() throws NoSuchMethodException {
        // Verify @GetMapping annotations for all methods
        assertTrue(CommonsController.class.getMethod("status").isAnnotationPresent(GetMapping.class));
        assertTrue(CommonsController.class.getMethod("testing").isAnnotationPresent(GetMapping.class));
        assertTrue(CommonsController.class.getMethod("testSchedulers").isAnnotationPresent(GetMapping.class));
        assertTrue(CommonsController.class.getMethod("health").isAnnotationPresent(GetMapping.class));

        // Verify GetMapping values
        assertEquals("/status", CommonsController.class.getMethod("status").getAnnotation(GetMapping.class).value()[0]);
        assertEquals("/testing", CommonsController.class.getMethod("testing").getAnnotation(GetMapping.class).value()[0]);
        assertEquals("/testSchedulersCommon", CommonsController.class.getMethod("testSchedulers").getAnnotation(GetMapping.class).value()[0]);
        assertEquals("/health", CommonsController.class.getMethod("health").getAnnotation(GetMapping.class).value()[0]);
    }
}