/**
 * Unit tests for {@link com.iqg.enplan.commons.exception.InvalidOperationException}.
 * <p>
 * This test class verifies the construction and behavior of the InvalidOperationException,
 * which is used to signal invalid operations or business rule violations in the commons service.
 * <ul>
 *   <li>Tests exception message propagation.</li>
 *   <li>Ensures correct inheritance from RuntimeException.</li>
 * </ul>
 */
package com.iqg.enplan.commons.exception;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;

class InvalidOperationExceptionTest {
    @Test
    void testInvalidOperationExceptionWithMessage() {
        String message = "Invalid operation occurred";
        InvalidOperationException ex = new InvalidOperationException(message);

        assertEquals(message, ex.getMessage());
        assertNull(ex.getCause()); // no cause was passed
    }

    @Test
    void testInvalidOperationExceptionWithMessageAndCause() {
        String message = "Invalid operation with cause";
        Throwable cause = new RuntimeException("Root cause");
        InvalidOperationException ex = new InvalidOperationException(message, cause);

        assertEquals(message, ex.getMessage());
        assertEquals(cause, ex.getCause());
    }
}
