package com.iqg.enplan.settings.configuration.controller;

import com.iqg.enplan.settings.configuration.dto.MailersendCredentialsDto;
import com.iqg.enplan.settings.configuration.dto.MojoAuthCredentialsDto;
import com.iqg.enplan.settings.configuration.model.EmailGatewayCredentials;
import com.iqg.enplan.settings.configuration.model.TwoFactorAuthConfig;
import com.iqg.enplan.settings.configuration.model.TwoFactorAuthEmailDetails;
import com.iqg.enplan.settings.configuration.repository.EmailGatewayCredentialsRepository;
import com.iqg.enplan.settings.configuration.repository.TwoFactorAuthConfigRepository;
import com.iqg.enplan.settings.configuration.service.MailersendEmailService;
import com.iqg.enplan.settings.configuration.service.MojoAuthEmailService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class EmailGatewayControllerTest {

    @Mock
    private EmailGatewayCredentialsRepository credentialsRepository;

    @Mock
    private MojoAuthEmailService mojoAuthEmailService;

    @Mock
    private MailersendEmailService mailersendEmailService;

    @Mock
    private TwoFactorAuthConfigRepository twoFactorAuthConfigRepository;

    @InjectMocks
    private EmailGatewayController controller;

    private MojoAuthCredentialsDto mojoAuthDto;
    private MailersendCredentialsDto mailersendDto;
    private EmailGatewayCredentials credentials;

    @BeforeEach
    void setUp() {
        mojoAuthDto = new MojoAuthCredentialsDto();
        mojoAuthDto.setClientId("test-client-id");
        mojoAuthDto.setIdpUrl("https://api.mojoauth.com");

        mailersendDto = new MailersendCredentialsDto();
        // Mailersend API token must start with "mlsn." and be at least 64 characters long
        mailersendDto.setApiToken("mlsn." + "a".repeat(60)); // Total: 65 characters
        mailersendDto.setFromEmail("test@example.com");

        credentials = new EmailGatewayCredentials();
        credentials.setId(1L);
        credentials.setGatewayName("MojoAuth");
        credentials.setClientId("test-client-id");
        credentials.setIdpUrl("https://api.mojoauth.com");
    }

    @Test
    @DisplayName("Test saveMojoAuthCredentials - Create New")
    void saveMojoAuthCredentials_CreateNew() {
        // Arrange
        when(credentialsRepository.findByGatewayName("MojoAuth")).thenReturn(Optional.empty());
        when(credentialsRepository.save(any(EmailGatewayCredentials.class))).thenReturn(credentials);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.saveMojoAuthCredentials(mojoAuthDto);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertTrue((Boolean) response.getBody().get("success"));
        verify(credentialsRepository).findByGatewayName("MojoAuth");
        verify(credentialsRepository).save(any(EmailGatewayCredentials.class));
    }

    @Test
    @DisplayName("Test saveMojoAuthCredentials - Update Existing")
    void saveMojoAuthCredentials_UpdateExisting() {
        // Arrange
        when(credentialsRepository.findByGatewayName("MojoAuth")).thenReturn(Optional.of(credentials));
        when(credentialsRepository.save(any(EmailGatewayCredentials.class))).thenReturn(credentials);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.saveMojoAuthCredentials(mojoAuthDto);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get("success"));
        verify(credentialsRepository).findByGatewayName("MojoAuth");
        verify(credentialsRepository).save(any(EmailGatewayCredentials.class));
    }

    @Test
    @DisplayName("Test validateMojoAuthCredentials - Success")
    void validateMojoAuthCredentials_Success() {
        // Arrange
        when(mojoAuthEmailService.validateCredentials(anyString(), anyString())).thenReturn(true);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.validateMojoAuthCredentials(mojoAuthDto);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get("success"));
        verify(mojoAuthEmailService).validateCredentials(anyString(), anyString());
    }

    @Test
    @DisplayName("Test saveMailersendCredentials - Create New")
    void saveMailersendCredentials_CreateNew() {
        // Arrange
        when(credentialsRepository.findByGatewayName("Mailersend")).thenReturn(Optional.empty());
        when(credentialsRepository.save(any(EmailGatewayCredentials.class))).thenReturn(credentials);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.saveMailersendCredentials(mailersendDto);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get("success"));
        verify(credentialsRepository).findByGatewayName("Mailersend");
    }

    @Test
    @DisplayName("Test validateMailersendCredentials - Success")
    void validateMailersendCredentials_Success() {
        // Arrange
        // Use lenient stubbing to avoid strict stubbing issues
        lenient().when(mailersendEmailService.validateCredentials(
            anyString(), 
            anyString(), 
            nullable(String.class))).thenReturn(true);
        lenient().when(mailersendEmailService.getLastValidationError()).thenReturn(null);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.validateMailersendCredentials(mailersendDto);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get("success"));
        verify(mailersendEmailService).validateCredentials(
            anyString(), 
            anyString(), 
            nullable(String.class));
    }

    @Test
    @DisplayName("Test saveMojoAuthCredentials - Exception")
    void saveMojoAuthCredentials_Exception() {
        // Arrange
        when(credentialsRepository.findByGatewayName("MojoAuth"))
            .thenThrow(new RuntimeException("Database error"));

        // Act
        ResponseEntity<Map<String, Object>> response = controller.saveMojoAuthCredentials(mojoAuthDto);

        // Assert
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get("success"));
        verify(credentialsRepository).findByGatewayName("MojoAuth");
    }

    @Test
    @DisplayName("Test validateMojoAuthCredentials - Invalid")
    void validateMojoAuthCredentials_Invalid() {
        // Arrange
        when(mojoAuthEmailService.validateCredentials(anyString(), anyString())).thenReturn(false);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.validateMojoAuthCredentials(mojoAuthDto);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get("success"));
        verify(mojoAuthEmailService).validateCredentials(anyString(), anyString());
    }

    @Test
    @DisplayName("Test validateMojoAuthCredentials - Exception")
    void validateMojoAuthCredentials_Exception() {
        // Arrange
        when(mojoAuthEmailService.validateCredentials(anyString(), anyString()))
            .thenThrow(new RuntimeException("Validation error"));

        // Act
        ResponseEntity<Map<String, Object>> response = controller.validateMojoAuthCredentials(mojoAuthDto);

        // Assert
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get("success"));
        verify(mojoAuthEmailService).validateCredentials(anyString(), anyString());
    }

    @Test
    @DisplayName("Test saveMailersendCredentials - Update Existing")
    void saveMailersendCredentials_UpdateExisting() {
        // Arrange
        EmailGatewayCredentials mailersendCredentials = new EmailGatewayCredentials();
        mailersendCredentials.setId(2L);
        mailersendCredentials.setGatewayName("Mailersend");
        when(credentialsRepository.findByGatewayName("Mailersend"))
            .thenReturn(Optional.of(mailersendCredentials));
        when(credentialsRepository.save(any(EmailGatewayCredentials.class)))
            .thenReturn(mailersendCredentials);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.saveMailersendCredentials(mailersendDto);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get("success"));
        verify(credentialsRepository).findByGatewayName("Mailersend");
        verify(credentialsRepository).save(any(EmailGatewayCredentials.class));
    }

    @Test
    @DisplayName("Test saveMailersendCredentials - Exception")
    void saveMailersendCredentials_Exception() {
        // Arrange
        when(credentialsRepository.findByGatewayName("Mailersend"))
            .thenThrow(new RuntimeException("Database error"));

        // Act
        ResponseEntity<Map<String, Object>> response = controller.saveMailersendCredentials(mailersendDto);

        // Assert
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get("success"));
        verify(credentialsRepository).findByGatewayName("Mailersend");
    }

    @Test
    @DisplayName("Test validateMailersendCredentials - Invalid")
    void validateMailersendCredentials_Invalid() {
        // Arrange
        lenient().when(mailersendEmailService.validateCredentials(
            anyString(), 
            anyString(), 
            nullable(String.class))).thenReturn(false);
        lenient().when(mailersendEmailService.getLastValidationError())
            .thenReturn("Invalid API token format");

        // Act
        ResponseEntity<Map<String, Object>> response = controller.validateMailersendCredentials(mailersendDto);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get("success"));
        verify(mailersendEmailService).validateCredentials(
            anyString(), 
            anyString(), 
            nullable(String.class));
    }

    @Test
    @DisplayName("Test validateMailersendCredentials - Exception")
    void validateMailersendCredentials_Exception() {
        // Arrange
        lenient().when(mailersendEmailService.validateCredentials(
            anyString(), 
            anyString(), 
            nullable(String.class))).thenThrow(new RuntimeException("Validation error"));

        // Act
        ResponseEntity<Map<String, Object>> response = controller.validateMailersendCredentials(mailersendDto);

        // Assert
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get("success"));
        verify(mailersendEmailService).validateCredentials(
            anyString(), 
            anyString(), 
            nullable(String.class));
    }

    @Test
    @DisplayName("Test saveMojoAuthCredentials - Null Client ID")
    void saveMojoAuthCredentials_NullClientId() {
        // Arrange
        mojoAuthDto.setClientId(null);
        when(credentialsRepository.findByGatewayName("MojoAuth")).thenReturn(Optional.empty());
        when(credentialsRepository.save(any(EmailGatewayCredentials.class))).thenReturn(credentials);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.saveMojoAuthCredentials(mojoAuthDto);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get("success"));
        verify(credentialsRepository).save(any(EmailGatewayCredentials.class));
    }

    @Test
    @DisplayName("Test saveMojoAuthCredentials - Null IdP URL")
    void saveMojoAuthCredentials_NullIdpUrl() {
        // Arrange
        mojoAuthDto.setIdpUrl(null);
        when(credentialsRepository.findByGatewayName("MojoAuth")).thenReturn(Optional.empty());
        when(credentialsRepository.save(any(EmailGatewayCredentials.class))).thenReturn(credentials);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.saveMojoAuthCredentials(mojoAuthDto);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get("success"));
        verify(credentialsRepository).save(any(EmailGatewayCredentials.class));
    }

    @Test
    @DisplayName("Test saveMailersendCredentials - Null API Token")
    void saveMailersendCredentials_NullApiToken() {
        // Arrange
        mailersendDto.setApiToken(null);
        when(credentialsRepository.findByGatewayName("Mailersend")).thenReturn(Optional.empty());
        when(credentialsRepository.save(any(EmailGatewayCredentials.class))).thenReturn(credentials);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.saveMailersendCredentials(mailersendDto);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get("success"));
        verify(credentialsRepository).save(any(EmailGatewayCredentials.class));
    }

    @Test
    @DisplayName("Test saveMailersendCredentials - Null From Email")
    void saveMailersendCredentials_NullFromEmail() {
        // Arrange
        mailersendDto.setFromEmail(null);
        when(credentialsRepository.findByGatewayName("Mailersend")).thenReturn(Optional.empty());
        when(credentialsRepository.save(any(EmailGatewayCredentials.class))).thenReturn(credentials);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.saveMailersendCredentials(mailersendDto);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get("success"));
        verify(credentialsRepository).save(any(EmailGatewayCredentials.class));
    }
    
    @Test
    @DisplayName("Test getMojoAuthCredentials - Success")
    void getMojoAuthCredentials_Success() {
        // Arrange
        when(credentialsRepository.findByGatewayName("MojoAuth")).thenReturn(Optional.of(credentials));

        // Act
        ResponseEntity<Map<String, Object>> response = controller.getMojoAuthCredentials();

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertTrue((Boolean) response.getBody().get("success"));
        verify(credentialsRepository).findByGatewayName("MojoAuth");
    }
    
    @Test
    @DisplayName("Test getMojoAuthCredentials - Not Found")
    void getMojoAuthCredentials_NotFound() {
        // Arrange
        when(credentialsRepository.findByGatewayName("MojoAuth")).thenReturn(Optional.empty());

        // Act
        ResponseEntity<Map<String, Object>> response = controller.getMojoAuthCredentials();

        // Assert
        assertEquals(HttpStatus.NOT_FOUND, response.getStatusCode());
        assertNotNull(response.getBody());
        verify(credentialsRepository).findByGatewayName("MojoAuth");
    }
    
    @Test
    @DisplayName("Test getMailersendCredentials - Success")
    void getMailersendCredentials_Success() {
        // Arrange
        EmailGatewayCredentials mailersendCredentials = new EmailGatewayCredentials();
        mailersendCredentials.setId(2L);
        mailersendCredentials.setGatewayName("Mailersend");
        mailersendCredentials.setFromEmail("test@example.com");
        mailersendCredentials.setIsActive(true);
        when(credentialsRepository.findByGatewayName("Mailersend")).thenReturn(Optional.of(mailersendCredentials));

        // Act
        ResponseEntity<Map<String, Object>> response = controller.getMailersendCredentials();

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertTrue((Boolean) response.getBody().get("success"));
        verify(credentialsRepository).findByGatewayName("Mailersend");
    }
    
    @Test
    @DisplayName("Test getMailersendCredentials - Not Found")
    void getMailersendCredentials_NotFound() {
        // Arrange
        when(credentialsRepository.findByGatewayName("Mailersend")).thenReturn(Optional.empty());

        // Act
        ResponseEntity<Map<String, Object>> response = controller.getMailersendCredentials();

        // Assert
        assertEquals(HttpStatus.NOT_FOUND, response.getStatusCode());
        assertNotNull(response.getBody());
        verify(credentialsRepository).findByGatewayName("Mailersend");
    }
    
    @Test
    @DisplayName("Test getMojoAuthConfiguration - Success with Email Details")
    void getMojoAuthConfiguration_SuccessWithEmailDetails() {
        // Arrange
        when(credentialsRepository.findByGatewayName("MojoAuth")).thenReturn(Optional.of(credentials));
        
        TwoFactorAuthConfig config = new TwoFactorAuthConfig();
        config.setId(1L);
        config.setAuthenticationMethod("Email");
        config.setRetryLimit(3);
        config.setOtpExpiryTime(300);
        
        TwoFactorAuthEmailDetails emailDetails = new TwoFactorAuthEmailDetails();
        emailDetails.setEmailSubject("OTP Code");
        emailDetails.setEmailBody("Your OTP is {code}");
        config.setEmailDetails(emailDetails);
        
        when(twoFactorAuthConfigRepository.findByAuthenticationMethodWithEmailDetails("Email"))
            .thenReturn(java.util.Arrays.asList(config));

        // Act
        ResponseEntity<Map<String, Object>> response = controller.getMojoAuthConfiguration();

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertTrue((Boolean) response.getBody().get("success"));
        verify(credentialsRepository).findByGatewayName("MojoAuth");
        verify(twoFactorAuthConfigRepository).findByAuthenticationMethodWithEmailDetails("Email");
    }
    
    @Test
    @DisplayName("Test getMojoAuthConfiguration - Success without Email Details")
    void getMojoAuthConfiguration_SuccessWithoutEmailDetails() {
        // Arrange
        when(credentialsRepository.findByGatewayName("MojoAuth")).thenReturn(Optional.of(credentials));
        when(twoFactorAuthConfigRepository.findByAuthenticationMethodWithEmailDetails("Email"))
            .thenReturn(java.util.Collections.emptyList());

        // Act
        ResponseEntity<Map<String, Object>> response = controller.getMojoAuthConfiguration();

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertTrue((Boolean) response.getBody().get("success"));
        verify(credentialsRepository).findByGatewayName("MojoAuth");
    }
    
    @Test
    @DisplayName("Test getMojoAuthConfiguration - Credentials Not Found")
    void getMojoAuthConfiguration_CredentialsNotFound() {
        // Arrange
        when(credentialsRepository.findByGatewayName("MojoAuth")).thenReturn(Optional.empty());

        // Act
        ResponseEntity<Map<String, Object>> response = controller.getMojoAuthConfiguration();

        // Assert
        assertEquals(HttpStatus.NOT_FOUND, response.getStatusCode());
        verify(credentialsRepository).findByGatewayName("MojoAuth");
    }
    
    @Test
    @DisplayName("Test getMojoAuthConfiguration - Config with null Email Details")
    void getMojoAuthConfiguration_ConfigWithNullEmailDetails() {
        // Arrange
        when(credentialsRepository.findByGatewayName("MojoAuth")).thenReturn(Optional.of(credentials));
        
        TwoFactorAuthConfig config = new TwoFactorAuthConfig();
        config.setId(1L);
        config.setAuthenticationMethod("Email");
        config.setEmailDetails(null);
        
        when(twoFactorAuthConfigRepository.findByAuthenticationMethodWithEmailDetails("Email"))
            .thenReturn(java.util.Arrays.asList(config));

        // Act
        ResponseEntity<Map<String, Object>> response = controller.getMojoAuthConfiguration();

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        verify(credentialsRepository).findByGatewayName("MojoAuth");
    }
    
    @Test
    @DisplayName("Test updateMojoAuthCredentials - Success")
    void updateMojoAuthCredentials_Success() {
        // Arrange
        when(credentialsRepository.findByGatewayName("MojoAuth")).thenReturn(Optional.of(credentials));
        when(credentialsRepository.save(any(EmailGatewayCredentials.class))).thenReturn(credentials);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.updateMojoAuthCredentials(mojoAuthDto);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get("success"));
        verify(credentialsRepository).findByGatewayName("MojoAuth");
        verify(credentialsRepository).save(any(EmailGatewayCredentials.class));
    }
    
    @Test
    @DisplayName("Test updateMojoAuthCredentials - Not Found")
    void updateMojoAuthCredentials_NotFound() {
        // Arrange
        when(credentialsRepository.findByGatewayName("MojoAuth")).thenReturn(Optional.empty());

        // Act
        ResponseEntity<Map<String, Object>> response = controller.updateMojoAuthCredentials(mojoAuthDto);

        // Assert
        assertEquals(HttpStatus.NOT_FOUND, response.getStatusCode());
        verify(credentialsRepository).findByGatewayName("MojoAuth");
        verify(credentialsRepository, never()).save(any());
    }
    
    @Test
    @DisplayName("Test updateMailersendCredentials - Success")
    void updateMailersendCredentials_Success() {
        // Arrange
        EmailGatewayCredentials mailersendCredentials = new EmailGatewayCredentials();
        mailersendCredentials.setId(2L);
        mailersendCredentials.setGatewayName("Mailersend");
        when(credentialsRepository.findByGatewayName("Mailersend"))
            .thenReturn(Optional.of(mailersendCredentials));
        when(credentialsRepository.save(any(EmailGatewayCredentials.class)))
            .thenReturn(mailersendCredentials);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.updateMailersendCredentials(mailersendDto);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get("success"));
        verify(credentialsRepository).findByGatewayName("Mailersend");
        verify(credentialsRepository).save(any(EmailGatewayCredentials.class));
    }
    
    @Test
    @DisplayName("Test updateMailersendCredentials - Not Found")
    void updateMailersendCredentials_NotFound() {
        // Arrange
        when(credentialsRepository.findByGatewayName("Mailersend")).thenReturn(Optional.empty());

        // Act
        ResponseEntity<Map<String, Object>> response = controller.updateMailersendCredentials(mailersendDto);

        // Assert
        assertEquals(HttpStatus.NOT_FOUND, response.getStatusCode());
        verify(credentialsRepository).findByGatewayName("Mailersend");
        verify(credentialsRepository, never()).save(any());
    }
    
    @Test
    @DisplayName("Test updateMailersendCredentials - Null From Email Uses Default")
    void updateMailersendCredentials_NullFromEmailUsesDefault() {
        // Arrange
        mailersendDto.setFromEmail(null);
        EmailGatewayCredentials mailersendCredentials = new EmailGatewayCredentials();
        mailersendCredentials.setId(2L);
        mailersendCredentials.setGatewayName("Mailersend");
        when(credentialsRepository.findByGatewayName("Mailersend"))
            .thenReturn(Optional.of(mailersendCredentials));
        when(credentialsRepository.save(any(EmailGatewayCredentials.class)))
            .thenReturn(mailersendCredentials);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.updateMailersendCredentials(mailersendDto);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get("success"));
        verify(credentialsRepository).save(any(EmailGatewayCredentials.class));
    }
    
    @Test
    @DisplayName("Test updateMailersendCredentials - Empty From Email Uses Default")
    void updateMailersendCredentials_EmptyFromEmailUsesDefault() {
        // Arrange
        mailersendDto.setFromEmail("   ");
        EmailGatewayCredentials mailersendCredentials = new EmailGatewayCredentials();
        mailersendCredentials.setId(2L);
        mailersendCredentials.setGatewayName("Mailersend");
        when(credentialsRepository.findByGatewayName("Mailersend"))
            .thenReturn(Optional.of(mailersendCredentials));
        when(credentialsRepository.save(any(EmailGatewayCredentials.class)))
            .thenReturn(mailersendCredentials);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.updateMailersendCredentials(mailersendDto);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get("success"));
        verify(credentialsRepository).save(any(EmailGatewayCredentials.class));
    }
    
    @Test
    @DisplayName("Test deleteMojoAuthCredentials - Success")
    void deleteMojoAuthCredentials_Success() {
        // Arrange
        when(credentialsRepository.findByGatewayName("MojoAuth")).thenReturn(Optional.of(credentials));
        doNothing().when(credentialsRepository).delete(any(EmailGatewayCredentials.class));

        // Act
        ResponseEntity<Map<String, Object>> response = controller.deleteMojoAuthCredentials();

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get("success"));
        verify(credentialsRepository).findByGatewayName("MojoAuth");
        verify(credentialsRepository).delete(credentials);
    }
    
    @Test
    @DisplayName("Test deleteMojoAuthCredentials - Not Found")
    void deleteMojoAuthCredentials_NotFound() {
        // Arrange
        when(credentialsRepository.findByGatewayName("MojoAuth")).thenReturn(Optional.empty());

        // Act
        ResponseEntity<Map<String, Object>> response = controller.deleteMojoAuthCredentials();

        // Assert
        assertEquals(HttpStatus.NOT_FOUND, response.getStatusCode());
        verify(credentialsRepository).findByGatewayName("MojoAuth");
        verify(credentialsRepository, never()).delete(any());
    }
    
    @Test
    @DisplayName("Test deleteMailersendCredentials - Success")
    void deleteMailersendCredentials_Success() {
        // Arrange
        EmailGatewayCredentials mailersendCredentials = new EmailGatewayCredentials();
        mailersendCredentials.setId(2L);
        mailersendCredentials.setGatewayName("Mailersend");
        when(credentialsRepository.findByGatewayName("Mailersend"))
            .thenReturn(Optional.of(mailersendCredentials));
        doNothing().when(credentialsRepository).delete(any(EmailGatewayCredentials.class));

        // Act
        ResponseEntity<Map<String, Object>> response = controller.deleteMailersendCredentials();

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get("success"));
        verify(credentialsRepository).findByGatewayName("Mailersend");
        verify(credentialsRepository).delete(mailersendCredentials);
    }
    
    @Test
    @DisplayName("Test deleteMailersendCredentials - Not Found")
    void deleteMailersendCredentials_NotFound() {
        // Arrange
        when(credentialsRepository.findByGatewayName("Mailersend")).thenReturn(Optional.empty());

        // Act
        ResponseEntity<Map<String, Object>> response = controller.deleteMailersendCredentials();

        // Assert
        assertEquals(HttpStatus.NOT_FOUND, response.getStatusCode());
        verify(credentialsRepository).findByGatewayName("Mailersend");
        verify(credentialsRepository, never()).delete(any());
    }
    
    @Test
    @DisplayName("Test validateMailersendCredentials - Invalid From Email Format")
    void validateMailersendCredentials_InvalidFromEmailFormat() {
        // Arrange
        mailersendDto.setFromEmail("invalid-email-format");

        // Act
        ResponseEntity<Map<String, Object>> response = controller.validateMailersendCredentials(mailersendDto);

        // Assert
        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        assertNotNull(response.getBody());
        verify(mailersendEmailService, never()).validateCredentials(anyString(), anyString(), anyString());
    }
    
    @Test
    @DisplayName("Test validateMailersendCredentials - From Email with Multiple @")
    void validateMailersendCredentials_FromEmailMultipleAt() {
        // Arrange
        mailersendDto.setFromEmail("test@@example.com");

        // Act
        ResponseEntity<Map<String, Object>> response = controller.validateMailersendCredentials(mailersendDto);

        // Assert
        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        verify(mailersendEmailService, never()).validateCredentials(anyString(), anyString(), anyString());
    }
    
    @Test
    @DisplayName("Test validateMailersendCredentials - Null API Token")
    void validateMailersendCredentials_NullApiToken() {
        // Arrange
        mailersendDto.setApiToken(null);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.validateMailersendCredentials(mailersendDto);

        // Assert
        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        verify(mailersendEmailService, never()).validateCredentials(anyString(), anyString(), anyString());
    }
    
    @Test
    @DisplayName("Test validateMailersendCredentials - Empty API Token")
    void validateMailersendCredentials_EmptyApiToken() {
        // Arrange
        mailersendDto.setApiToken("   ");

        // Act
        ResponseEntity<Map<String, Object>> response = controller.validateMailersendCredentials(mailersendDto);

        // Assert
        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        verify(mailersendEmailService, never()).validateCredentials(anyString(), anyString(), anyString());
    }
    
    @Test
    @DisplayName("Test validateMailersendCredentials - API Token Without mlsn. Prefix")
    void validateMailersendCredentials_ApiTokenWithoutPrefix() {
        // Arrange
        mailersendDto.setApiToken("invalid-token-format");

        // Act
        ResponseEntity<Map<String, Object>> response = controller.validateMailersendCredentials(mailersendDto);

        // Assert
        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        verify(mailersendEmailService, never()).validateCredentials(anyString(), anyString(), anyString());
    }
    
    @Test
    @DisplayName("Test validateMailersendCredentials - API Token Too Short")
    void validateMailersendCredentials_ApiTokenTooShort() {
        // Arrange
        mailersendDto.setApiToken("mlsn.short");

        // Act
        ResponseEntity<Map<String, Object>> response = controller.validateMailersendCredentials(mailersendDto);

        // Assert
        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        verify(mailersendEmailService, never()).validateCredentials(anyString(), anyString(), anyString());
    }
    
    @Test
    @DisplayName("Test validateMailersendCredentials - API Token Exactly 64 Characters")
    void validateMailersendCredentials_ApiTokenExactly64Characters() {
        // Arrange
        mailersendDto.setApiToken("mlsn." + "a".repeat(59)); // Total: 64 characters
        lenient().when(mailersendEmailService.validateCredentials(
            anyString(), anyString(), nullable(String.class))).thenReturn(true);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.validateMailersendCredentials(mailersendDto);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        verify(mailersendEmailService).validateCredentials(anyString(), anyString(), nullable(String.class));
    }
    
    @Test
    @DisplayName("Test validateMailersendCredentials - With Test Email")
    void validateMailersendCredentials_WithTestEmail() {
        // Arrange
        mailersendDto.setTestEmail("test@example.com");
        lenient().when(mailersendEmailService.validateCredentials(
            anyString(), anyString(), eq("test@example.com"))).thenReturn(true);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.validateMailersendCredentials(mailersendDto);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        verify(mailersendEmailService).validateCredentials(
            anyString(), anyString(), eq("test@example.com"));
    }
    
    @Test
    @DisplayName("Test validateMailersendCredentials - With Detailed Error Message")
    void validateMailersendCredentials_WithDetailedErrorMessage() {
        // Arrange
        lenient().when(mailersendEmailService.validateCredentials(
            anyString(), anyString(), nullable(String.class))).thenReturn(false);
        lenient().when(mailersendEmailService.getLastValidationError())
            .thenReturn("Invalid API token format");

        // Act
        ResponseEntity<Map<String, Object>> response = controller.validateMailersendCredentials(mailersendDto);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get("success"));
        assertTrue(response.getBody().get("message").toString().contains("Invalid API token format"));
    }
    
    @Test
    @DisplayName("Test validateMailersendCredentials - With Empty Error Message")
    void validateMailersendCredentials_WithEmptyErrorMessage() {
        // Arrange
        lenient().when(mailersendEmailService.validateCredentials(
            anyString(), anyString(), nullable(String.class))).thenReturn(false);
        lenient().when(mailersendEmailService.getLastValidationError()).thenReturn("");

        // Act
        ResponseEntity<Map<String, Object>> response = controller.validateMailersendCredentials(mailersendDto);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get("success"));
    }
    
    @Test
    @DisplayName("Test validateMailersendCredentials - With Null Error Message")
    void validateMailersendCredentials_WithNullErrorMessage() {
        // Arrange
        lenient().when(mailersendEmailService.validateCredentials(
            anyString(), anyString(), nullable(String.class))).thenReturn(false);
        lenient().when(mailersendEmailService.getLastValidationError()).thenReturn(null);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.validateMailersendCredentials(mailersendDto);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get("success"));
    }
    
    @Test
    @DisplayName("Test saveMailersendCredentials - Empty From Email Uses Default")
    void saveMailersendCredentials_EmptyFromEmailUsesDefault() {
        // Arrange
        mailersendDto.setFromEmail("   ");
        when(credentialsRepository.findByGatewayName("Mailersend")).thenReturn(Optional.empty());
        when(credentialsRepository.save(any(EmailGatewayCredentials.class))).thenReturn(credentials);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.saveMailersendCredentials(mailersendDto);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get("success"));
        verify(credentialsRepository).save(any(EmailGatewayCredentials.class));
    }
    
    @Test
    @DisplayName("Test saveMojoAuthCredentials - Empty Client ID")
    void saveMojoAuthCredentials_EmptyClientId() {
        // Arrange
        mojoAuthDto.setClientId("   ");
        when(credentialsRepository.findByGatewayName("MojoAuth")).thenReturn(Optional.empty());
        when(credentialsRepository.save(any(EmailGatewayCredentials.class))).thenReturn(credentials);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.saveMojoAuthCredentials(mojoAuthDto);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get("success"));
        verify(credentialsRepository).save(any(EmailGatewayCredentials.class));
    }
    
    @Test
    @DisplayName("Test saveMojoAuthCredentials - Empty IdP URL")
    void saveMojoAuthCredentials_EmptyIdpUrl() {
        // Arrange
        mojoAuthDto.setIdpUrl("   ");
        when(credentialsRepository.findByGatewayName("MojoAuth")).thenReturn(Optional.empty());
        when(credentialsRepository.save(any(EmailGatewayCredentials.class))).thenReturn(credentials);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.saveMojoAuthCredentials(mojoAuthDto);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get("success"));
        verify(credentialsRepository).save(any(EmailGatewayCredentials.class));
    }
    
    @Test
    @DisplayName("Test saveMailersendCredentials - Empty API Token")
    void saveMailersendCredentials_EmptyApiToken() {
        // Arrange
        mailersendDto.setApiToken("   ");
        when(credentialsRepository.findByGatewayName("Mailersend")).thenReturn(Optional.empty());
        when(credentialsRepository.save(any(EmailGatewayCredentials.class))).thenReturn(credentials);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.saveMailersendCredentials(mailersendDto);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get("success"));
        verify(credentialsRepository).save(any(EmailGatewayCredentials.class));
    }
    
    @Test
    @DisplayName("Test getMojoAuthConfiguration - Config List is Null")
    void getMojoAuthConfiguration_ConfigListIsNull() {
        // Arrange
        when(credentialsRepository.findByGatewayName("MojoAuth")).thenReturn(Optional.of(credentials));
        when(twoFactorAuthConfigRepository.findByAuthenticationMethodWithEmailDetails("Email"))
            .thenReturn(null);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.getMojoAuthConfiguration();

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        verify(credentialsRepository).findByGatewayName("MojoAuth");
    }
}

