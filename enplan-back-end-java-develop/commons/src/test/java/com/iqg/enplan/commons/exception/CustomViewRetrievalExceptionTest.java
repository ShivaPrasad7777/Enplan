package com.iqg.enplan.commons.exception;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Unit tests for {@link CustomViewRetrievalException}.
 * Ensures correct message and cause propagation through constructors.
 */
class CustomViewRetrievalExceptionTest {

    /**
     * Test constructor that accepts only a message.
     * Verifies that the message is correctly passed and no cause is set.
     */
    @Test
    @DisplayName("Test exception with message only")
    void testExceptionWithMessage() {
        String errorMessage = "View retrieval failed";
        CustomViewRetrievalException exception = new CustomViewRetrievalException(errorMessage);

        assertEquals(errorMessage, exception.getMessage());
        assertNull(exception.getCause());
    }

    /**
     * Test constructor that accepts both message and cause.
     * Verifies that both message and cause are correctly stored.
     */
    @Test
    @DisplayName("Test exception with message and cause")
    void testExceptionWithMessageAndCause() {
        String errorMessage = "Database error";
        Throwable cause = new RuntimeException("Connection timed out");

        CustomViewRetrievalException exception = new CustomViewRetrievalException(errorMessage, cause);

        assertEquals(errorMessage, exception.getMessage());
        assertEquals(cause, exception.getCause());
    }
}
