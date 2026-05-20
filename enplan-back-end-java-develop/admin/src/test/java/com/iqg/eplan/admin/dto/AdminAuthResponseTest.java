package com.iqg.eplan.admin.dto;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

/**
 * Unit test class for {@link AdminAuthResponse} DTO.
 * <p>
 * This test class verifies the behavior of the AdminAuthResponse class,
 * including its getters and setters for status, message, and data fields.
 * </p>
 */
class AdminAuthResponseTest {

    /** Instance of AdminAuthResponse to be tested. */
    private AdminAuthResponse adminAuthResponse;

    /** Test constant representing a successful status. */
    private static final String TEST_STATUS = "SUCCESS";

    /** Test constant representing a successful message. */
    private static final String TEST_MESSAGE = "Authentication successful";

    /** Test constant representing an updated failed status. */
    private static final String UPDATED_STATUS = "FAILED";

    /** Test constant representing an updated failed message. */
    private static final String UPDATED_MESSAGE = "Authentication failed";

    /**
     * Sets up a new instance of {@link AdminAuthResponse} before each test.
     */
    @BeforeEach
    void setUp() {
        // Create a new instance before each test
        adminAuthResponse = new AdminAuthResponse();
    }

    /**
     * Tests that the default constructor creates a non-null instance of {@link AdminAuthResponse}.
     */
    @Test
    void testDefaultConstructor() {
        assertNotNull(adminAuthResponse);
    }

    /**
     * Tests setting and getting the status field of {@link AdminAuthResponse}.
     */
    @Test
    void testSetAndGetStatus() {
        adminAuthResponse.setStatus(TEST_STATUS);
        assertEquals(TEST_STATUS, adminAuthResponse.getStatus());
    }

    /**
     * Tests setting and getting the message field of {@link AdminAuthResponse}.
     */
    @Test
    void testSetAndGetMessage() {
        adminAuthResponse.setMessage(TEST_MESSAGE);
        assertEquals(TEST_MESSAGE, adminAuthResponse.getMessage());
    }

    /**
     * Tests setting and getting the data field of {@link AdminAuthResponse}.
     * Verifies that the nested {@link AdminAuthData} is correctly handled.
     */
    @Test
    void testSetAndGetData() {
        AdminAuthData testData = new AdminAuthData();
        testData.setJwtToken("sample.jwt.token");

        adminAuthResponse.setData(testData);

        assertNotNull(adminAuthResponse.getData());
        assertEquals("sample.jwt.token", adminAuthResponse.getData().getJwtToken());
    }

    /**
     * Tests multiple updates to the status field to ensure setter properly updates the value.
     */
    @Test
    void testMultipleStatusUpdates() {
        adminAuthResponse.setStatus(TEST_STATUS);
        assertEquals(TEST_STATUS, adminAuthResponse.getStatus());

        adminAuthResponse.setStatus(UPDATED_STATUS);
        assertEquals(UPDATED_STATUS, adminAuthResponse.getStatus());
    }

    /**
     * Tests multiple updates to the message field to ensure setter properly updates the value.
     */
    @Test
    void testMultipleMessageUpdates() {
        adminAuthResponse.setMessage(TEST_MESSAGE);
        assertEquals(TEST_MESSAGE, adminAuthResponse.getMessage());

        adminAuthResponse.setMessage(UPDATED_MESSAGE);
        assertEquals(UPDATED_MESSAGE, adminAuthResponse.getMessage());
    }

    /**
     * Tests setting null values to all fields and verifies they are handled correctly.
     */
    @Test
    void testNullValues() {
        adminAuthResponse.setStatus(null);
        adminAuthResponse.setMessage(null);
        adminAuthResponse.setData(null);

        assertNull(adminAuthResponse.getStatus());
        assertNull(adminAuthResponse.getMessage());
        assertNull(adminAuthResponse.getData());
    }

    /**
     * Tests full configuration of the {@link AdminAuthResponse} object,
     * setting all fields and verifying their values.
     */
    @Test
    void testFullObjectConfiguration() {
        AdminAuthData testData = new AdminAuthData();
        testData.setJwtToken("test.jwt.token");

        adminAuthResponse.setStatus(TEST_STATUS);
        adminAuthResponse.setMessage(TEST_MESSAGE);
        adminAuthResponse.setData(testData);

        assertEquals(TEST_STATUS, adminAuthResponse.getStatus());
        assertEquals(TEST_MESSAGE, adminAuthResponse.getMessage());
        assertNotNull(adminAuthResponse.getData());
        assertEquals("test.jwt.token", adminAuthResponse.getData().getJwtToken());
    }
}