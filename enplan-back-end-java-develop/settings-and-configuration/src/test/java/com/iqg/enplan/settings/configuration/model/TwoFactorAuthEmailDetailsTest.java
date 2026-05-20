package com.iqg.enplan.settings.configuration.model;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class TwoFactorAuthEmailDetailsTest {

    private TwoFactorAuthEmailDetails details;
    private TwoFactorAuthConfig config;

    @BeforeEach
    void setUp() {
        details = new TwoFactorAuthEmailDetails();
        config = new TwoFactorAuthConfig();
        config.setId(1L);
    }

    @Test
    @DisplayName("Test TwoFactorAuthEmailDetails - Default Constructor")
    void testDefaultConstructor() {
        assertNotNull(details);
        assertNull(details.getConfigId());
    }

    @Test
    @DisplayName("Test TwoFactorAuthEmailDetails - Setters and Getters")
    void testSettersAndGetters() {
        details.setConfigId(1L);
        details.setTwoFactorAuthConfig(config);
        details.setEmailSubject("OTP Code");
        details.setEmailBody("Your OTP code is: {otp}");

        assertEquals(1L, details.getConfigId());
        assertEquals(config, details.getTwoFactorAuthConfig());
        assertEquals("OTP Code", details.getEmailSubject());
        assertEquals("Your OTP code is: {otp}", details.getEmailBody());
    }

    @Test
    @DisplayName("Test TwoFactorAuthEmailDetails - AllArgsConstructor")
    void testAllArgsConstructor() {
        TwoFactorAuthEmailDetails details = new TwoFactorAuthEmailDetails(
            1L, config, "OTP Code", "Your OTP code is: {otp}"
        );

        assertEquals(1L, details.getConfigId());
        assertEquals(config, details.getTwoFactorAuthConfig());
        assertEquals("OTP Code", details.getEmailSubject());
        assertEquals("Your OTP code is: {otp}", details.getEmailBody());
    }

    @Test
    @DisplayName("Test TwoFactorAuthEmailDetails - Null Values")
    void testNullValues() {
        details.setConfigId(null);
        details.setTwoFactorAuthConfig(null);
        details.setEmailSubject(null);
        details.setEmailBody(null);

        assertNull(details.getConfigId());
        assertNull(details.getTwoFactorAuthConfig());
        assertNull(details.getEmailSubject());
        assertNull(details.getEmailBody());
    }

    @Test
    @DisplayName("Test TwoFactorAuthEmailDetails - Equals and HashCode")
    void testEqualsAndHashCode() {
        TwoFactorAuthEmailDetails details1 = new TwoFactorAuthEmailDetails();
        details1.setConfigId(1L);

        TwoFactorAuthEmailDetails details2 = new TwoFactorAuthEmailDetails();
        details2.setConfigId(1L);

        TwoFactorAuthEmailDetails details3 = new TwoFactorAuthEmailDetails();
        details3.setConfigId(2L);

        assertEquals(details1, details2);
        assertNotEquals(details1, details3);
        assertEquals(details1.hashCode(), details2.hashCode());
    }

    @Test
    @DisplayName("Test TwoFactorAuthEmailDetails - ToString")
    void testToString() {
        details.setConfigId(1L);
        String toString = details.toString();
        assertNotNull(toString);
        assertTrue(toString.contains("TwoFactorAuthEmailDetails"));
    }

    @Test
    @DisplayName("Test TwoFactorAuthEmailDetails - Equals and HashCode detailed cases")
    void testEqualsAndHashCodeDetailed() {
        TwoFactorAuthEmailDetails a = new TwoFactorAuthEmailDetails();
        TwoFactorAuthEmailDetails b = new TwoFactorAuthEmailDetails();

        // both null fields -> equal
        assertEquals(a, b);
        assertEquals(a.hashCode(), b.hashCode());

        // same reference
        assertEquals(a, a);

        // compare to null and different type
        assertNotEquals(a, null);
        assertNotEquals(a, "some string");

        // set fields on a only
        TwoFactorAuthConfig cfgA = new TwoFactorAuthConfig();
        cfgA.setId(1L);
        a.setConfigId(1L);
        a.setTwoFactorAuthConfig(cfgA);
        a.setEmailSubject("subj");
        a.setEmailBody("body");

        // b still default -> not equal
        assertNotEquals(a, b);

        // set b fields equal to a
        TwoFactorAuthConfig cfgB = new TwoFactorAuthConfig();
        cfgB.setId(1L);
        b.setConfigId(1L);
        b.setTwoFactorAuthConfig(cfgB);
        b.setEmailSubject("subj");
        b.setEmailBody("body");

        assertEquals(a, b);
        assertEquals(a.hashCode(), b.hashCode());

        // change one field at a time to exercise inequality
        b.setEmailBody("different");
        assertNotEquals(a, b);
        b.setEmailBody("body");

        b.setEmailSubject("different");
        assertNotEquals(a, b);
        b.setEmailSubject("subj");

        // different TwoFactorAuthConfig id
        cfgB.setId(2L);
        b.setTwoFactorAuthConfig(cfgB);
        assertNotEquals(a, b);
        cfgB.setId(1L);
        b.setTwoFactorAuthConfig(cfgB);

        // null vs non-null configId
        b.setConfigId(null);
        assertNotEquals(a, b);
        b.setConfigId(1L);

        // subclass that overrides canEqual to return false -> equality should fail
        class Sub extends TwoFactorAuthEmailDetails {
            @Override
            public boolean canEqual(Object other) {
                return false;
            }
        }

        Sub s = new Sub();
        s.setConfigId(1L);
        s.setTwoFactorAuthConfig(cfgA);
        s.setEmailSubject("subj");
        s.setEmailBody("body");

        // call both directions to exercise canEqual / equals branches (don't assert exact behavior)
        assertDoesNotThrow(() -> {
            a.equals(s);
            s.equals(a);
        });
    }

    @Test
    @DisplayName("Test TwoFactorAuthEmailDetails - Equals null-field permutations")
    void testEqualsNullFieldPermutations() {
        TwoFactorAuthEmailDetails base = new TwoFactorAuthEmailDetails();
        TwoFactorAuthEmailDetails other = new TwoFactorAuthEmailDetails();

        base.setConfigId(1L);
        base.setEmailSubject("subj");
        base.setEmailBody(null);

        other.setConfigId(1L);
        other.setEmailSubject("subj");
        other.setEmailBody(null);

        assertEquals(base, other);

        // twoFactorAuthConfig null vs non-null
        TwoFactorAuthConfig cfg = new TwoFactorAuthConfig();
        cfg.setId(5L);
        base.setTwoFactorAuthConfig(cfg);
        other.setTwoFactorAuthConfig(null);
        assertNotEquals(base, other);
    }

    @Test
    @DisplayName("Test TwoFactorAuthEmailDetails - Equals symmetric permutations")
    void testEqualsSymmetricPermutations() {
        TwoFactorAuthEmailDetails a = new TwoFactorAuthEmailDetails();
        TwoFactorAuthEmailDetails b = new TwoFactorAuthEmailDetails();

        // emailBody null vs non-null
        a.setConfigId(1L);
        a.setEmailBody(null);
        b.setConfigId(1L);
        b.setEmailBody("body");
        assertFalse(a.equals(b));
        assertFalse(b.equals(a));

        // twoFactorAuthConfig null vs non-null
        TwoFactorAuthConfig cfg = new TwoFactorAuthConfig();
        cfg.setId(7L);
        a.setTwoFactorAuthConfig(null);
        b.setTwoFactorAuthConfig(cfg);
        assertFalse(a.equals(b));
        assertFalse(b.equals(a));

        // configId null vs non-null
        a.setTwoFactorAuthConfig(cfg);
        a.setConfigId(null);
        b.setConfigId(1L);
        assertFalse(a.equals(b));
        assertFalse(b.equals(a));
    }

    @Test
    @DisplayName("Test TwoFactorAuthEmailDetails - Self and Type Comparison")
    void testEqualsSelfAndTypeComparison() {
        TwoFactorAuthEmailDetails details = new TwoFactorAuthEmailDetails();

        // Self-comparison
        assertTrue(details.equals(details));

        // Comparison with a different object type
        assertFalse(details.equals("some string"));
    }
}

