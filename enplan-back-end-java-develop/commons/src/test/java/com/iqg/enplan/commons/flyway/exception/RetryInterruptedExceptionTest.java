package com.iqg.enplan.commons.flyway.exception;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class RetryInterruptedExceptionTest {

    @Test
    void testConstructorWithMessageAndCause() {
        String message = "Retry operation was interrupted";
        Throwable cause = new InterruptedException("Thread interrupted");

        RetryInterruptedException exception = new RetryInterruptedException(message, cause);

        assertEquals(message, exception.getMessage());
        assertEquals(cause, exception.getCause());
    }

    @Test
    void testConstructorWithMessageOnly() {
        RetryInterruptedException exception = new RetryInterruptedException("only message");
        assertEquals("only message", exception.getMessage());
        assertNull(exception.getCause());
    }
}
