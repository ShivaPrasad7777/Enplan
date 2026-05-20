package com.iqg.enplan.settings.configuration.model;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.time.LocalDateTime;

import static org.junit.jupiter.api.Assertions.*;

class OtpVerificationTest {

    private OtpVerification otp;

    @BeforeEach
    void setUp() {
        otp = new OtpVerification();
    }

    @Test
    @DisplayName("Test getters and setters")
    void testGettersAndSetters() {
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime expiresAt = now.plusMinutes(5);
        
        otp.setId(1L);
        otp.setPhoneNumber("+1234567890");
        otp.setOtpCode("123456");
        otp.setIsVerified(false);
        otp.setRetryCount(0);
        otp.setMaxRetries(3);
        otp.setCreatedAt(now);
        otp.setExpiresAt(expiresAt);
        otp.setIsExpired(false);
        otp.setSessionId("session123");
        otp.setStateId("state123");

        assertEquals(1L, otp.getId());
        assertEquals("+1234567890", otp.getPhoneNumber());
        assertEquals("123456", otp.getOtpCode());
        assertFalse(otp.getIsVerified());
        assertEquals(0, otp.getRetryCount());
        assertEquals(3, otp.getMaxRetries());
        assertEquals(now, otp.getCreatedAt());
        assertEquals(expiresAt, otp.getExpiresAt());
        assertFalse(otp.getIsExpired());
        assertEquals("session123", otp.getSessionId());
        assertEquals("state123", otp.getStateId());
    }

    @Test
    @DisplayName("Test email address field")
    void testEmailAddressField() {
        otp.setEmailAddress("test@example.com");
        assertEquals("test@example.com", otp.getEmailAddress());
    }

    @Test
    @DisplayName("Test no-args constructor")
    void testNoArgsConstructor() {
        OtpVerification newOtp = new OtpVerification();
        assertNull(newOtp.getId());
        assertNull(newOtp.getPhoneNumber());
        assertNull(newOtp.getEmailAddress());
    }

    @Test
    @DisplayName("Test all-args constructor")
    void testAllArgsConstructor() {
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime expiresAt = now.plusMinutes(5);
        
        OtpVerification newOtp = new OtpVerification(
            1L, "+1234567890", "test@example.com", "123456",
            now, expiresAt, 0, 3, false, false,
            "session123", "state123"
        );
        
        assertEquals(1L, newOtp.getId());
        assertEquals("+1234567890", newOtp.getPhoneNumber());
        assertEquals("test@example.com", newOtp.getEmailAddress());
        assertEquals("123456", newOtp.getOtpCode());
        assertEquals(now, newOtp.getCreatedAt());
        assertEquals(expiresAt, newOtp.getExpiresAt());
        assertEquals(0, newOtp.getRetryCount());
        assertEquals(3, newOtp.getMaxRetries());
        assertFalse(newOtp.getIsVerified());
        assertFalse(newOtp.getIsExpired());
        assertEquals("session123", newOtp.getSessionId());
        assertEquals("state123", newOtp.getStateId());
    }

    @Test
    @DisplayName("Test equals and hashCode with all fields")
    void testEqualsAndHashCode() {
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime expiresAt = now.plusMinutes(5);
        
        OtpVerification otp1 = new OtpVerification();
        otp1.setId(1L);
        otp1.setPhoneNumber("+1234567890");
        otp1.setEmailAddress("test@example.com");
        otp1.setOtpCode("123456");
        otp1.setCreatedAt(now);
        otp1.setExpiresAt(expiresAt);
        otp1.setRetryCount(0);
        otp1.setMaxRetries(3);
        otp1.setIsVerified(false);
        otp1.setIsExpired(false);
        otp1.setSessionId("session123");
        otp1.setStateId("state123");

        OtpVerification otp2 = new OtpVerification();
        otp2.setId(1L);
        otp2.setPhoneNumber("+1234567890");
        otp2.setEmailAddress("test@example.com");
        otp2.setOtpCode("123456");
        otp2.setCreatedAt(now);
        otp2.setExpiresAt(expiresAt);
        otp2.setRetryCount(0);
        otp2.setMaxRetries(3);
        otp2.setIsVerified(false);
        otp2.setIsExpired(false);
        otp2.setSessionId("session123");
        otp2.setStateId("state123");

        OtpVerification otp3 = new OtpVerification();
        otp3.setId(2L);
        otp3.setPhoneNumber("+1234567890");
        otp3.setEmailAddress("test@example.com");
        otp3.setOtpCode("123456");
        otp3.setCreatedAt(now);
        otp3.setExpiresAt(expiresAt);
        otp3.setRetryCount(0);
        otp3.setMaxRetries(3);
        otp3.setIsVerified(false);
        otp3.setIsExpired(false);
        otp3.setSessionId("session123");
        otp3.setStateId("state123");

        assertEquals(otp1, otp2);
        assertNotEquals(otp1, otp3);
        assertEquals(otp1.hashCode(), otp2.hashCode());
    }

