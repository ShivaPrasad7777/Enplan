package com.iqg.eplan.admin.exception;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class AuthenticationExceptionTest {

    @Test
    void testAuthenticationExceptionMessage() {
        String expectedMessage = "Invalid credentials";
        AuthenticationException exception = new AuthenticationException(expectedMessage);
        assertNotNull(exception);
        assertEquals(expectedMessage, exception.getMessage());
    }
}