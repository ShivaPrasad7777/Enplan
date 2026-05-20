package com.iqg.enplan.settings.configuration.service;

import com.iqg.enplan.settings.configuration.dto.SmsDetailsDto;
import com.iqg.enplan.settings.configuration.dto.TwoFactorAuthConfigDto;
import com.iqg.enplan.settings.configuration.dto.EmailDetailsDto;
import com.iqg.enplan.settings.configuration.dto.AuthenticatorDetailsDto;
import com.iqg.enplan.settings.configuration.model.TwoFactorAuthConfig;
import com.iqg.enplan.settings.configuration.repository.TwoFactorAuthConfigRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class TwoFactorAuthConfigServiceTest {

    @Mock
    private TwoFactorAuthConfigRepository configRepo;

    @InjectMocks
    private TwoFactorAuthConfigService service;

    private TwoFactorAuthConfig sampleConfig;
    private TwoFactorAuthConfigDto sampleDto;

    @BeforeEach
    void setUp() {
        sampleConfig = new TwoFactorAuthConfig();
        sampleConfig.setId(1L);
        sampleConfig.setAuthenticationMethod("SMS");
        // retryLimit/otpExpiryTime removed from model; tests should not set them on entity

        sampleDto = new TwoFactorAuthConfigDto();
        sampleDto.setId(1L);
        sampleDto.setAuthenticationMethod("SMS");
        sampleDto.setRetryLimit(3);
        sampleDto.setOtpExpiryTime(300);
        
        // Set SMS details for updateConfig test
        SmsDetailsDto smsDetails = new SmsDetailsDto();
        smsDetails.setSmsGateway("Twilio");
        sampleDto.setSmsDetails(smsDetails);
    }

    @Test
    @DisplayName("Test saveConfig - Success")
    void saveConfig_Success() {
        // Arrange
        when(configRepo.save(any(TwoFactorAuthConfig.class))).thenReturn(sampleConfig);

        // Act
        TwoFactorAuthConfig result = service.saveConfig(sampleConfig);

        // Assert
        assertNotNull(result);
        assertEquals(sampleConfig.getId(), result.getId());
        verify(configRepo).save(sampleConfig);
    }

    @Test
    @DisplayName("Test getConfig - Success")
    void getConfig_Success() {
        // Arrange
        when(configRepo.findById(1L)).thenReturn(Optional.of(sampleConfig));

        // Act
        Optional<TwoFactorAuthConfig> result = service.getConfig(1L);

        // Assert
        assertTrue(result.isPresent());
        assertEquals(sampleConfig.getId(), result.get().getId());
        verify(configRepo).findById(1L);
    }

    @Test
    @DisplayName("Test getConfig - Not Found")
    void getConfig_NotFound() {
        // Arrange
        when(configRepo.findById(999L)).thenReturn(Optional.empty());

        // Act
        Optional<TwoFactorAuthConfig> result = service.getConfig(999L);

        // Assert
        assertFalse(result.isPresent());
        verify(configRepo).findById(999L);
    }

    @Test
    @DisplayName("Test deleteConfig - Success")
    void deleteConfig_Success() {
        // Arrange
        doNothing().when(configRepo).deleteById(1L);

        // Act
        service.deleteConfig(1L);

        // Assert
        verify(configRepo).deleteById(1L);
    }

    @Test
    @DisplayName("Test getAllConfigs - Success")
    void getAllConfigs_Success() {
        // Arrange
        List<TwoFactorAuthConfig> configs = Arrays.asList(sampleConfig);
        when(configRepo.findAll()).thenReturn(configs);

        // Act
        List<TwoFactorAuthConfig> result = service.getAllConfigs();

        // Assert
        assertNotNull(result);
        assertEquals(1, result.size());
        verify(configRepo).findAll();
    }

    @Test
    @DisplayName("Test updateConfig - Success")
    void updateConfig_Success() {
        // Arrange
        when(configRepo.findById(1L)).thenReturn(Optional.of(sampleConfig));
        // Echo back the saved entity so we can assert on updated nested fields
        when(configRepo.save(any(TwoFactorAuthConfig.class))).thenAnswer(invocation -> invocation.getArgument(0));

        // Act
        TwoFactorAuthConfig result = service.updateConfig(1L, sampleDto);

        // Assert
        assertNotNull(result);
        assertEquals("SMS", result.getAuthenticationMethod());
        assertNotNull(result.getSmsDetails());
        assertEquals("Twilio", result.getSmsDetails().getSmsGateway());
        assertNull(result.getEmailDetails());
        assertNull(result.getAuthenticatorDetails());
        verify(configRepo).findById(1L);
        verify(configRepo).save(any(TwoFactorAuthConfig.class));
    }

    @Test
    @DisplayName("Test updateConfig - Email branch")
    void updateConfig_EmailBranch() {
        // Arrange
        when(configRepo.findById(1L)).thenReturn(Optional.of(sampleConfig));
        when(configRepo.save(any(TwoFactorAuthConfig.class))).thenAnswer(invocation -> invocation.getArgument(0));

        TwoFactorAuthConfigDto dto = new TwoFactorAuthConfigDto();
        dto.setAuthenticationMethod("Email");
        dto.setRetryLimit(5);
        dto.setOtpExpiryTime(600);
        EmailDetailsDto email = new EmailDetailsDto();
        email.setEmailSubject("Subject");
        email.setEmailBody("Body");
        dto.setEmailDetails(email);

        // Act
        TwoFactorAuthConfig result = service.updateConfig(1L, dto);

        // Assert
        assertNotNull(result);
        assertEquals("Email", result.getAuthenticationMethod());
        assertNotNull(result.getEmailDetails());
        assertEquals("Subject", result.getEmailDetails().getEmailSubject());
        assertNull(result.getSmsDetails());
        assertNull(result.getAuthenticatorDetails());
        verify(configRepo).findById(1L);
        verify(configRepo).save(any(TwoFactorAuthConfig.class));
    }

    @Test
    @DisplayName("Test updateConfig - Email branch when existing email details present")
    void updateConfig_EmailBranch_ExistingDetails() {
        // Arrange
        // existing has email details already
        com.iqg.enplan.settings.configuration.model.TwoFactorAuthEmailDetails existingEmail = new com.iqg.enplan.settings.configuration.model.TwoFactorAuthEmailDetails();
        existingEmail.setEmailSubject("Old");
        sampleConfig.setEmailDetails(existingEmail);

        when(configRepo.findById(1L)).thenReturn(Optional.of(sampleConfig));
        when(configRepo.save(any(TwoFactorAuthConfig.class))).thenAnswer(invocation -> invocation.getArgument(0));

        TwoFactorAuthConfigDto dto = new TwoFactorAuthConfigDto();
        dto.setAuthenticationMethod("Email");
        EmailDetailsDto email = new EmailDetailsDto();
        email.setEmailSubject("NewSub");
        email.setEmailBody("NewBody");
        dto.setEmailDetails(email);

        // Act
        TwoFactorAuthConfig result = service.updateConfig(1L, dto);

        // Assert
        assertNotNull(result.getEmailDetails());
        assertEquals("NewSub", result.getEmailDetails().getEmailSubject());
        assertEquals("NewBody", result.getEmailDetails().getEmailBody());
        verify(configRepo).findById(1L);
        verify(configRepo).save(any(TwoFactorAuthConfig.class));
    }

    @Test
    @DisplayName("Test updateConfig - Authenticator App branch")
    void updateConfig_AuthenticatorBranch() {
        // Arrange
        when(configRepo.findById(1L)).thenReturn(Optional.of(sampleConfig));
        when(configRepo.save(any(TwoFactorAuthConfig.class))).thenAnswer(invocation -> invocation.getArgument(0));

        TwoFactorAuthConfigDto dto = new TwoFactorAuthConfigDto();
        dto.setAuthenticationMethod("Authenticator App");
        // These should be ignored for Authenticator App
        dto.setRetryLimit(10);
        dto.setOtpExpiryTime(9999);
        AuthenticatorDetailsDto auth = new AuthenticatorDetailsDto();
        auth.setAuthenticatorType("Microsoft");
        auth.setTimeSyncTolerance(2);
        auth.setMinimumDigitsRequired("8");
        dto.setAuthenticatorDetails(auth);

        // Act
        TwoFactorAuthConfig result = service.updateConfig(1L, dto);

        // Assert
        assertNotNull(result);
        assertEquals("Authenticator App", result.getAuthenticationMethod());
        assertNotNull(result.getAuthenticatorDetails());
        assertEquals("Microsoft", result.getAuthenticatorDetails().getAuthenticatorType());
        assertNull(result.getAuthenticatorDetails().getTimeSyncTolerance());
        assertNull(result.getAuthenticatorDetails().getMinimumDigitsRequired());
        // retryLimit and otpExpiryTime removed from model; no assertions here
        assertNull(result.getSmsDetails());
        assertNull(result.getEmailDetails());
        verify(configRepo).findById(1L);
        verify(configRepo).save(any(TwoFactorAuthConfig.class));
    }

    @Test
    @DisplayName("Test updateConfig - Authenticator App when existing auth details present")
    void updateConfig_AuthenticatorBranch_ExistingDetails() {
        // Arrange
        com.iqg.enplan.settings.configuration.model.TwoFactorAuthAuthenticatorDetails existingAuth = new com.iqg.enplan.settings.configuration.model.TwoFactorAuthAuthenticatorDetails();
        existingAuth.setAuthenticatorType("OldType");
        existingAuth.setTimeSyncTolerance(5);
        existingAuth.setMinimumDigitsRequired("6");
        sampleConfig.setAuthenticatorDetails(existingAuth);

        when(configRepo.findById(1L)).thenReturn(Optional.of(sampleConfig));
        when(configRepo.save(any(TwoFactorAuthConfig.class))).thenAnswer(invocation -> invocation.getArgument(0));

        TwoFactorAuthConfigDto dto = new TwoFactorAuthConfigDto();
        dto.setAuthenticationMethod("Authenticator App");
        AuthenticatorDetailsDto auth = new AuthenticatorDetailsDto();
        auth.setAuthenticatorType("Microsoft");
        dto.setAuthenticatorDetails(auth);

        // Act
        TwoFactorAuthConfig result = service.updateConfig(1L, dto);

        // Assert
        assertNotNull(result.getAuthenticatorDetails());
        assertEquals("Microsoft", result.getAuthenticatorDetails().getAuthenticatorType());
        assertNull(result.getAuthenticatorDetails().getTimeSyncTolerance());
        assertNull(result.getAuthenticatorDetails().getMinimumDigitsRequired());
        verify(configRepo).findById(1L);
        verify(configRepo).save(any(TwoFactorAuthConfig.class));
    }

    @Test
    @DisplayName("Test updateConfig - Config Not Found")
    void updateConfig_ConfigNotFound() {
        // Arrange
        when(configRepo.findById(999L)).thenReturn(Optional.empty());

        // Act & Assert
        assertThrows(RuntimeException.class, () -> service.updateConfig(999L, sampleDto));
        verify(configRepo).findById(999L);
        verify(configRepo, never()).save(any(TwoFactorAuthConfig.class));
    }
}

