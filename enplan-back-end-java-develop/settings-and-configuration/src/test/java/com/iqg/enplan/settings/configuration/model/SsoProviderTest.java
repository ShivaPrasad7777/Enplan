package com.iqg.enplan.settings.configuration.model;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class SsoProviderTest {
    @Test
    @DisplayName("Test all constructors")
    void testConstructors() {
        SsoProvider empty = new SsoProvider();
        assertNull(empty.getProviderId());
        assertNull(empty.getName());

        SsoProvider full = new SsoProvider(2L, "google");
        assertEquals(2L, full.getProviderId());
        assertEquals("google", full.getName());
    }

    @Test
    @DisplayName("Test equals, hashCode, toString")
    void testEqualsHashCodeToString() {
        SsoProvider p1 = new SsoProvider(3L, "okta");
        SsoProvider p2 = new SsoProvider(3L, "okta");
        assertEquals(p1, p2);
        assertEquals(p1.hashCode(), p2.hashCode());
        assertTrue(p1.toString().contains("okta"));
    }

    private SsoProvider provider;

    @BeforeEach
    void setUp() {
        provider = new SsoProvider();
    }

    @Test
    @DisplayName("Test getters and setters")
    void testGettersAndSetters() {
        provider.setProviderId(1L);
        provider.setName("microsoft");

        assertEquals(1L, provider.getProviderId());
        assertEquals("microsoft", provider.getName());
    }
}