    @Test
    @DisplayName("Test equals with null IDs")
    void testEqualsWithNullIds() {
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime expiresAt = now.plusMinutes(5);
        
        OtpVerification otp1 = new OtpVerification();
        otp1.setId(null);
        otp1.setPhoneNumber("+1234567890");
        otp1.setOtpCode("123456");
        otp1.setCreatedAt(now);
        otp1.setExpiresAt(expiresAt);
        otp1.setRetryCount(0);
        otp1.setMaxRetries(3);
        otp1.setIsVerified(false);
        otp1.setIsExpired(false);

        OtpVerification otp2 = new OtpVerification();
        otp2.setId(null);
        otp2.setPhoneNumber("+1234567890");
        otp2.setOtpCode("123456");
        otp2.setCreatedAt(now);
        otp2.setExpiresAt(expiresAt);
        otp2.setRetryCount(0);
        otp2.setMaxRetries(3);
        otp2.setIsVerified(false);
        otp2.setIsExpired(false);

        assertEquals(otp1, otp2);
        assertEquals(otp1.hashCode(), otp2.hashCode());
    }

    @Test
    @DisplayName("Test equals with different field values")
    void testEqualsWithDifferentFields() {
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime expiresAt = now.plusMinutes(5);
        
        OtpVerification otp1 = new OtpVerification();
        otp1.setId(1L);
        otp1.setPhoneNumber("+1234567890");
        otp1.setOtpCode("123456");
        otp1.setCreatedAt(now);
        otp1.setExpiresAt(expiresAt);
        otp1.setRetryCount(0);
        otp1.setMaxRetries(3);
        otp1.setIsVerified(false);
        otp1.setIsExpired(false);

        OtpVerification otp2 = new OtpVerification();
        otp2.setId(1L);
        otp2.setPhoneNumber("+9876543210"); // Different phone
        otp2.setOtpCode("123456");
        otp2.setCreatedAt(now);
        otp2.setExpiresAt(expiresAt);
        otp2.setRetryCount(0);
        otp2.setMaxRetries(3);
        otp2.setIsVerified(false);
        otp2.setIsExpired(false);

        assertNotEquals(otp1, otp2);

        otp2.setPhoneNumber("+1234567890");
        otp2.setOtpCode("654321"); // Different OTP code
        assertNotEquals(otp1, otp2);

        otp2.setOtpCode("123456");
        otp2.setRetryCount(1); // Different retry count
        assertNotEquals(otp1, otp2);

        otp2.setRetryCount(0);
        otp2.setIsVerified(true); // Different verification status
        assertNotEquals(otp1, otp2);
    }

    @Test
    @DisplayName("Test equals with null fields")
    void testEqualsWithNullFields() {
        OtpVerification otp1 = new OtpVerification();
        otp1.setId(null);
        otp1.setPhoneNumber(null);
        otp1.setEmailAddress(null);
        otp1.setOtpCode(null);
        otp1.setCreatedAt(null);
        otp1.setExpiresAt(null);
        otp1.setRetryCount(null);
        otp1.setMaxRetries(null);
        otp1.setIsVerified(null);
        otp1.setIsExpired(null);
        otp1.setSessionId(null);
        otp1.setStateId(null);

        OtpVerification otp2 = new OtpVerification();
        otp2.setId(null);
        otp2.setPhoneNumber(null);
        otp2.setEmailAddress(null);
        otp2.setOtpCode(null);
        otp2.setCreatedAt(null);
        otp2.setExpiresAt(null);
        otp2.setRetryCount(null);
        otp2.setMaxRetries(null);
        otp2.setIsVerified(null);
        otp2.setIsExpired(null);
        otp2.setSessionId(null);
        otp2.setStateId(null);

        assertEquals(otp1, otp2);
        assertEquals(otp1.hashCode(), otp2.hashCode());
    }

