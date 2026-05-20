package com.iqg.enplan.commons.exception;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Unit tests for {@link TableCreationException}.
 * <p>
 * Verifies the behavior of constructors with message and cause parameters.
 * </p>
 */
class TableCreationExceptionTest {

    /**
     * Tests the {@link TableCreationException} constructor with only a message.
     * <p>
     * Verifies that the exception message is correctly set and cause is {@code null}.
     * </p>
     */
    @Test
    void testConstructor_WithMessage() {
        String message = "Table creation failed";

        TableCreationException ex = new TableCreationException(message);

        assertEquals(message, ex.getMessage());
        assertNull(ex.getCause());
    }

    /**
     * Tests the {@link TableCreationException} constructor with both message and cause.
     * <p>
     * Verifies that the exception message and cause are correctly set.
     * </p>
     */
    @Test
    void testConstructor_WithMessageAndCause() {
        String message = "Table creation failed";
        Throwable cause = new RuntimeException("Root cause");

        TableCreationException ex = new TableCreationException(message, cause);

        assertEquals(message, ex.getMessage());
        assertEquals(cause, ex.getCause());
    }
}
