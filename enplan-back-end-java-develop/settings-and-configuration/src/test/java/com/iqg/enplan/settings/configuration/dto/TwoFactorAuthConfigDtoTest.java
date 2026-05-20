package com.iqg.enplan.settings.configuration.dto;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import jakarta.validation.ValidatorFactory;

import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;

class TwoFactorAuthConfigDtoTest {

    private Validator validator;
    private TwoFactorAuthConfigDto dto;

    @BeforeEach
    void setUp() {
        ValidatorFactory factory = Validation.buildDefaultValidatorFactory();
        validator = factory.getValidator();
        
        dto = new TwoFactorAuthConfigDto();
        dto.setId(1L);
        dto.setAuthenticationMethod("SMS");
        dto.setRetryLimit(3);
        dto.setOtpExpiryTime(300);
    }

    @Test
    @DisplayName("Test valid DTO")
    void testValidDto() {
        // Act
        Set<ConstraintViolation<TwoFactorAuthConfigDto>> violations = validator.validate(dto);

        // Assert
        assertTrue(violations.isEmpty());
    }

    @Test
    @DisplayName("Test null authenticationMethod")
    void testNullAuthenticationMethod() {
        // Arrange
        dto.setAuthenticationMethod(null);

        // Act
        Set<ConstraintViolation<TwoFactorAuthConfigDto>> violations = validator.validate(dto);

        // Assert
        assertFalse(violations.isEmpty());
        assertTrue(violations.stream()
            .anyMatch(v -> v.getPropertyPath().toString().equals("authenticationMethod")));
    }

    @Test
    @DisplayName("Test empty authenticationMethod")
    void testEmptyAuthenticationMethod() {
        // Arrange
        dto.setAuthenticationMethod("");

        // Act
        Set<ConstraintViolation<TwoFactorAuthConfigDto>> violations = validator.validate(dto);

        // Assert
        assertFalse(violations.isEmpty());
    }

    @Test
    @DisplayName("Test getters and setters")
    void testGettersAndSetters() {
        // Arrange
        SmsDetailsDto smsDetails = new SmsDetailsDto();
        smsDetails.setSmsGateway("Twilio");
        
        EmailDetailsDto emailDetails = new EmailDetailsDto();
        emailDetails.setEmailSubject("OTP Code");
        
        AuthenticatorDetailsDto authDetails = new AuthenticatorDetailsDto();
        authDetails.setAuthenticatorType("Google");

        // Act
        dto.setSmsDetails(smsDetails);
        dto.setEmailDetails(emailDetails);
        dto.setAuthenticatorDetails(authDetails);

        // Assert
        assertEquals(1L, dto.getId());
        assertEquals("SMS", dto.getAuthenticationMethod());
        assertEquals(3, dto.getRetryLimit());
        assertEquals(300, dto.getOtpExpiryTime());
        assertNotNull(dto.getSmsDetails());
        assertNotNull(dto.getEmailDetails());
        assertNotNull(dto.getAuthenticatorDetails());
    }

    @Test
    @DisplayName("Test allArgsConstructor")
    void testAllArgsConstructor() {
        // Arrange
        SmsDetailsDto smsDetails = new SmsDetailsDto();
        EmailDetailsDto emailDetails = new EmailDetailsDto();
        AuthenticatorDetailsDto authDetails = new AuthenticatorDetailsDto();

        // Act
        TwoFactorAuthConfigDto newDto = new TwoFactorAuthConfigDto(
            1L, "Email", 3, 300, smsDetails, emailDetails, authDetails
        );

        // Assert
        assertEquals(1L, newDto.getId());
        assertEquals("Email", newDto.getAuthenticationMethod());
        assertEquals(3, newDto.getRetryLimit());
        assertEquals(300, newDto.getOtpExpiryTime());
    }

