package com.iqg.enplan.commons.exception;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class ViewCreationExceptionTest {

    @Test
    void constructor_withMessage_shouldSetMessage() {
        String message = "View creation failed";
        ViewCreationException exception = new ViewCreationException(message);

        assertEquals(message, exception.getMessage());
        assertNull(exception.getCause());
    }

    @Test
    void constructor_withMessageAndCause_shouldSetMessageAndCause() {
        String message = "View creation failed";
        Throwable cause = new RuntimeException("Underlying cause");

        ViewCreationException exception = new ViewCreationException(message, cause);

        assertEquals(message, exception.getMessage());
        assertEquals(cause, exception.getCause());
    }
}
