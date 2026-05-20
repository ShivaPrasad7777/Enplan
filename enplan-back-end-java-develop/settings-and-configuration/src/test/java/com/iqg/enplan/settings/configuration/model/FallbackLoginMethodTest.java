package com.iqg.enplan.settings.configuration.model;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class FallbackLoginMethodTest {

    private FallbackLoginMethod method;

    @BeforeEach
    void setUp() {
        method = new FallbackLoginMethod();
    }

    @Test
    @DisplayName("Test default constructor")
    void testDefaultConstructor() {
        assertNotNull(method);
        assertNull(method.getMethodId());
        assertNull(method.getName());
    }

    @Test
    @DisplayName("Test allArgsConstructor")
    void testAllArgsConstructor() {
        FallbackLoginMethod newMethod = new FallbackLoginMethod(1L, "Password Login");
        
        assertEquals(1L, newMethod.getMethodId());
        assertEquals("Password Login", newMethod.getName());
    }

    @Test
    @DisplayName("Test getters and setters")
    void testGettersAndSetters() {
        method.setMethodId(1L);
        method.setName("Email OTP");

        assertEquals(1L, method.getMethodId());
        assertEquals("Email OTP", method.getName());
    }

    @Test
    @DisplayName("Test equals and hashCode")
    void testEqualsAndHashCode() {
        FallbackLoginMethod method1 = new FallbackLoginMethod();
        method1.setMethodId(1L);
        method1.setName("Password Login");

        FallbackLoginMethod method2 = new FallbackLoginMethod();
        method2.setMethodId(1L);
        method2.setName("Password Login");

        FallbackLoginMethod method3 = new FallbackLoginMethod();
        method3.setMethodId(2L);
        method3.setName("Password Login");

        assertEquals(method1, method2);
        assertNotEquals(method1, method3);
        assertEquals(method1.hashCode(), method2.hashCode());
    }

    @Test
    @DisplayName("Test toString")
    void testToString() {
        method.setMethodId(1L);
        method.setName("Password Login");
        String toString = method.toString();
        assertNotNull(toString);
        assertTrue(toString.contains("FallbackLoginMethod"));
    }

    @Test
    @DisplayName("Test null values")
    void testNullValues() {
        method.setMethodId(null);
        method.setName(null);

        assertNull(method.getMethodId());
        assertNull(method.getName());
    }

    @Test
    @DisplayName("Test different fallback methods")
    void testDifferentFallbackMethods() {
        FallbackLoginMethod method1 = new FallbackLoginMethod(1L, "Password Login");
        FallbackLoginMethod method2 = new FallbackLoginMethod(2L, "Email OTP");
        FallbackLoginMethod method3 = new FallbackLoginMethod(3L, "Admin Account");

        assertEquals("Password Login", method1.getName());
        assertEquals("Email OTP", method2.getName());
        assertEquals("Admin Account", method3.getName());
    }
}