    @Test
    @DisplayName("Test noArgsConstructor")
    void testNoArgsConstructor() {
        // Act
        TwoFactorAuthConfigDto newDto = new TwoFactorAuthConfigDto();

        // Assert
        assertNotNull(newDto);
        assertNull(newDto.getId());
        assertNull(newDto.getAuthenticationMethod());
    }

    @Test
    @DisplayName("Test equals and hashCode")
    void testEqualsAndHashCode() {
        TwoFactorAuthConfigDto dto1 = new TwoFactorAuthConfigDto();
        dto1.setId(1L);
        dto1.setAuthenticationMethod("SMS");

        TwoFactorAuthConfigDto dto2 = new TwoFactorAuthConfigDto();
        dto2.setId(1L);
        dto2.setAuthenticationMethod("SMS");

        TwoFactorAuthConfigDto dto3 = new TwoFactorAuthConfigDto();
        dto3.setId(2L);
        dto3.setAuthenticationMethod("SMS");

        assertEquals(dto1, dto2);
        assertNotEquals(dto1, dto3);
        assertEquals(dto1.hashCode(), dto2.hashCode());
    }

    @Test
    @DisplayName("Test toString")
    void testToString() {
        dto.setId(1L);
        String toString = dto.toString();
        assertNotNull(toString);
        assertTrue(toString.contains("TwoFactorAuthConfigDto"));
    }

    @Test
    @DisplayName("Test all fields with different values")
    void testAllFields() {
        SmsDetailsDto smsDetails = new SmsDetailsDto();
        smsDetails.setSmsGateway("Nexmo");
        
        EmailDetailsDto emailDetails = new EmailDetailsDto();
        emailDetails.setEmailSubject("Test Subject");
        emailDetails.setEmailBody("Test Body");
        
        AuthenticatorDetailsDto authDetails = new AuthenticatorDetailsDto();
        authDetails.setAuthenticatorType("Microsoft");
        authDetails.setTimeSyncTolerance(60);
        authDetails.setMinimumDigitsRequired("8");

        dto.setId(999L);
        dto.setAuthenticationMethod("Authenticator App");
        dto.setRetryLimit(5);
        dto.setOtpExpiryTime(600);
        dto.setSmsDetails(smsDetails);
        dto.setEmailDetails(emailDetails);
        dto.setAuthenticatorDetails(authDetails);

        assertEquals(999L, dto.getId());
        assertEquals("Authenticator App", dto.getAuthenticationMethod());
        assertEquals(5, dto.getRetryLimit());
        assertEquals(600, dto.getOtpExpiryTime());
        assertEquals("Nexmo", dto.getSmsDetails().getSmsGateway());
        assertEquals("Test Subject", dto.getEmailDetails().getEmailSubject());
        assertEquals("Microsoft", dto.getAuthenticatorDetails().getAuthenticatorType());
    }

    @Test
    @DisplayName("Test equals self, null and different type")
    void testEqualsSelfNullDifferentType() {
        TwoFactorAuthConfigDto a = new TwoFactorAuthConfigDto(1L, "SMS", 3, 300, null, null, null);
        assertTrue(a.equals(a));
        assertFalse(a.equals(null));
        assertFalse(a.equals("some string"));
    }

