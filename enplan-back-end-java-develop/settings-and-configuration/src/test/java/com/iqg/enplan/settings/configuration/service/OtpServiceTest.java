package com.iqg.enplan.settings.configuration.service;

import com.iqg.enplan.settings.configuration.exception.OtpException;
import com.iqg.enplan.settings.configuration.model.EmailGatewayCredentials;
import com.iqg.enplan.settings.configuration.model.OtpVerification;
import com.iqg.enplan.settings.configuration.model.TwoFactorAuthConfig;
import com.iqg.enplan.settings.configuration.model.TwoFactorAuthEmailDetails;
import com.iqg.enplan.settings.configuration.model.TwoFactorAuthSmsDetails;
import com.iqg.enplan.settings.configuration.repository.EmailGatewayCredentialsRepository;
import com.iqg.enplan.settings.configuration.repository.OtpVerificationRepository;
import com.iqg.enplan.settings.configuration.repository.TwoFactorAuthConfigRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class OtpServiceTest {

    @Mock
    private OtpVerificationRepository otpRepository;

    @Mock
    private TwoFactorAuthConfigRepository configRepository;

    @Mock
    private EmailGatewayCredentialsRepository credentialsRepository;

    @Mock
    private TwilioSmsService twilioSmsService;

    @Mock
    private NexmoSmsService nexmoSmsService;

    @Mock
    private MojoAuthEmailService mojoAuthEmailService;

    @Mock
    private MailersendEmailService mailersendEmailService;

    @InjectMocks
    private OtpService otpService;

    private OtpVerification sampleOtp;
    private TwoFactorAuthConfig sampleConfig;
    private TwoFactorAuthConfig emailConfig;

    @BeforeEach
    void setUp() {
        sampleOtp = new OtpVerification();
        sampleOtp.setId(1L);
        sampleOtp.setPhoneNumber("+1234567890");
        sampleOtp.setOtpCode("123456");
        sampleOtp.setIsVerified(false);
        sampleOtp.setExpiresAt(LocalDateTime.now().plusMinutes(5));
        sampleOtp.setRetryCount(0);
        sampleOtp.setMaxRetries(3);

        sampleConfig = new TwoFactorAuthConfig();
        sampleConfig.setId(1L);
        sampleConfig.setAuthenticationMethod("SMS");
        // retryLimit/otpExpiryTime removed from model; not setting on entity
        
        TwoFactorAuthSmsDetails smsDetails = new TwoFactorAuthSmsDetails();
        smsDetails.setSmsGateway("Twilio");
        sampleConfig.setSmsDetails(smsDetails);

        emailConfig = new TwoFactorAuthConfig();
        emailConfig.setId(2L);
        emailConfig.setAuthenticationMethod("Email");
        // retryLimit/otpExpiryTime removed from model; not setting on entity
        
        TwoFactorAuthEmailDetails emailDetails = new TwoFactorAuthEmailDetails();
        emailDetails.setEmailSubject("OTP Code");
        emailDetails.setEmailBody("Your OTP is: {otp}");
        emailConfig.setEmailDetails(emailDetails);
    }

    @Test
    @DisplayName("Test generateAndSendOtp - Success with Twilio")
    void generateAndSendOtp_Success_Twilio() {
        // Arrange
        List<TwoFactorAuthConfig> configs = Arrays.asList(sampleConfig);
        when(configRepository.findAll()).thenReturn(configs);
        when(otpRepository.findTopByPhoneNumberAndIsVerifiedFalseOrderByCreatedAtDesc(anyString()))
            .thenReturn(Optional.empty());
        when(otpRepository.save(any(OtpVerification.class))).thenReturn(sampleOtp);
        when(twilioSmsService.sendOtpSms(anyString(), anyString())).thenReturn(true);

        // Act
        String result = otpService.generateAndSendOtp("+1234567890", "session123");

        // Assert
        assertNotNull(result);
        verify(otpRepository, times(1)).save(any(OtpVerification.class));
        verify(twilioSmsService).sendOtpSms(anyString(), anyString());
    }

    @Test
    @DisplayName("Test generateAndSendOtp - Success with Nexmo")
    void generateAndSendOtp_Success_Nexmo() {
        // Arrange
        TwoFactorAuthConfig nexmoConfig = new TwoFactorAuthConfig();
        nexmoConfig.setId(1L);
        nexmoConfig.setAuthenticationMethod("SMS");
        nexmoConfig.setRetryLimit(3);
        nexmoConfig.setOtpExpiryTime(300);
        
        TwoFactorAuthSmsDetails smsDetails = new TwoFactorAuthSmsDetails();
        smsDetails.setSmsGateway("Nexmo");
        nexmoConfig.setSmsDetails(smsDetails);

        List<TwoFactorAuthConfig> configs = Arrays.asList(nexmoConfig);
        when(configRepository.findAll()).thenReturn(configs);
        when(otpRepository.findTopByPhoneNumberAndIsVerifiedFalseOrderByCreatedAtDesc(anyString()))
            .thenReturn(Optional.empty());
        when(otpRepository.save(any(OtpVerification.class))).thenReturn(sampleOtp);
        when(nexmoSmsService.sendOtpSms(anyString(), anyString())).thenReturn(true);

        // Act
        String result = otpService.generateAndSendOtp("+1234567890", "session123");

        // Assert
        assertNotNull(result);
        verify(nexmoSmsService).sendOtpSms(anyString(), anyString());
    }

    @Test
    @DisplayName("Test generateAndSendOtp - No config found")
    void generateAndSendOtp_NoConfig() {
        // Arrange
        when(configRepository.findAll()).thenReturn(Collections.emptyList());

        // Act
        String result = otpService.generateAndSendOtp("+1234567890", "session123");

        // Assert
        assertNull(result);
    }

    @Test
    @DisplayName("Test generateAndSendOtp - SMS send fails")
    void generateAndSendOtp_SendFails() {
        // Arrange
        List<TwoFactorAuthConfig> configs = Arrays.asList(sampleConfig);
        when(configRepository.findAll()).thenReturn(configs);
        when(otpRepository.findTopByPhoneNumberAndIsVerifiedFalseOrderByCreatedAtDesc(anyString()))
            .thenReturn(Optional.empty());
        when(otpRepository.save(any(OtpVerification.class))).thenReturn(sampleOtp);
        when(twilioSmsService.sendOtpSms(anyString(), anyString())).thenReturn(false);

        // Act
        String result = otpService.generateAndSendOtp("+1234567890", "session123");

        // Assert
        assertNull(result);
    }

    @Test
    @DisplayName("Test generateAndSendOtp - Invalidates existing OTP")
    void generateAndSendOtp_InvalidatesExisting() {
        // Arrange
        OtpVerification existingOtp = new OtpVerification();
        existingOtp.setId(2L);
        existingOtp.setPhoneNumber("+1234567890");
        existingOtp.setIsVerified(false);
        existingOtp.setIsExpired(false);

        List<TwoFactorAuthConfig> configs = Arrays.asList(sampleConfig);
        when(configRepository.findAll()).thenReturn(configs);
        when(otpRepository.findTopByPhoneNumberAndIsVerifiedFalseOrderByCreatedAtDesc(anyString()))
            .thenReturn(Optional.of(existingOtp));
        when(otpRepository.save(any(OtpVerification.class))).thenReturn(sampleOtp);
        when(twilioSmsService.sendOtpSms(anyString(), anyString())).thenReturn(true);

        // Act
        String result = otpService.generateAndSendOtp("+1234567890", "session123");

        // Assert
        assertNotNull(result);
        verify(otpRepository, times(2)).save(any(OtpVerification.class));
        assertTrue(existingOtp.getIsExpired());
    }

    @Test
    @DisplayName("Test validateOtp - Success")
    void validateOtp_Success() {
        // Arrange
        when(otpRepository.findByPhoneNumberAndOtpCodeAndIsVerifiedFalseAndIsExpiredFalse(anyString(), anyString()))
            .thenReturn(Optional.of(sampleOtp));
        when(otpRepository.save(any(OtpVerification.class))).thenReturn(sampleOtp);

        // Act
        OtpService.OtpValidationResult result = otpService.validateOtp("+1234567890", "123456");

        // Assert
        assertNotNull(result);
        assertTrue(result.isValid());
        assertTrue(sampleOtp.getIsVerified());
    }

    @Test
    @DisplayName("Test validateOtp - Expired OTP")
    void validateOtp_Expired() {
        // Arrange
        sampleOtp.setExpiresAt(LocalDateTime.now().minusMinutes(1));
        when(otpRepository.findByPhoneNumberAndOtpCodeAndIsVerifiedFalseAndIsExpiredFalse(anyString(), anyString()))
            .thenReturn(Optional.of(sampleOtp));
        when(otpRepository.save(any(OtpVerification.class))).thenReturn(sampleOtp);

        // Act
        OtpService.OtpValidationResult result = otpService.validateOtp("+1234567890", "123456");

        // Assert
        assertNotNull(result);
        assertFalse(result.isValid());
        assertTrue(sampleOtp.getIsExpired());
    }

    @Test
    @DisplayName("Test validateOtp - Max retries exceeded")
    void validateOtp_MaxRetriesExceeded() {
        // Arrange
        sampleOtp.setRetryCount(3);
        sampleOtp.setMaxRetries(3);
        when(otpRepository.findByPhoneNumberAndOtpCodeAndIsVerifiedFalseAndIsExpiredFalse(anyString(), anyString()))
            .thenReturn(Optional.of(sampleOtp));

        // Act
        OtpService.OtpValidationResult result = otpService.validateOtp("+1234567890", "123456");

        // Assert
        assertNotNull(result);
        assertFalse(result.isValid());
        assertTrue(result.getMessage().contains("Maximum retry limit"));
    }

    @Test
    @DisplayName("Test validateOtp - Invalid OTP with retry")
    void validateOtp_InvalidOtp_WithRetry() {
        // Arrange
        when(otpRepository.findByPhoneNumberAndOtpCodeAndIsVerifiedFalseAndIsExpiredFalse(anyString(), anyString()))
            .thenReturn(Optional.empty());
        when(otpRepository.findTopByPhoneNumberAndIsVerifiedFalseOrderByCreatedAtDesc(anyString()))
            .thenReturn(Optional.of(sampleOtp));
        when(otpRepository.save(any(OtpVerification.class))).thenReturn(sampleOtp);

        // Act
        OtpService.OtpValidationResult result = otpService.validateOtp("+1234567890", "wrong-otp");

        // Assert
        assertNotNull(result);
        assertFalse(result.isValid());
        assertEquals(1, sampleOtp.getRetryCount());
    }

    @Test
    @DisplayName("Test validateOtp - Invalid OTP expired")
    void validateOtp_InvalidOtp_Expired() {
        // Arrange
        sampleOtp.setExpiresAt(LocalDateTime.now().minusMinutes(1));
        when(otpRepository.findByPhoneNumberAndOtpCodeAndIsVerifiedFalseAndIsExpiredFalse(anyString(), anyString()))
            .thenReturn(Optional.empty());
        when(otpRepository.findTopByPhoneNumberAndIsVerifiedFalseOrderByCreatedAtDesc(anyString()))
            .thenReturn(Optional.of(sampleOtp));
        when(otpRepository.save(any(OtpVerification.class))).thenReturn(sampleOtp);

        // Act
        OtpService.OtpValidationResult result = otpService.validateOtp("+1234567890", "wrong-otp");

        // Assert
        assertNotNull(result);
        assertFalse(result.isValid());
        assertTrue(result.getMessage().contains("expired"));
    }

    @Test
    @DisplayName("Test validateOtp - No OTP found")
    void validateOtp_NoOtpFound() {
        // Arrange
        when(otpRepository.findByPhoneNumberAndOtpCodeAndIsVerifiedFalseAndIsExpiredFalse(anyString(), anyString()))
            .thenReturn(Optional.empty());
        when(otpRepository.findTopByPhoneNumberAndIsVerifiedFalseOrderByCreatedAtDesc(anyString()))
            .thenReturn(Optional.empty());

        // Act
        OtpService.OtpValidationResult result = otpService.validateOtp("+1234567890", "123456");

        // Assert
        assertNotNull(result);
        assertFalse(result.isValid());
    }

    @Test
    @DisplayName("Test generateAndSendOtpViaNexmo - Success")
    void generateAndSendOtpViaNexmo_Success() {
        // Arrange
        List<TwoFactorAuthConfig> configs = Arrays.asList(sampleConfig);
        when(configRepository.findAll()).thenReturn(configs);
        when(otpRepository.findTopByPhoneNumberAndIsVerifiedFalseOrderByCreatedAtDesc(anyString()))
            .thenReturn(Optional.empty());
        when(otpRepository.save(any(OtpVerification.class))).thenReturn(sampleOtp);
        when(nexmoSmsService.sendOtpSms(anyString(), anyString())).thenReturn(true);

        // Act
        String result = otpService.generateAndSendOtpViaNexmo("+1234567890", "session123");

        // Assert
        assertNotNull(result);
        verify(nexmoSmsService).sendOtpSms(anyString(), anyString());
    }

    @Test
    @DisplayName("Test generateAndSendOtpViaNexmo - No config uses defaults")
    void generateAndSendOtpViaNexmo_NoConfig_Defaults() {
        // Arrange
        when(configRepository.findAll()).thenReturn(Collections.emptyList());
        when(otpRepository.findTopByPhoneNumberAndIsVerifiedFalseOrderByCreatedAtDesc(anyString()))
            .thenReturn(Optional.empty());
        when(otpRepository.save(any(OtpVerification.class))).thenReturn(sampleOtp);
        when(nexmoSmsService.sendOtpSms(anyString(), anyString())).thenReturn(true);

        // Act
        String result = otpService.generateAndSendOtpViaNexmo("+1234567890", "session123");

        // Assert
        assertNotNull(result);
    }

    @Test
    @DisplayName("Test generateAndSendOtpEmail - Success")
    void generateAndSendOtpEmail_Success() {
        // Arrange
        List<TwoFactorAuthConfig> configs = Arrays.asList(emailConfig);
        when(configRepository.findByAuthenticationMethodWithEmailDetails("Email")).thenReturn(configs);
        when(otpRepository.findTopByEmailAddressAndIsVerifiedFalseOrderByCreatedAtDesc(anyString()))
            .thenReturn(Optional.empty());
        when(otpRepository.save(any(OtpVerification.class))).thenReturn(sampleOtp);
        when(mojoAuthEmailService.sendOtpEmail(anyString(), anyString(), anyString(), anyString()))
            .thenReturn(true);

        // Act
        String result = otpService.generateAndSendOtpEmail("test@example.com", "session123");

        // Assert
        assertNotNull(result);
        verify(mojoAuthEmailService).sendOtpEmail(anyString(), anyString(), anyString(), anyString());
    }

    @Test
    @DisplayName("Test generateAndSendOtpEmail - No config")
    void generateAndSendOtpEmail_NoConfig() {
        // Arrange
        when(configRepository.findByAuthenticationMethodWithEmailDetails("Email")).thenReturn(Collections.emptyList());

        // Act
        String result = otpService.generateAndSendOtpEmail("test@example.com", "session123");

        // Assert
        assertNull(result);
    }

    @Test
    @DisplayName("Test validateOtpEmail - Success")
    void validateOtpEmail_Success() {
        // Arrange
        sampleOtp.setEmailAddress("test@example.com");
        when(otpRepository.findTopByEmailAddressAndIsVerifiedFalseOrderByCreatedAtDesc(anyString()))
            .thenReturn(Optional.of(sampleOtp));
        when(otpRepository.save(any(OtpVerification.class))).thenReturn(sampleOtp);

        // Act
        OtpService.OtpValidationResult result = otpService.validateOtpEmail("test@example.com", "123456");

        // Assert
        assertNotNull(result);
        assertTrue(result.isValid());
        assertTrue(sampleOtp.getIsVerified());
    }

    @Test
    @DisplayName("Test validateOtpEmail - Expired OTP")
    void validateOtpEmail_Expired() {
        // Arrange
        sampleOtp.setEmailAddress("test@example.com");
        sampleOtp.setExpiresAt(LocalDateTime.now().minusMinutes(1));
        when(otpRepository.findTopByEmailAddressAndIsVerifiedFalseOrderByCreatedAtDesc(anyString()))
            .thenReturn(Optional.of(sampleOtp));
        when(otpRepository.save(any(OtpVerification.class))).thenReturn(sampleOtp);

        // Act
        OtpService.OtpValidationResult result = otpService.validateOtpEmail("test@example.com", "123456");

        // Assert
        assertNotNull(result);
        assertFalse(result.isValid());
        assertTrue(result.getMessage().contains("expired"));
        assertTrue(sampleOtp.getIsExpired());
    }

    @Test
    @DisplayName("Test validateOtpEmail - Max retries exceeded")
    void validateOtpEmail_MaxRetriesExceeded() {
        // Arrange
        sampleOtp.setEmailAddress("test@example.com");
        sampleOtp.setRetryCount(3);
        sampleOtp.setMaxRetries(3);
        when(otpRepository.findTopByEmailAddressAndIsVerifiedFalseOrderByCreatedAtDesc(anyString()))
            .thenReturn(Optional.of(sampleOtp));

        // Act
        OtpService.OtpValidationResult result = otpService.validateOtpEmail("test@example.com", "123456");

        // Assert
        assertNotNull(result);
        assertFalse(result.isValid());
        assertTrue(result.getMessage().contains("Maximum retry limit"));
    }

    @Test
    @DisplayName("Test validateOtpEmail - Invalid OTP code")
    void validateOtpEmail_InvalidOtp() {
        // Arrange
        sampleOtp.setEmailAddress("test@example.com");
        when(otpRepository.findTopByEmailAddressAndIsVerifiedFalseOrderByCreatedAtDesc(anyString()))
            .thenReturn(Optional.of(sampleOtp));
        when(otpRepository.save(any(OtpVerification.class))).thenReturn(sampleOtp);

        // Act
        OtpService.OtpValidationResult result = otpService.validateOtpEmail("test@example.com", "wrong-otp");

        // Assert
        assertNotNull(result);
        assertFalse(result.isValid());
        assertEquals(1, sampleOtp.getRetryCount());
    }

    @Test
    @DisplayName("Test validateOtpEmail - No OTP found")
    void validateOtpEmail_NoOtpFound() {
        // Arrange
        when(otpRepository.findTopByEmailAddressAndIsVerifiedFalseOrderByCreatedAtDesc(anyString()))
            .thenReturn(Optional.empty());

        // Act
        OtpService.OtpValidationResult result = otpService.validateOtpEmail("test@example.com", "123456");

        // Assert
        assertNotNull(result);
        assertFalse(result.isValid());
        assertTrue(result.getMessage().contains("No OTP found"));
    }

    @Test
    @DisplayName("Test validateOtpEmail - MojoAuth OTP with stateId")
    void validateOtpEmail_MojoAuth_WithStateId() {
        // Arrange
        sampleOtp.setEmailAddress("test@example.com");
        sampleOtp.setStateId("state123");
        when(otpRepository.findTopByEmailAddressAndIsVerifiedFalseOrderByCreatedAtDesc(anyString()))
            .thenReturn(Optional.of(sampleOtp));
        when(mojoAuthEmailService.verifyMojoAuthOtp(anyString(), anyString())).thenReturn(true);
        when(otpRepository.save(any(OtpVerification.class))).thenReturn(sampleOtp);

        // Act
        OtpService.OtpValidationResult result = otpService.validateOtpEmail("test@example.com", "otp123");

        // Assert
        assertNotNull(result);
        assertTrue(result.isValid());
        verify(mojoAuthEmailService).verifyMojoAuthOtp("state123", "otp123");
    }

    @Test
    @DisplayName("Test validateOtpEmail - Exception handling")
    void validateOtpEmail_Exception() {
        // Arrange
        when(otpRepository.findTopByEmailAddressAndIsVerifiedFalseOrderByCreatedAtDesc(anyString()))
            .thenThrow(new RuntimeException("Database error"));

        // Act
        OtpService.OtpValidationResult result = otpService.validateOtpEmail("test@example.com", "123456");

        // Assert
        assertNotNull(result);
        assertFalse(result.isValid());
    }

    @Test
    @DisplayName("Test validateOtpEmail - MojoAuth OTP")
    void validateOtpEmail_MojoAuth() {
        // Arrange
        sampleOtp.setEmailAddress("test@example.com");
        sampleOtp.setOtpCode("MOJOAUTH");
        sampleOtp.setStateId("state123");
        when(otpRepository.findTopByEmailAddressAndIsVerifiedFalseOrderByCreatedAtDesc(anyString()))
            .thenReturn(Optional.of(sampleOtp));
        when(mojoAuthEmailService.verifyMojoAuthOtp(anyString(), anyString())).thenReturn(true);
        when(otpRepository.save(any(OtpVerification.class))).thenReturn(sampleOtp);

        // Act
        OtpService.OtpValidationResult result = otpService.validateOtpEmail("test@example.com", "otp123");

        // Assert
        assertNotNull(result);
        assertTrue(result.isValid());
        verify(mojoAuthEmailService).verifyMojoAuthOtp("state123", "otp123");
    }

    @Test
    @DisplayName("Test validateOtpEmail - MojoAuth OTP invalid")
    void validateOtpEmail_MojoAuth_Invalid() {
        // Arrange
        sampleOtp.setEmailAddress("test@example.com");
        sampleOtp.setOtpCode("MOJOAUTH");
        sampleOtp.setStateId("state123");
        when(otpRepository.findTopByEmailAddressAndIsVerifiedFalseOrderByCreatedAtDesc(anyString()))
            .thenReturn(Optional.of(sampleOtp));
        when(mojoAuthEmailService.verifyMojoAuthOtp(anyString(), anyString())).thenReturn(false);
        when(otpRepository.save(any(OtpVerification.class))).thenReturn(sampleOtp);

        // Act
        OtpService.OtpValidationResult result = otpService.validateOtpEmail("test@example.com", "otp123");

        // Assert
        assertNotNull(result);
        assertFalse(result.isValid());
        assertEquals(1, sampleOtp.getRetryCount());
    }

    @Test
    @DisplayName("Test generateAndSendMojoAuthOtp - Success")
    void generateAndSendMojoAuthOtp_Success() {
        // Arrange
        List<TwoFactorAuthConfig> configs = Arrays.asList(emailConfig);
        when(configRepository.findByAuthenticationMethodWithEmailDetails("Email")).thenReturn(configs);
        when(otpRepository.findTopByEmailAddressAndIsVerifiedFalseOrderByCreatedAtDesc(anyString()))
            .thenReturn(Optional.empty());
        when(otpRepository.save(any(OtpVerification.class))).thenReturn(sampleOtp);
        when(mojoAuthEmailService.sendMojoAuthOtp(anyString(), anyString(), anyString()))
            .thenReturn("state123");

        // Act
        String result = otpService.generateAndSendMojoAuthOtp("test@example.com", "session123");

        // Assert
        assertNotNull(result);
        assertEquals("state123", result);
    }

    @Test
    @DisplayName("Test validateMojoAuthOtp - Success")
    void validateMojoAuthOtp_Success() {
        // Arrange
        sampleOtp.setEmailAddress("test@example.com");
        sampleOtp.setStateId("state123");
        when(otpRepository.findTopByEmailAddressAndIsVerifiedFalseOrderByCreatedAtDesc(anyString()))
            .thenReturn(Optional.of(sampleOtp));
        when(mojoAuthEmailService.verifyMojoAuthOtp(anyString(), anyString())).thenReturn(true);
        when(otpRepository.save(any(OtpVerification.class))).thenReturn(sampleOtp);

        // Act
        OtpService.OtpValidationResult result = otpService.validateMojoAuthOtp("test@example.com", "otp123");

        // Assert
        assertNotNull(result);
        assertTrue(result.isValid());
    }

    @Test
    @DisplayName("Test validateMojoAuthOtp - No state ID")
    void validateMojoAuthOtp_NoStateId() {
        // Arrange
        sampleOtp.setEmailAddress("test@example.com");
        sampleOtp.setStateId(null);
        when(otpRepository.findTopByEmailAddressAndIsVerifiedFalseOrderByCreatedAtDesc(anyString()))
            .thenReturn(Optional.of(sampleOtp));

        // Act
        OtpService.OtpValidationResult result = otpService.validateMojoAuthOtp("test@example.com", "otp123");

        // Assert
        assertNotNull(result);
        assertFalse(result.isValid());
    }

    @Test
    @DisplayName("Test generateAndSendMailersendOtp - Success")
    void generateAndSendMailersendOtp_Success() {
        // Arrange
        EmailGatewayCredentials creds = new EmailGatewayCredentials();
        creds.setGatewayName("Mailersend");
        creds.setIsActive(true);
        creds.setClientId("api-token");
        creds.setIdpUrl("from@example.com");

        List<TwoFactorAuthConfig> configs = Arrays.asList(emailConfig);
        when(credentialsRepository.findByGatewayNameAndIsActiveTrue("Mailersend")).thenReturn(Optional.of(creds));
        when(configRepository.findByAuthenticationMethodWithEmailDetails("Email")).thenReturn(configs);
        when(otpRepository.findTopByEmailAddressAndIsVerifiedFalseOrderByCreatedAtDesc(anyString()))
            .thenReturn(Optional.empty());
        when(otpRepository.save(any(OtpVerification.class))).thenReturn(sampleOtp);
        when(mailersendEmailService.sendOtpEmail(anyString(), anyString(), anyString(), anyString(), anyString()))
            .thenReturn(true);

        // Act
        String result = otpService.generateAndSendMailersendOtp("test@example.com", "session123");

        // Assert
        assertNotNull(result);
        verify(mailersendEmailService).sendOtpEmail(anyString(), anyString(), anyString(), anyString(), anyString());
    }

    @Test
    @DisplayName("Test generateAndSendMailersendOtp - Invalid email")
    void generateAndSendMailersendOtp_InvalidEmail() {
        // Act & Assert
        assertThrows(OtpException.class, () -> {
            otpService.generateAndSendMailersendOtp("invalid-email", "session123");
        });
    }

    @Test
    @DisplayName("Test generateAndSendMailersendOtp - No credentials")
    void generateAndSendMailersendOtp_NoCredentials() {
        // Arrange
        when(credentialsRepository.findByGatewayNameAndIsActiveTrue("Mailersend")).thenReturn(Optional.empty());

        // Act & Assert
        assertThrows(OtpException.class, () -> {
            otpService.generateAndSendMailersendOtp("test@example.com", "session123");
        });
    }

    @Test
    @DisplayName("Test generateAndSendMailersendOtp - Any domain allowed")
    void generateAndSendMailersendOtp_AnyDomainAllowedTest() {
        // Arrange
        EmailGatewayCredentials creds = new EmailGatewayCredentials();
        creds.setGatewayName("Mailersend");
        creds.setIsActive(true);
        creds.setClientId("api-token");
        creds.setIdpUrl("from@example.com");

        TwoFactorAuthEmailDetails emailDetails = new TwoFactorAuthEmailDetails();
        emailDetails.setEmailSubject("OTP Code");
        emailDetails.setEmailBody("Your OTP is: {otp}");
        emailConfig.setEmailDetails(emailDetails);
        emailConfig.setRetryLimit(3);
        emailConfig.setOtpExpiryTime(300);

        List<TwoFactorAuthConfig> configs = Arrays.asList(emailConfig);
        when(credentialsRepository.findByGatewayNameAndIsActiveTrue("Mailersend"))
            .thenReturn(Optional.of(creds));
        when(configRepository.findByAuthenticationMethodWithEmailDetails("Email"))
            .thenReturn(configs);
        when(mailersendEmailService.sendOtpEmail(anyString(), anyString(), anyString(), anyString(), anyString()))
            .thenReturn(true);
        when(otpRepository.save(any(OtpVerification.class))).thenAnswer(i -> i.getArgument(0));
        
        // Act
        String result = otpService.generateAndSendMailersendOtp("test@anydomain.com", "session123");
        
        // Assert
        assertNotNull(result);
        verify(mailersendEmailService).sendOtpEmail(eq("test@anydomain.com"), anyString(), anyString(), anyString(), anyString());
    }
    
    @Test
    @DisplayName("Test generateAndSendMailersendOtp - Success with email details")
    void generateAndSendMailersendOtp_SuccessWithEmailDetails() {
        // Arrange
        EmailGatewayCredentials creds = new EmailGatewayCredentials();
        creds.setGatewayName("Mailersend");
        creds.setIsActive(true);
        creds.setClientId("api-token");
        creds.setIdpUrl("from@example.com"); // From email
        
        TwoFactorAuthEmailDetails emailDetails = new TwoFactorAuthEmailDetails();
        emailDetails.setEmailSubject("OTP Code");
        emailDetails.setEmailBody("Your OTP is: {otp}");
        emailConfig.setEmailDetails(emailDetails);
        emailConfig.setRetryLimit(3);
        emailConfig.setOtpExpiryTime(300);
        
        List<TwoFactorAuthConfig> configs = Arrays.asList(emailConfig);
        when(credentialsRepository.findByGatewayNameAndIsActiveTrue("Mailersend"))
            .thenReturn(Optional.of(creds));
        when(configRepository.findByAuthenticationMethodWithEmailDetails("Email"))
            .thenReturn(configs);
        when(mailersendEmailService.sendOtpEmail(anyString(), anyString(), anyString(), anyString(), anyString()))
            .thenReturn(true);
        when(otpRepository.save(any(OtpVerification.class))).thenAnswer(i -> i.getArgument(0));
        
        // Act
        String result = otpService.generateAndSendMailersendOtp("test@example.com", "session123");
        
        // Assert
        assertNotNull(result);
        verify(mailersendEmailService).sendOtpEmail(eq("test@example.com"), anyString(), anyString(), anyString(), anyString());
    }
    
    @Test
    @DisplayName("Test generateAndSendMailersendOtp - No domain restriction")
    void generateAndSendMailersendOtp_NoDomainRestriction() {
        // Arrange
        EmailGatewayCredentials creds = new EmailGatewayCredentials();
        creds.setGatewayName("Mailersend");
        creds.setIsActive(true);
        creds.setClientId("api-token");
        creds.setIdpUrl("from@example.com"); // From email
        
        TwoFactorAuthEmailDetails emailDetails = new TwoFactorAuthEmailDetails();
        emailDetails.setEmailSubject("OTP Code");
        emailDetails.setEmailBody("Your OTP is: {otp}");
        emailConfig.setEmailDetails(emailDetails);
        emailConfig.setRetryLimit(3);
        emailConfig.setOtpExpiryTime(300);
        
        List<TwoFactorAuthConfig> configs = Arrays.asList(emailConfig);
        when(credentialsRepository.findByGatewayNameAndIsActiveTrue("Mailersend"))
            .thenReturn(Optional.of(creds));
        when(configRepository.findByAuthenticationMethodWithEmailDetails("Email"))
            .thenReturn(configs);
        when(mailersendEmailService.sendOtpEmail(anyString(), anyString(), anyString(), anyString(), anyString()))
            .thenReturn(true);
        when(otpRepository.save(any(OtpVerification.class))).thenAnswer(i -> i.getArgument(0));
        
        // Act
        String result = otpService.generateAndSendMailersendOtp("test@anydomain.com", "session123");
        
        // Assert
        assertNotNull(result);
        verify(mailersendEmailService).sendOtpEmail(eq("test@anydomain.com"), anyString(), anyString(), anyString(), anyString());
    }

    @Test
    @DisplayName("Test validateMailersendOtp - Success")
    void validateMailersendOtp_Success() {
        // Arrange
        sampleOtp.setEmailAddress("test@example.com");
        when(otpRepository.findTopByEmailAddressAndIsVerifiedFalseOrderByCreatedAtDesc(anyString()))
            .thenReturn(Optional.of(sampleOtp));
        when(otpRepository.save(any(OtpVerification.class))).thenReturn(sampleOtp);

        // Act
        OtpService.OtpValidationResult result = otpService.validateMailersendOtp("test@example.com", "123456");

        // Assert
        assertNotNull(result);
        assertTrue(result.isValid());
        verify(otpRepository).findTopByEmailAddressAndIsVerifiedFalseOrderByCreatedAtDesc("test@example.com");
    }

    @Test
    @DisplayName("Test validateMailersendOtp - Expired OTP")
    void validateMailersendOtp_Expired() {
        // Arrange
        sampleOtp.setEmailAddress("test@example.com");
        sampleOtp.setExpiresAt(LocalDateTime.now().minusMinutes(1));
        when(otpRepository.findTopByEmailAddressAndIsVerifiedFalseOrderByCreatedAtDesc(anyString()))
            .thenReturn(Optional.of(sampleOtp));
        when(otpRepository.save(any(OtpVerification.class))).thenReturn(sampleOtp);

        // Act
        OtpService.OtpValidationResult result = otpService.validateMailersendOtp("test@example.com", "123456");

        // Assert
        assertNotNull(result);
        assertFalse(result.isValid());
        assertTrue(result.getMessage().contains("expired"));
    }

    @Test
    @DisplayName("Test validateMailersendOtp - Max retries exceeded")
    void validateMailersendOtp_MaxRetriesExceeded() {
        // Arrange
        sampleOtp.setEmailAddress("test@example.com");
        sampleOtp.setRetryCount(3);
        sampleOtp.setMaxRetries(3);
        when(otpRepository.findTopByEmailAddressAndIsVerifiedFalseOrderByCreatedAtDesc(anyString()))
            .thenReturn(Optional.of(sampleOtp));

        // Act
        OtpService.OtpValidationResult result = otpService.validateMailersendOtp("test@example.com", "123456");

        // Assert
        assertNotNull(result);
        assertFalse(result.isValid());
        assertTrue(result.getMessage().contains("Maximum retry limit"));
    }

    @Test
    @DisplayName("Test validateMailersendOtp - Invalid OTP code")
    void validateMailersendOtp_InvalidOtp() {
        // Arrange
        sampleOtp.setEmailAddress("test@example.com");
        when(otpRepository.findTopByEmailAddressAndIsVerifiedFalseOrderByCreatedAtDesc(anyString()))
            .thenReturn(Optional.of(sampleOtp));
        when(otpRepository.save(any(OtpVerification.class))).thenReturn(sampleOtp);

        // Act
        OtpService.OtpValidationResult result = otpService.validateMailersendOtp("test@example.com", "wrong-otp");

        // Assert
        assertNotNull(result);
        assertFalse(result.isValid());
        assertEquals(1, sampleOtp.getRetryCount());
    }

    @Test
    @DisplayName("Test validateMailersendOtp - No OTP found")
    void validateMailersendOtp_NoOtpFound() {
        // Arrange
        when(otpRepository.findTopByEmailAddressAndIsVerifiedFalseOrderByCreatedAtDesc(anyString()))
            .thenReturn(Optional.empty());

        // Act
        OtpService.OtpValidationResult result = otpService.validateMailersendOtp("test@example.com", "123456");

        // Assert
        assertNotNull(result);
        assertFalse(result.isValid());
        assertTrue(result.getMessage().contains("No OTP found"));
    }

    @Test
    @DisplayName("Test validateMailersendOtp - Exception handling")
    void validateMailersendOtp_Exception() {
        // Arrange
        when(otpRepository.findTopByEmailAddressAndIsVerifiedFalseOrderByCreatedAtDesc(anyString()))
            .thenThrow(new RuntimeException("Database error"));

        // Act
        OtpService.OtpValidationResult result = otpService.validateMailersendOtp("test@example.com", "123456");

        // Assert
        assertNotNull(result);
        assertFalse(result.isValid());
    }

    @Test
    @DisplayName("Test generateAndSendOtp - Exception handling")
    void generateAndSendOtp_Exception() {
        // Arrange
        when(configRepository.findAll()).thenThrow(new RuntimeException("Database error"));

        // Act
        String result = otpService.generateAndSendOtp("+1234567890", "session123");

        // Assert
        assertNull(result);
    }

    @Test
    @DisplayName("Test validateOtp - Exception handling")
    void validateOtp_Exception() {
        // Arrange
        when(otpRepository.findByPhoneNumberAndOtpCodeAndIsVerifiedFalseAndIsExpiredFalse(anyString(), anyString()))
            .thenThrow(new RuntimeException("Database error"));

        // Act
        OtpService.OtpValidationResult result = otpService.validateOtp("+1234567890", "123456");

        // Assert
        assertNotNull(result);
        assertFalse(result.isValid());
    }
}

