package com.iqg.enplan.settings.configuration.model;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class TwoFactorAuthAuthenticatorDetailsTest {

    private TwoFactorAuthAuthenticatorDetails details;
    private TwoFactorAuthConfig config;

    @BeforeEach
    void setUp() {
        details = new TwoFactorAuthAuthenticatorDetails();
        config = new TwoFactorAuthConfig();
        config.setId(1L);
    }

    @Test
    @DisplayName("Test TwoFactorAuthAuthenticatorDetails - Default Constructor")
    void testDefaultConstructor() {
        assertNotNull(details);
        assertNull(details.getConfigId());
    }

    @Test
    @DisplayName("Test TwoFactorAuthAuthenticatorDetails - Setters and Getters")
    void testSettersAndGetters() {
        details.setConfigId(1L);
        details.setTwoFactorAuthConfig(config);
        details.setAuthenticatorType("TOTP");
        details.setTimeSyncTolerance(30);
        details.setMinimumDigitsRequired("6");

        assertEquals(1L, details.getConfigId());
        assertEquals(config, details.getTwoFactorAuthConfig());
        assertEquals("TOTP", details.getAuthenticatorType());
        assertEquals(30, details.getTimeSyncTolerance());
        assertEquals("6", details.getMinimumDigitsRequired());
    }

    @Test
    @DisplayName("Test TwoFactorAuthAuthenticatorDetails - AllArgsConstructor")
    void testAllArgsConstructor() {
        TwoFactorAuthAuthenticatorDetails details = new TwoFactorAuthAuthenticatorDetails(
            1L, config, "TOTP", 30, "6"
        );

        assertEquals(1L, details.getConfigId());
        assertEquals(config, details.getTwoFactorAuthConfig());
        assertEquals("TOTP", details.getAuthenticatorType());
        assertEquals(30, details.getTimeSyncTolerance());
        assertEquals("6", details.getMinimumDigitsRequired());
    }

    @Test
    @DisplayName("Test TwoFactorAuthAuthenticatorDetails - Null Values")
    void testNullValues() {
        details.setConfigId(null);
        details.setTwoFactorAuthConfig(null);
        details.setAuthenticatorType(null);
        details.setTimeSyncTolerance(null);
        details.setMinimumDigitsRequired(null);

        assertNull(details.getConfigId());
        assertNull(details.getTwoFactorAuthConfig());
        assertNull(details.getAuthenticatorType());
        assertNull(details.getTimeSyncTolerance());
        assertNull(details.getMinimumDigitsRequired());
    }

    @Test
    @DisplayName("Test TwoFactorAuthAuthenticatorDetails - Equals and HashCode")
    void testEqualsAndHashCode() {
        TwoFactorAuthAuthenticatorDetails details1 = new TwoFactorAuthAuthenticatorDetails();
        details1.setConfigId(1L);
        details1.setAuthenticatorType("TOTP");

        TwoFactorAuthAuthenticatorDetails details2 = new TwoFactorAuthAuthenticatorDetails();
        details2.setConfigId(1L);
        details2.setAuthenticatorType("TOTP");

        TwoFactorAuthAuthenticatorDetails details3 = new TwoFactorAuthAuthenticatorDetails();
        details3.setConfigId(2L);
        details3.setAuthenticatorType("TOTP");

        assertEquals(details1, details2);
        assertNotEquals(details1, details3);
        assertEquals(details1.hashCode(), details2.hashCode());
    }

    @Test
    @DisplayName("Test TwoFactorAuthAuthenticatorDetails - ToString")
    void testToString() {
        details.setConfigId(1L);
        details.setAuthenticatorType("TOTP");
        String toString = details.toString();
        assertNotNull(toString);
        assertTrue(toString.contains("TwoFactorAuthAuthenticatorDetails"));
    }

    @Test
    @DisplayName("Test equals - self, null and different type")
    void testEqualsSelfNullDifferentType() {
        TwoFactorAuthAuthenticatorDetails a = new TwoFactorAuthAuthenticatorDetails();
        a.setConfigId(5L);
        a.setAuthenticatorType("TOTP");

        // self equality
        assertEquals(a, a);

        // null and different type
        assertNotEquals(a, null);
        assertNotEquals(a, "some string");
    }

    @Test
    @DisplayName("Test equals - null vs non-null fields and symmetric cases")
    void testEqualsNullFieldVariations() {
        TwoFactorAuthAuthenticatorDetails left = new TwoFactorAuthAuthenticatorDetails();
        left.setConfigId(10L);
        left.setAuthenticatorType("TOTP");
        left.setTwoFactorAuthConfig(null);

        TwoFactorAuthAuthenticatorDetails right = new TwoFactorAuthAuthenticatorDetails();
        right.setConfigId(10L);
        right.setAuthenticatorType("TOTP");
        TwoFactorAuthConfig cfg = new TwoFactorAuthConfig();
        cfg.setId(10L);
        right.setTwoFactorAuthConfig(cfg);

        // one side null and the other non-null -> not equal
        assertNotEquals(left, right);
        assertNotEquals(right, left);

        // both non-null and with equal nested id -> equal
        TwoFactorAuthAuthenticatorDetails r2 = new TwoFactorAuthAuthenticatorDetails();
        r2.setConfigId(10L);
        r2.setAuthenticatorType("TOTP");
        TwoFactorAuthConfig cfg2 = new TwoFactorAuthConfig();
        cfg2.setId(10L);
        r2.setTwoFactorAuthConfig(cfg2);
        assertEquals(right, r2);
    }

    @Test
    @DisplayName("Test canEqual false path via subclass")
    void testCanEqualFalseViaSubclass() {
        class NoEqual extends TwoFactorAuthAuthenticatorDetails {
            @Override
            public boolean canEqual(Object other) {
                return false;
            }
        }

        TwoFactorAuthAuthenticatorDetails base = new TwoFactorAuthAuthenticatorDetails();
        base.setConfigId(1L);

        NoEqual ne = new NoEqual();
        ne.setConfigId(1L);

        // subclass's canEqual returns false so the superclass equals(base, ne) path
        // will return false because it calls other.canEqual(this).
        assertFalse(base.equals(ne));

        // confirm canEqual behavior explicitly
        assertFalse(ne.canEqual(base));
        assertTrue(base.canEqual(ne));
    }

    @Test
    @DisplayName("Test hashCode handles null fields")
    void testHashCodeWithNulls() {
        TwoFactorAuthAuthenticatorDetails empty = new TwoFactorAuthAuthenticatorDetails();
        // ensure hashCode does not throw NPE when fields are null
        int h = empty.hashCode();
        assertTrue(h == empty.hashCode());
    }

    
}

