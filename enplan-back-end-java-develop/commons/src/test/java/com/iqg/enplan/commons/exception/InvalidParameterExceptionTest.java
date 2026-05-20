package com.iqg.enplan.commons.exception;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

/**
 * Test class for the InvalidParameterException.
 *
 * This test suite verifies the behavior of the InvalidParameterException class,
 * ensuring that both constructors correctly format error messages and set
 * the appropriate error code. The tests cover both the parameter/reason
 * constructor and the direct message constructor.
 */
class InvalidParameterExceptionTest {
    /**
     * Tests the constructor that accepts parameter name and reason.
     *
     * This test verifies that when creating an exception with a specific
     * parameter name and reason, the message is correctly formatted to
     * include both values, and the error code is set to "INVALID_PARAMETER".
     */
    @Test
    void testConstructorWithParameterAndReason() {
        InvalidParameterException ex = new InvalidParameterException("username", "must not be null");

        assertTrue(ex.getMessage().contains("Invalid parameter 'username': must not be null"));
        assertEquals("INVALID_PARAMETER", ex.getErrorCode()); // Assuming getErrorCode() exists in PackageCreationException
    }

    /**
     * Tests the constructor that accepts a custom message directly.
     *
     * This test ensures that when creating an exception with a custom
     * message, the message is used exactly as provided without any
     * additional formatting, and the error code is still set to
     * "INVALID_PARAMETER" as expected.
     */
    @Test
    void testConstructorWithMessageOnly() {
        InvalidParameterException ex = new InvalidParameterException("Custom error message");

        assertEquals("Custom error message", ex.getMessage());
        assertEquals("INVALID_PARAMETER", ex.getErrorCode()); // Assuming getErrorCode() exists
    }
}