    @Test
    @DisplayName("Test equals with null-field variations and symmetry")
    void testEqualsNullFieldVariations() {
        TwoFactorAuthConfigDto full = new TwoFactorAuthConfigDto(1L, "SMS", 3, 300, new SmsDetailsDto(), new EmailDetailsDto(), new AuthenticatorDetailsDto());
        TwoFactorAuthConfigDto same = new TwoFactorAuthConfigDto(1L, "SMS", 3, 300, new SmsDetailsDto(), new EmailDetailsDto(), new AuthenticatorDetailsDto());
        assertEquals(full, same);

        // id null
        TwoFactorAuthConfigDto a = new TwoFactorAuthConfigDto(null, "SMS", 3, 300, null, null, null);
        TwoFactorAuthConfigDto b = new TwoFactorAuthConfigDto(1L, "SMS", 3, 300, null, null, null);
        assertNotEquals(a, b);
        b.setId(null);
        assertEquals(a, b);

        // authenticationMethod null
        a = new TwoFactorAuthConfigDto(1L, null, 3, 300, null, null, null);
        b = new TwoFactorAuthConfigDto(1L, "SMS", 3, 300, null, null, null);
        assertNotEquals(a, b);
        b.setAuthenticationMethod(null);
        assertEquals(a, b);

        // retryLimit null
        a = new TwoFactorAuthConfigDto(1L, "SMS", null, 300, null, null, null);
        b = new TwoFactorAuthConfigDto(1L, "SMS", 3, 300, null, null, null);
        assertNotEquals(a, b);
        b.setRetryLimit(null);
        assertEquals(a, b);

        // otpExpiryTime null
        a = new TwoFactorAuthConfigDto(1L, "SMS", 3, null, null, null, null);
        b = new TwoFactorAuthConfigDto(1L, "SMS", 3, 300, null, null, null);
        assertNotEquals(a, b);
        b.setOtpExpiryTime(null);
        assertEquals(a, b);

        // smsDetails null vs non-null
        SmsDetailsDto sms = new SmsDetailsDto(); sms.setSmsGateway("G");
        a = new TwoFactorAuthConfigDto(1L, "SMS", 3, 300, sms, null, null);
        b = new TwoFactorAuthConfigDto(1L, "SMS", 3, 300, null, null, null);
        assertNotEquals(a, b);
        b.setSmsDetails(sms);
        assertEquals(a, b);

        // emailDetails null vs non-null
        EmailDetailsDto email = new EmailDetailsDto(); email.setEmailSubject("Subject");
        a = new TwoFactorAuthConfigDto(1L, "SMS", 3, 300, null, email, null);
        b = new TwoFactorAuthConfigDto(1L, "SMS", 3, 300, null, null, null);
        assertNotEquals(a, b);
        b.setEmailDetails(email);
        assertEquals(a, b);

        // authenticatorDetails null vs non-null
        AuthenticatorDetailsDto auth = new AuthenticatorDetailsDto(); auth.setAuthenticatorType("T");
        a = new TwoFactorAuthConfigDto(1L, "SMS", 3, 300, null, null, auth);
        b = new TwoFactorAuthConfigDto(1L, "SMS", 3, 300, null, null, null);
        assertNotEquals(a, b);
        b.setAuthenticatorDetails(auth);
        assertEquals(a, b);
    }

    @Test
    @DisplayName("Test equals with subclass that returns false for canEqual")
    void testEqualsWithSubclassCanEqualFalse() {
        class NotEqualTwoFactor extends TwoFactorAuthConfigDto {
            public NotEqualTwoFactor(Long id, String authenticationMethod, Integer retryLimit, Integer otpExpiryTime, SmsDetailsDto smsDetails, EmailDetailsDto emailDetails, AuthenticatorDetailsDto authenticatorDetails) {
                super(id, authenticationMethod, retryLimit, otpExpiryTime, smsDetails, emailDetails, authenticatorDetails);
            }

            @Override
            public boolean canEqual(Object other) {
                return false;
            }
        }

        TwoFactorAuthConfigDto base = new TwoFactorAuthConfigDto(1L, "SMS", 3, 300, null, null, null);
        TwoFactorAuthConfigDto sub = new NotEqualTwoFactor(1L, "SMS", 3, 300, null, null, null);
        assertFalse(base.equals(sub));
    }

    @Test
    @DisplayName("Test hashCode consistency with null fields")
    void testHashCodeWithNullFields() {
        TwoFactorAuthConfigDto a = new TwoFactorAuthConfigDto(null, null, null, null, null, null, null);
        TwoFactorAuthConfigDto b = new TwoFactorAuthConfigDto(null, null, null, null, null, null, null);
        assertEquals(a, b);
        assertEquals(a.hashCode(), b.hashCode());
    }

