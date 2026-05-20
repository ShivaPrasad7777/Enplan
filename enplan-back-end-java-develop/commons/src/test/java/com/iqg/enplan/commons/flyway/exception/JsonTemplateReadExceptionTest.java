package com.iqg.enplan.commons.flyway.exception;


import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class JsonTemplateReadExceptionTest {

    @Test
    void testConstructorWithMessageAndCause() {
        String errorMessage = "Failed to read JSON template";
        Throwable cause = new RuntimeException("File not found");

        JsonTemplateReadException exception = new JsonTemplateReadException(errorMessage, cause);

        assertEquals(errorMessage, exception.getMessage());
        assertEquals(cause, exception.getCause());
    }

    @Test
    void testConstructorWithMessageOnly() {
        JsonTemplateReadException exception = new JsonTemplateReadException("only message");
        assertEquals("only message", exception.getMessage());
        assertNull(exception.getCause());
    }
}