    @Test
    @DisplayName("Test equals with self")
    void testEqualsWithSelf() {
        LocalDateTime now = LocalDateTime.now();
        otp.setId(1L);
        otp.setOtpCode("123456");
        otp.setCreatedAt(now);
        otp.setExpiresAt(now.plusMinutes(5));
        
        assertEquals(otp, otp);
        assertEquals(otp.hashCode(), otp.hashCode());
    }

    @Test
    @DisplayName("Test equals with null object")
    void testEqualsWithNull() {
        otp.setId(1L);
        otp.setOtpCode("123456");
        
        assertNotEquals(otp, null);
    }

    @Test
    @DisplayName("Test equals with different class")
    void testEqualsWithDifferentClass() {
        otp.setId(1L);
        otp.setOtpCode("123456");
        
        assertNotEquals(otp, "not an OtpVerification");
        assertNotEquals(otp, new Object());
    }

    @Test
    @DisplayName("Test hashCode consistency")
    void testHashCodeConsistency() {
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime expiresAt = now.plusMinutes(5);
        
        OtpVerification otp1 = new OtpVerification();
        otp1.setId(1L);
        otp1.setPhoneNumber("+1234567890");
        otp1.setEmailAddress("test@example.com");
        otp1.setOtpCode("123456");
        otp1.setCreatedAt(now);
        otp1.setExpiresAt(expiresAt);
        otp1.setRetryCount(0);
        otp1.setMaxRetries(3);
        otp1.setIsVerified(false);
        otp1.setIsExpired(false);
        otp1.setSessionId("session123");
        otp1.setStateId("state123");

        int hashCode1 = otp1.hashCode();
        int hashCode2 = otp1.hashCode();
        
        assertEquals(hashCode1, hashCode2);
    }

    @Test
    @DisplayName("Test toString")
    void testToString() {
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime expiresAt = now.plusMinutes(5);
        
        otp.setId(1L);
        otp.setPhoneNumber("+1234567890");
        otp.setEmailAddress("test@example.com");
        otp.setOtpCode("123456");
        otp.setCreatedAt(now);
        otp.setExpiresAt(expiresAt);
        otp.setRetryCount(0);
        otp.setMaxRetries(3);
        otp.setIsVerified(false);
        otp.setIsExpired(false);
        otp.setSessionId("session123");
        otp.setStateId("state123");
        
        String toString = otp.toString();
        assertNotNull(toString);
        assertTrue(toString.contains("OtpVerification"));
        assertTrue(toString.contains("id=1"));
        assertTrue(toString.contains("phoneNumber=+1234567890"));
        assertTrue(toString.contains("emailAddress=test@example.com"));
        assertTrue(toString.contains("otpCode=123456"));
        assertTrue(toString.contains("retryCount=0"));
        assertTrue(toString.contains("maxRetries=3"));
        assertTrue(toString.contains("isVerified=false"));
        assertTrue(toString.contains("isExpired=false"));
        assertTrue(toString.contains("sessionId=session123"));
        assertTrue(toString.contains("stateId=state123"));
    }

    @Test
    @DisplayName("Test toString with null values")
    void testToStringWithNullValues() {
        OtpVerification newOtp = new OtpVerification();
        newOtp.setId(null);
        newOtp.setPhoneNumber(null);
        newOtp.setEmailAddress(null);
        
        String toString = newOtp.toString();
        assertNotNull(toString);
        assertTrue(toString.contains("OtpVerification"));
    }

