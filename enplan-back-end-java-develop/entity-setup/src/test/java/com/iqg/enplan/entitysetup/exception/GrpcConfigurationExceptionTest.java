package com.iqg.enplan.entitysetup.exception;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class GrpcConfigurationExceptionTest {

    @Test
    void constructor_withMessage_setsMessage() {
        GrpcConfigurationException ex = new GrpcConfigurationException("config failed");
        assertEquals("config failed", ex.getMessage());
        assertNull(ex.getCause());
    }

    @Test
    void constructor_withMessageAndCause_setsBoth() {
        RuntimeException cause = new RuntimeException("root");
        GrpcConfigurationException ex = new GrpcConfigurationException("config failed", cause);
        assertEquals("config failed", ex.getMessage());
        assertSame(cause, ex.getCause());
    }
}

