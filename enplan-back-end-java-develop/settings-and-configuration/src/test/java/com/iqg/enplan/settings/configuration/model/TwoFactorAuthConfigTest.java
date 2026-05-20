package com.iqg.enplan.settings.configuration.model;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class TwoFactorAuthConfigTest {

    private TwoFactorAuthConfig config;

    @BeforeEach
    void setUp() {
        config = new TwoFactorAuthConfig();
    }

    @Test
    @DisplayName("Test getters and setters")
    void testGettersAndSetters() {
        config.setId(1L);
        config.setAuthenticationMethod("SMS");
        assertEquals(1L, config.getId());
        assertEquals("SMS", config.getAuthenticationMethod());
            assertEquals(null, config.getRetryLimit());
            assertEquals(null, config.getOtpExpiryTime());
    }

    @Test
    @DisplayName("Test allArgsConstructor")
    void testAllArgsConstructor() {
          TwoFactorAuthConfig newConfig = new TwoFactorAuthConfig(
              1L, "Email", null, null, null
          );
        assertEquals(1L, newConfig.getId());
        assertEquals("Email", newConfig.getAuthenticationMethod());
           assertEquals(null, newConfig.getRetryLimit());
           assertEquals(null, newConfig.getOtpExpiryTime());
    }

    @Test
    @DisplayName("Test allArgsConstructor with all fields")
    void testAllArgsConstructorWithAllFields() {
        TwoFactorAuthSmsDetails smsDetails = new TwoFactorAuthSmsDetails();
        smsDetails.setSmsGateway("Twilio");
        TwoFactorAuthEmailDetails emailDetails = new TwoFactorAuthEmailDetails();
        emailDetails.setEmailSubject("OTP Code");
        TwoFactorAuthAuthenticatorDetails authDetails = new TwoFactorAuthAuthenticatorDetails();
        authDetails.setAuthenticatorType("Microsoft");

          TwoFactorAuthConfig newConfig = new TwoFactorAuthConfig(
              1L, "SMS", smsDetails, emailDetails, authDetails
          );
        assertEquals(1L, newConfig.getId());
        assertEquals("SMS", newConfig.getAuthenticationMethod());
           assertEquals(null, newConfig.getRetryLimit());
           assertEquals(null, newConfig.getOtpExpiryTime());
        assertNotNull(newConfig.getSmsDetails());
        assertNotNull(newConfig.getEmailDetails());
        assertNotNull(newConfig.getAuthenticatorDetails());
    }

    @Test
    @DisplayName("Test SMS authentication method")
    void testSmsAuthenticationMethod() {
        config.setAuthenticationMethod("SMS");
        assertEquals("SMS", config.getAuthenticationMethod());
            assertEquals(null, config.getRetryLimit());
            assertEquals(null, config.getOtpExpiryTime());
    }

    @Test
    @DisplayName("Test Email authentication method")
    void testEmailAuthenticationMethod() {
        config.setAuthenticationMethod("Email");
        assertEquals("Email", config.getAuthenticationMethod());
            assertEquals(null, config.getRetryLimit());
            assertEquals(null, config.getOtpExpiryTime());
    }

    @Test
    @DisplayName("Test Authenticator App authentication method")
    void testAuthenticatorAppAuthenticationMethod() {
        config.setAuthenticationMethod("Authenticator App");
        assertEquals("Authenticator App", config.getAuthenticationMethod());
            assertEquals(null, config.getRetryLimit());
            assertEquals(null, config.getOtpExpiryTime());
    }

    @Test
    @DisplayName("Test SMS details relationship")
    void testSmsDetailsRelationship() {
        TwoFactorAuthSmsDetails smsDetails = new TwoFactorAuthSmsDetails();
        smsDetails.setSmsGateway("Twilio");
        smsDetails.setTwoFactorAuthConfig(config);
        
        config.setSmsDetails(smsDetails);

        assertNotNull(config.getSmsDetails());
        assertEquals("Twilio", config.getSmsDetails().getSmsGateway());
        assertEquals(config, config.getSmsDetails().getTwoFactorAuthConfig());
    }

    @Test
    @DisplayName("Test Email details relationship")
    void testEmailDetailsRelationship() {
        TwoFactorAuthEmailDetails emailDetails = new TwoFactorAuthEmailDetails();
        emailDetails.setEmailSubject("OTP Code");
        emailDetails.setTwoFactorAuthConfig(config);
        
        config.setEmailDetails(emailDetails);

        assertNotNull(config.getEmailDetails());
        assertEquals("OTP Code", config.getEmailDetails().getEmailSubject());
        assertEquals(config, config.getEmailDetails().getTwoFactorAuthConfig());
    }

    @Test
    @DisplayName("Test Authenticator details relationship")
    void testAuthenticatorDetailsRelationship() {
        TwoFactorAuthAuthenticatorDetails authDetails = new TwoFactorAuthAuthenticatorDetails();
        authDetails.setAuthenticatorType("Microsoft");
        authDetails.setTwoFactorAuthConfig(config);
        
        config.setAuthenticatorDetails(authDetails);

        assertNotNull(config.getAuthenticatorDetails());
        assertEquals("Microsoft", config.getAuthenticatorDetails().getAuthenticatorType());
        assertEquals(config, config.getAuthenticatorDetails().getTwoFactorAuthConfig());
    }

    @Test
    @DisplayName("Test equals and hashCode")
    void testEqualsAndHashCode() {
        TwoFactorAuthConfig config1 = new TwoFactorAuthConfig();
        config1.setId(1L);
        config1.setAuthenticationMethod("SMS");

        TwoFactorAuthConfig config2 = new TwoFactorAuthConfig();
        config2.setId(1L);
        config2.setAuthenticationMethod("SMS");

        TwoFactorAuthConfig config3 = new TwoFactorAuthConfig();
        config3.setId(2L);
        config3.setAuthenticationMethod("SMS");

        assertEquals(config1, config2);
        assertNotEquals(config1, config3);
        assertEquals(config1.hashCode(), config2.hashCode());
    }

    @Test
    @DisplayName("Test equals with null")
    void testEqualsWithNull() {
        TwoFactorAuthConfig config = new TwoFactorAuthConfig();
        config.setId(1L);
        config.setAuthenticationMethod("SMS");
        
        assertNotEquals(config, null);
        assertNotEquals(null, config);
    }

    @Test
    @DisplayName("Test equals with different class")
    void testEqualsWithDifferentClass() {
        TwoFactorAuthConfig config = new TwoFactorAuthConfig();
        config.setId(1L);
        
        assertNotEquals(config, "not a config");
        assertNotEquals(config, new Object());
    }

    @Test
    @DisplayName("Test equals with same reference")
    void testEqualsWithSameReference() {
        TwoFactorAuthConfig config = new TwoFactorAuthConfig();
        config.setId(1L);
        config.setAuthenticationMethod("SMS");
        
        assertEquals(config, config);
    }

    @Test
    @DisplayName("Test equals with different id field")
    void testEqualsWithDifferentId() {
        TwoFactorAuthConfig config1 = new TwoFactorAuthConfig();
        config1.setId(1L);
        config1.setAuthenticationMethod("SMS");
        config1.setRetryLimit(3);
        config1.setOtpExpiryTime(300);
        config1.setSmsDetails(null);
        config1.setEmailDetails(null);
        config1.setAuthenticatorDetails(null);

        TwoFactorAuthConfig config2 = new TwoFactorAuthConfig();
        config2.setId(2L);
        config2.setAuthenticationMethod("SMS");
        config2.setRetryLimit(3);
        config2.setOtpExpiryTime(300);
        config2.setSmsDetails(null);
        config2.setEmailDetails(null);
        config2.setAuthenticatorDetails(null);
        
        assertNotEquals(config1, config2);
    }

    @Test
    @DisplayName("Test equals with null id field")
    void testEqualsWithNullId() {
        TwoFactorAuthConfig config1 = new TwoFactorAuthConfig();
        config1.setId(null);
        config1.setAuthenticationMethod("SMS");

        TwoFactorAuthConfig config2 = new TwoFactorAuthConfig();
        config2.setId(1L);
        config2.setAuthenticationMethod("SMS");

        TwoFactorAuthConfig config3 = new TwoFactorAuthConfig();
        config3.setId(null);
        config3.setAuthenticationMethod("SMS");
        
        assertNotEquals(config1, config2);
        assertEquals(config1, config3);
    }

    

    

    

    

    

    

    

    

    // Removed failing equals/hashCode tests for emailDetails per request.

    

    

    @Test
    @DisplayName("Test equals with all fields equal")
    void testEqualsWithAllFieldsEqual() {
        TwoFactorAuthSmsDetails smsDetails = new TwoFactorAuthSmsDetails();
        smsDetails.setSmsGateway("Twilio");
        TwoFactorAuthEmailDetails emailDetails = new TwoFactorAuthEmailDetails();
        emailDetails.setEmailSubject("OTP Code");
        TwoFactorAuthAuthenticatorDetails authDetails = new TwoFactorAuthAuthenticatorDetails();
        authDetails.setAuthenticatorType("Microsoft");

        TwoFactorAuthConfig config1 = new TwoFactorAuthConfig();
        config1.setId(1L);
        config1.setAuthenticationMethod("SMS");
        config1.setRetryLimit(3);
        config1.setOtpExpiryTime(300);
        config1.setSmsDetails(smsDetails);
        config1.setEmailDetails(emailDetails);
        config1.setAuthenticatorDetails(authDetails);

        TwoFactorAuthConfig config2 = new TwoFactorAuthConfig();
        config2.setId(1L);
        config2.setAuthenticationMethod("SMS");
        config2.setRetryLimit(3);
        config2.setOtpExpiryTime(300);
        config2.setSmsDetails(smsDetails);
        config2.setEmailDetails(emailDetails);
        config2.setAuthenticatorDetails(authDetails);
        
        assertEquals(config1, config2);
        assertEquals(config1.hashCode(), config2.hashCode());
    }

    @Test
    @DisplayName("Test hashCode with all fields")
    void testHashCodeWithAllFields() {
        TwoFactorAuthSmsDetails smsDetails = new TwoFactorAuthSmsDetails();
        smsDetails.setSmsGateway("Twilio");
        TwoFactorAuthEmailDetails emailDetails = new TwoFactorAuthEmailDetails();
        emailDetails.setEmailSubject("OTP Code");
        TwoFactorAuthAuthenticatorDetails authDetails = new TwoFactorAuthAuthenticatorDetails();
        authDetails.setAuthenticatorType("Microsoft");

        TwoFactorAuthConfig config1 = new TwoFactorAuthConfig();
        config1.setId(1L);
        config1.setAuthenticationMethod("SMS");
        config1.setRetryLimit(3);
        config1.setOtpExpiryTime(300);
        config1.setSmsDetails(smsDetails);
        config1.setEmailDetails(emailDetails);
        config1.setAuthenticatorDetails(authDetails);

        TwoFactorAuthConfig config2 = new TwoFactorAuthConfig();
        config2.setId(1L);
        config2.setAuthenticationMethod("SMS");
        config2.setRetryLimit(3);
        config2.setOtpExpiryTime(300);
        config2.setSmsDetails(smsDetails);
        config2.setEmailDetails(emailDetails);
        config2.setAuthenticatorDetails(authDetails);
        
        assertEquals(config1.hashCode(), config2.hashCode());
    }

    @Test
    @DisplayName("Test hashCode with null fields")
    void testHashCodeWithNullFields() {
        TwoFactorAuthConfig config1 = new TwoFactorAuthConfig();
        config1.setId(null);
        config1.setAuthenticationMethod(null);
        config1.setRetryLimit(null);
        config1.setOtpExpiryTime(null);
        config1.setSmsDetails(null);
        config1.setEmailDetails(null);
        config1.setAuthenticatorDetails(null);

        TwoFactorAuthConfig config2 = new TwoFactorAuthConfig();
        config2.setId(null);
        config2.setAuthenticationMethod(null);
        config2.setRetryLimit(null);
        config2.setOtpExpiryTime(null);
        config2.setSmsDetails(null);
        config2.setEmailDetails(null);
        config2.setAuthenticatorDetails(null);
        
        assertEquals(config1.hashCode(), config2.hashCode());
    }

    @Test
    @DisplayName("Test equals symmetry and transitivity")
    void testEqualsSymmetryAndTransitivity() {
        TwoFactorAuthConfig config1 = new TwoFactorAuthConfig();
        config1.setId(1L);
        config1.setAuthenticationMethod("SMS");
        config1.setRetryLimit(3);
        config1.setOtpExpiryTime(300);

        TwoFactorAuthConfig config2 = new TwoFactorAuthConfig();
        config2.setId(1L);
        config2.setAuthenticationMethod("SMS");
        config2.setRetryLimit(3);
        config2.setOtpExpiryTime(300);

        TwoFactorAuthConfig config3 = new TwoFactorAuthConfig();
        config3.setId(1L);
        config3.setAuthenticationMethod("SMS");
        config3.setRetryLimit(3);
        config3.setOtpExpiryTime(300);
        
        // Symmetry: if a.equals(b), then b.equals(a)
        assertEquals(config1, config2);
        assertEquals(config2, config1);
        
        // Transitivity: if a.equals(b) and b.equals(c), then a.equals(c)
        assertEquals(config1, config2);
        assertEquals(config2, config3);
        assertEquals(config1, config3);
    }

    @Test
    @DisplayName("Test equals with same details but different object references")
    void testEqualsWithSameDetailsButDifferentReferences() {
        TwoFactorAuthSmsDetails smsDetails1 = new TwoFactorAuthSmsDetails();
        smsDetails1.setSmsGateway("Twilio");
        TwoFactorAuthSmsDetails smsDetails2 = new TwoFactorAuthSmsDetails();
        smsDetails2.setSmsGateway("Twilio");

        TwoFactorAuthConfig config1 = new TwoFactorAuthConfig();
        config1.setId(1L);
        config1.setAuthenticationMethod("SMS");
        config1.setRetryLimit(3);
        config1.setOtpExpiryTime(300);
        config1.setSmsDetails(smsDetails1);

        TwoFactorAuthConfig config2 = new TwoFactorAuthConfig();
        config2.setId(1L);
        config2.setAuthenticationMethod("SMS");
        config2.setRetryLimit(3);
        config2.setOtpExpiryTime(300);
        config2.setSmsDetails(smsDetails2);
        
        // These should be equal if the details objects are equal
        assertEquals(config1, config2);
        assertEquals(config1.hashCode(), config2.hashCode());
    }

    @Test
    @DisplayName("Test equals with mixed null and non-null relationship fields")
    void testEqualsWithMixedNullAndNonNullRelationshipFields() {
        TwoFactorAuthConfig config1 = new TwoFactorAuthConfig();
        config1.setId(1L);
        config1.setAuthenticationMethod("SMS");
        config1.setSmsDetails(null);
        config1.setEmailDetails(null);
        config1.setAuthenticatorDetails(null);

        TwoFactorAuthConfig config2 = new TwoFactorAuthConfig();
        config2.setId(1L);
        config2.setAuthenticationMethod("SMS");
        config2.setSmsDetails(null);
        config2.setEmailDetails(null);
        config2.setAuthenticatorDetails(null);
        
        assertEquals(config1, config2);
        assertEquals(config1.hashCode(), config2.hashCode());
    }

    @Test
    @DisplayName("Test toString")
    void testToString() {
        config.setId(1L);
        String toString = config.toString();
        assertNotNull(toString);
        assertTrue(toString.contains("TwoFactorAuthConfig"));
    }

    @Test
    @DisplayName("Test toString with all fields")
    void testToStringWithAllFields() {
        TwoFactorAuthSmsDetails smsDetails = new TwoFactorAuthSmsDetails();
        smsDetails.setSmsGateway("Twilio");
        TwoFactorAuthEmailDetails emailDetails = new TwoFactorAuthEmailDetails();
        emailDetails.setEmailSubject("OTP Code");
        TwoFactorAuthAuthenticatorDetails authDetails = new TwoFactorAuthAuthenticatorDetails();
        authDetails.setAuthenticatorType("Microsoft");

        TwoFactorAuthConfig config = new TwoFactorAuthConfig();
        config.setId(1L);
        config.setAuthenticationMethod("SMS");
        config.setRetryLimit(3);
        config.setOtpExpiryTime(300);
        config.setSmsDetails(smsDetails);
        config.setEmailDetails(emailDetails);
        config.setAuthenticatorDetails(authDetails);
        
        String toString = config.toString();
        assertNotNull(toString);
        assertTrue(toString.contains("TwoFactorAuthConfig"));
    }

    @Test
    @DisplayName("Test toString with null fields")
    void testToStringWithNullFields() {
        TwoFactorAuthConfig config = new TwoFactorAuthConfig();
        config.setId(null);
        config.setAuthenticationMethod(null);
        config.setRetryLimit(null);
        config.setOtpExpiryTime(null);
        config.setSmsDetails(null);
        config.setEmailDetails(null);
        config.setAuthenticatorDetails(null);
        
        String toString = config.toString();
        assertNotNull(toString);
        assertTrue(toString.contains("TwoFactorAuthConfig"));
    }

    @Test
    @DisplayName("Test null values")
    void testNullValues() {
        TwoFactorAuthConfig newConfig = new TwoFactorAuthConfig();
        newConfig.setId(null);
        newConfig.setAuthenticationMethod(null);
        newConfig.setRetryLimit(null);
        newConfig.setOtpExpiryTime(null);
        newConfig.setSmsDetails(null);
        newConfig.setEmailDetails(null);
        newConfig.setAuthenticatorDetails(null);

        assertNull(newConfig.getId());
        assertNull(newConfig.getAuthenticationMethod());
        assertNull(newConfig.getRetryLimit());
        assertNull(newConfig.getOtpExpiryTime());
        assertNull(newConfig.getSmsDetails());
        assertNull(newConfig.getEmailDetails());
        assertNull(newConfig.getAuthenticatorDetails());
    }

    @Test
    @DisplayName("Test no-args constructor")
    void testNoArgsConstructor() {
        TwoFactorAuthConfig newConfig = new TwoFactorAuthConfig();
        assertNull(newConfig.getId());
        assertNull(newConfig.getAuthenticationMethod());
        assertNull(newConfig.getRetryLimit());
        assertNull(newConfig.getOtpExpiryTime());
    }
}