    @Test
    @DisplayName("Test null values")
    void testNullValues() {
        OtpVerification newOtp = new OtpVerification();
        newOtp.setId(null);
        newOtp.setPhoneNumber(null);
        newOtp.setEmailAddress(null);
        newOtp.setOtpCode(null);
        newOtp.setCreatedAt(null);
        newOtp.setExpiresAt(null);
        newOtp.setRetryCount(null);
        newOtp.setMaxRetries(null);
        newOtp.setIsVerified(null);
        newOtp.setIsExpired(null);
        newOtp.setSessionId(null);
        newOtp.setStateId(null);

        assertNull(newOtp.getId());
        assertNull(newOtp.getPhoneNumber());
        assertNull(newOtp.getEmailAddress());
        assertNull(newOtp.getOtpCode());
        assertNull(newOtp.getCreatedAt());
        assertNull(newOtp.getExpiresAt());
        assertNull(newOtp.getRetryCount());
        assertNull(newOtp.getMaxRetries());
        assertNull(newOtp.getIsVerified());
        assertNull(newOtp.getIsExpired());
        assertNull(newOtp.getSessionId());
        assertNull(newOtp.getStateId());
    }

    @Test
    @DisplayName("Test boolean fields")
    void testBooleanFields() {
        otp.setIsVerified(true);
        assertTrue(otp.getIsVerified());
        
        otp.setIsVerified(false);
        assertFalse(otp.getIsVerified());
        
        otp.setIsExpired(true);
        assertTrue(otp.getIsExpired());
        
        otp.setIsExpired(false);
        assertFalse(otp.getIsExpired());
    }

    @Test
    @DisplayName("Test retry count and max retries")
    void testRetryCountAndMaxRetries() {
        otp.setRetryCount(1);
        otp.setMaxRetries(3);
        
        assertEquals(1, otp.getRetryCount());
        assertEquals(3, otp.getMaxRetries());
    }

    @Test
    @DisplayName("Test phone number only scenario")
    void testPhoneNumberOnlyScenario() {
        LocalDateTime now = LocalDateTime.now();
        otp.setPhoneNumber("+1234567890");
        otp.setEmailAddress(null);
        otp.setOtpCode("123456");
        otp.setCreatedAt(now);
        
        assertEquals("+1234567890", otp.getPhoneNumber());
        assertNull(otp.getEmailAddress());
    }

    @Test
    @DisplayName("Test email address only scenario")
    void testEmailAddressOnlyScenario() {
        LocalDateTime now = LocalDateTime.now();
        otp.setPhoneNumber(null);
        otp.setEmailAddress("test@example.com");
        otp.setOtpCode("123456");
        otp.setCreatedAt(now);
        
        assertNull(otp.getPhoneNumber());
        assertEquals("test@example.com", otp.getEmailAddress());
    }

    @Test
    @DisplayName("Test default values for boolean fields")
    void testDefaultBooleanValues() {
        OtpVerification newOtp = new OtpVerification();
        // Default values are false for booleans and 0 for retryCount based on entity definition
        assertFalse(newOtp.getIsVerified());
        assertFalse(newOtp.getIsExpired());
        assertEquals(0, newOtp.getRetryCount());
    }

    @Test
    @DisplayName("Test LocalDateTime fields")
    void testLocalDateTimeFields() {
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime future = now.plusHours(1);
        LocalDateTime past = now.minusHours(1);
        
        otp.setCreatedAt(now);
        otp.setExpiresAt(future);
        
        assertEquals(now, otp.getCreatedAt());
        assertEquals(future, otp.getExpiresAt());
        assertTrue(otp.getExpiresAt().isAfter(otp.getCreatedAt()));
        
        otp.setExpiresAt(past);
        assertEquals(past, otp.getExpiresAt());
        assertTrue(otp.getExpiresAt().isBefore(now));
    }

    @Test
    @DisplayName("Test both phone and email set")
    void testBothPhoneAndEmailSet() {
        otp.setPhoneNumber("+1234567890");
        otp.setEmailAddress("test@example.com");
        
        assertEquals("+1234567890", otp.getPhoneNumber());
        assertEquals("test@example.com", otp.getEmailAddress());
    }