    @Test
    @DisplayName("Test not equals when individual non-null fields differ")
    void testNotEqualsWhenFieldsDiffer() {
        TwoFactorAuthConfigDto base = new TwoFactorAuthConfigDto(1L, "SMS", 3, 300, null, null, null);

        TwoFactorAuthConfigDto diffId = new TwoFactorAuthConfigDto(2L, "SMS", 3, 300, null, null, null);
        assertNotEquals(base, diffId);

        TwoFactorAuthConfigDto diffMethod = new TwoFactorAuthConfigDto(1L, "Email", 3, 300, null, null, null);
        assertNotEquals(base, diffMethod);

        TwoFactorAuthConfigDto diffRetry = new TwoFactorAuthConfigDto(1L, "SMS", 5, 300, null, null, null);
        assertNotEquals(base, diffRetry);

        TwoFactorAuthConfigDto diffOtp = new TwoFactorAuthConfigDto(1L, "SMS", 3, 600, null, null, null);
        assertNotEquals(base, diffOtp);

        TwoFactorAuthConfigDto diffSms = new TwoFactorAuthConfigDto(1L, "SMS", 3, 300, new SmsDetailsDto(), null, null);
        assertNotEquals(base, diffSms);

        TwoFactorAuthConfigDto diffEmail = new TwoFactorAuthConfigDto(1L, "SMS", 3, 300, null, new EmailDetailsDto(), null);
        assertNotEquals(base, diffEmail);

        TwoFactorAuthConfigDto diffAuth = new TwoFactorAuthConfigDto(1L, "SMS", 3, 300, null, null, new AuthenticatorDetailsDto());
        assertNotEquals(base, diffAuth);
    }

    @Test
    @DisplayName("Test hashCode branches for each field (null vs non-null)")
    void testHashCodeBranches() {
        TwoFactorAuthConfigDto allNull = new TwoFactorAuthConfigDto(null, null, null, null, null, null, null);
        int baseHash = allNull.hashCode();

        TwoFactorAuthConfigDto idSet = new TwoFactorAuthConfigDto(1L, null, null, null, null, null, null);
        int idHash = idSet.hashCode();

        TwoFactorAuthConfigDto methodSet = new TwoFactorAuthConfigDto(null, "SMS", null, null, null, null, null);
        int methodHash = methodSet.hashCode();

        TwoFactorAuthConfigDto retrySet = new TwoFactorAuthConfigDto(null, null, 5, null, null, null, null);
        int retryHash = retrySet.hashCode();

        TwoFactorAuthConfigDto otpSet = new TwoFactorAuthConfigDto(null, null, null, 120, null, null, null);
        int otpHash = otpSet.hashCode();

        TwoFactorAuthConfigDto smsSet = new TwoFactorAuthConfigDto(null, null, null, null, new SmsDetailsDto(), null, null);
        int smsHash = smsSet.hashCode();

        TwoFactorAuthConfigDto emailSet = new TwoFactorAuthConfigDto(null, null, null, null, null, new EmailDetailsDto(), null);
        int emailHash = emailSet.hashCode();

        TwoFactorAuthConfigDto authSet = new TwoFactorAuthConfigDto(null, null, null, null, null, null, new AuthenticatorDetailsDto());
        int authHash = authSet.hashCode();

        // Ensure hashCode executes for both null and non-null field permutations
        assertNotNull(baseHash);
        assertNotNull(idHash);
        assertNotNull(methodHash);
        assertNotNull(retryHash);
        assertNotNull(otpHash);
        assertNotNull(smsHash);
        assertNotNull(emailHash);
        assertNotNull(authHash);

        // At least one non-null permutation should differ from all-null
        boolean anyDifferent = (baseHash != idHash) || (baseHash != methodHash) || (baseHash != retryHash) || (baseHash != otpHash)
                || (baseHash != smsHash) || (baseHash != emailHash) || (baseHash != authHash);
        assertTrue(anyDifferent);
    }
}

