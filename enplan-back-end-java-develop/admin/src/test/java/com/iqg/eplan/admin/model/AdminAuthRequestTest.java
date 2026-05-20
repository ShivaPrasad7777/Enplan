package com.iqg.eplan.admin.model;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Unit tests for {@link AdminAuthRequest}.
 * Covers constructor, getter and setter methods.
 */
class AdminAuthRequestTest {

    /**
     * Tests all-args constructor and getter methods.
     */
    @Test
    void testConstructorAndGetters() {
        AdminAuthRequest request = new AdminAuthRequest("admin", "securePass", true);

        assertEquals("admin", request.getLoginID());
        assertEquals("securePass", request.getPassword());
        assertTrue(request.isWithAccessPermissions());
    }

    /**
     * Tests setter methods and verifies changes through getters.
     */
    @Test
    void testSetters() {
        AdminAuthRequest request = new AdminAuthRequest("user", "1234", false);

        request.setLoginID("newUser");
        request.setPassword("newPass");
        request.setWithAccessPermissions(true);

        assertEquals("newUser", request.getLoginID());
        assertEquals("newPass", request.getPassword());
        assertTrue(request.isWithAccessPermissions());
    }
}