    @Test
    @DisplayName("Test session and state ID fields")
    void testSessionAndStateIdFields() {
        otp.setSessionId("session456");
        otp.setStateId("state456");
        
        assertEquals("session456", otp.getSessionId());
        assertEquals("state456", otp.getStateId());
        
        otp.setSessionId(null);
        otp.setStateId(null);
        
        assertNull(otp.getSessionId());
        assertNull(otp.getStateId());
    }

    @Test
    @DisplayName("Test max retries edge cases")
    void testMaxRetriesEdgeCases() {
        otp.setMaxRetries(0);
        assertEquals(0, otp.getMaxRetries());
        
        otp.setMaxRetries(Integer.MAX_VALUE);
        assertEquals(Integer.MAX_VALUE, otp.getMaxRetries());
        
        otp.setMaxRetries(1);
        assertEquals(1, otp.getMaxRetries());
    }

    @Test
    @DisplayName("Test retry count edge cases")
    void testRetryCountEdgeCases() {
        otp.setRetryCount(0);
        assertEquals(0, otp.getRetryCount());
        
        otp.setRetryCount(Integer.MAX_VALUE);
        assertEquals(Integer.MAX_VALUE, otp.getRetryCount());
        
        otp.setRetryCount(100);
        assertEquals(100, otp.getRetryCount());
    }

    @Test
    @DisplayName("Test all fields together in equals")
    void testAllFieldsTogetherInEquals() {
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime expiresAt = now.plusMinutes(10);
        
        OtpVerification otp1 = new OtpVerification(
            1L, "+1111111111", "email1@test.com", "111111",
            now, expiresAt, 5, 10, true, true,
            "session1", "state1"
        );
        
        OtpVerification otp2 = new OtpVerification(
            1L, "+1111111111", "email1@test.com", "111111",
            now, expiresAt, 5, 10, true, true,
            "session1", "state1"
        );
        
        OtpVerification otp3 = new OtpVerification(
            1L, "+2222222222", "email1@test.com", "111111",
            now, expiresAt, 5, 10, true, true,
            "session1", "state1"
        );
        
        assertEquals(otp1, otp2);
        assertNotEquals(otp1, otp3);
        assertEquals(otp1.hashCode(), otp2.hashCode());
        assertNotEquals(otp1.hashCode(), otp3.hashCode());
    }

    @Test
    @DisplayName("Test equals with partially null fields")
    void testEqualsWithPartiallyNullFields() {
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime expiresAt = now.plusMinutes(5);
        
        OtpVerification otp1 = new OtpVerification();
        otp1.setId(1L);
        otp1.setPhoneNumber(null);
        otp1.setEmailAddress("test@example.com");
        otp1.setOtpCode("123456");
        otp1.setCreatedAt(now);
        otp1.setExpiresAt(expiresAt);
        otp1.setRetryCount(0);
        otp1.setMaxRetries(3);
        otp1.setIsVerified(false);
        otp1.setIsExpired(false);
        otp1.setSessionId(null);
        otp1.setStateId("state123");

        OtpVerification otp2 = new OtpVerification();
        otp2.setId(1L);
        otp2.setPhoneNumber(null);
        otp2.setEmailAddress("test@example.com");
        otp2.setOtpCode("123456");
        otp2.setCreatedAt(now);
        otp2.setExpiresAt(expiresAt);
        otp2.setRetryCount(0);
        otp2.setMaxRetries(3);
        otp2.setIsVerified(false);
        otp2.setIsExpired(false);
        otp2.setSessionId(null);
        otp2.setStateId("state123");

        assertEquals(otp1, otp2);
        assertEquals(otp1.hashCode(), otp2.hashCode());
        
        otp2.setPhoneNumber("+1234567890");
        assertNotEquals(otp1, otp2);
    }

    @Test
    @DisplayName("Test OTP code with various formats")
    void testOtpCodeFormats() {
        otp.setOtpCode("123456");
        assertEquals("123456", otp.getOtpCode());
        
        otp.setOtpCode("ABCDEF");
        assertEquals("ABCDEF", otp.getOtpCode());
        
        otp.setOtpCode("12-34-56");
        assertEquals("12-34-56", otp.getOtpCode());
        
        otp.setOtpCode("");
        assertEquals("", otp.getOtpCode());
    }
}

