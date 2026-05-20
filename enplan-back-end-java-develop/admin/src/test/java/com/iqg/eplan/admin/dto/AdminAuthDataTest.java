package com.iqg.eplan.admin.dto;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

/**
 * Unit test class for {@link AdminAuthData} DTO.
 * <p>
 * This class tests the functionality of the AdminAuthData class,
 * specifically focusing on the getter and setter for the JWT token.
 * </p>
 */
class AdminAuthDataTest {

    /** Instance of AdminAuthData to be tested. */
    private AdminAuthData adminAuthData;

    /** Sample JWT token used for testing. */
    private static final String TEST_JWT_TOKEN = "sample.jwt.token";

    /**
     * Sets up a new instance of {@link AdminAuthData} before each test.
     */
    @BeforeEach
    void setUp() {
        // Create a new instance before each test
        adminAuthData = new AdminAuthData();
    }

    /**
     * Tests that the default constructor creates a non-null instance of {@link AdminAuthData}.
     */
    @Test
    void testDefaultConstructor() {
        // Verify that a new instance can be created
        assertNotNull(adminAuthData);
    }

    /**
     * Tests the {@link AdminAuthData#setJwtToken(String)} and
     * {@link AdminAuthData#getJwtToken()} methods with a valid JWT token.
     */
    @Test
    void testSetJwtToken() {
        // Test setting the JWT token
        adminAuthData.setJwtToken(TEST_JWT_TOKEN);

        // Verify that the token was set correctly
        assertEquals(TEST_JWT_TOKEN, adminAuthData.getJwtToken());
    }

    /**
     * Tests setting and getting a null JWT token value.
     * Ensures that the class correctly handles null tokens.
     */
    @Test
    void testNullJwtToken() {
        // Test setting and getting null token
        adminAuthData.setJwtToken(null);

        // Verify null can be set and retrieved
        assertNull(adminAuthData.getJwtToken());
    }

    /**
     * Tests multiple updates to the JWT token value to verify
     * that the setter correctly updates the value each time.
     */
    @Test
    void testMultipleTokenUpdates() {
        // Test multiple token updates
        String firstToken = "first.token";
        String secondToken = "second.token";

        adminAuthData.setJwtToken(firstToken);
        assertEquals(firstToken, adminAuthData.getJwtToken());

        adminAuthData.setJwtToken(secondToken);
        assertEquals(secondToken, adminAuthData.getJwtToken());
    }
}