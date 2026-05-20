package com.iqg.enplan.commons.exception;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Unit test class for {@link AuthenticationException}.
 * <p>
 * Tests constructors of the AuthenticationException class, verifying
 * correct assignment of message and cause.
 * </p>
 */
class AuthenticationExceptionTest {

    /**
     * Tests the constructor that accepts only a message.
     * Verifies that the message is set correctly and cause is null.
     */
    @Test
    void testConstructorWithMessage() {
        String message = "Authentication failed";
        AuthenticationException exception = new AuthenticationException(message);
        assertEquals(message, exception.getMessage());
        assertNull(exception.getCause());
    }

    /**
     * Tests the constructor that accepts a message and a cause.
     * Verifies that both message and cause are set correctly.
     */
    @Test
    void testConstructorWithMessageAndCause() {
        String message = "Authentication failed due to timeout";
        Throwable cause = new RuntimeException("Timeout error");
        AuthenticationException exception = new AuthenticationException(message, cause);
        assertEquals(message, exception.getMessage());
        assertEquals(cause, exception.getCause());
    }
}
