package com.iqg.enplan.settings.configuration.controller;

import com.iqg.enplan.settings.configuration.dto.SmtpConfigDto;
import com.iqg.enplan.settings.configuration.model.SmtpConfig;
import com.iqg.enplan.settings.configuration.repository.SmtpConfigRepository;
import com.iqg.enplan.settings.configuration.service.SmtpEmailService;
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
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import org.mockito.ArgumentCaptor;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;
import com.iqg.enplan.settings.configuration.controller.ControllerConstants;
import java.lang.reflect.Constructor;
import java.lang.reflect.Field;
import java.lang.reflect.Method;

@ExtendWith(MockitoExtension.class)
class SmtpControllerTest {

    @Mock
    private SmtpConfigRepository smtpConfigRepository;

    @Mock
    private SmtpEmailService smtpEmailService;

    @Mock
    private com.iqg.enplan.settings.configuration.service.EmailOtpService emailOtpService;

    @InjectMocks
    private SmtpController controller;

    private SmtpConfigDto sampleDto;
    private SmtpConfig sampleConfig;

    @BeforeEach
    void setUp() {
        sampleDto = new SmtpConfigDto();
        sampleDto.setProvider("Gmail");
        sampleDto.setSmtpServer("smtp.gmail.com");
        sampleDto.setPort(587);
        sampleDto.setEncryption("TLS");
        sampleDto.setUsername("test@gmail.com");
        sampleDto.setPassword("password123");
        sampleDto.setFromEmail("test@gmail.com");

        sampleConfig = new SmtpConfig();
        sampleConfig.setId(1L);
        sampleConfig.setProvider("Gmail");
        sampleConfig.setSmtpServer("smtp.gmail.com");
        sampleConfig.setPort(587);
        sampleConfig.setEncryption("TLS");
        sampleConfig.setUsername("test@gmail.com");
        sampleConfig.setPassword("password123");
        sampleConfig.setFromEmail("test@gmail.com");
    }

    @Test
    @DisplayName("Test saveSmtpConfig - Create New")
    void saveSmtpConfig_CreateNew() {
        // Arrange
        when(smtpConfigRepository.findByProvider("Gmail")).thenReturn(Optional.empty());
        when(smtpConfigRepository.save(any(SmtpConfig.class))).thenReturn(sampleConfig);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.saveSmtpConfig(sampleDto);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertTrue((Boolean) response.getBody().get(ControllerConstants.KEY_SUCCESS));
        verify(smtpConfigRepository).findByProvider("Gmail");
        verify(smtpConfigRepository).save(any(SmtpConfig.class));
    }

    @Test
    @DisplayName("Test saveSmtpConfig - Update Existing")
    void saveSmtpConfig_UpdateExisting() {
        // Arrange
        when(smtpConfigRepository.findByProvider("Gmail")).thenReturn(Optional.of(sampleConfig));
        when(smtpConfigRepository.save(any(SmtpConfig.class))).thenReturn(sampleConfig);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.saveSmtpConfig(sampleDto);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertTrue((Boolean) response.getBody().get(ControllerConstants.KEY_SUCCESS));
        verify(smtpConfigRepository).findByProvider("Gmail");
        verify(smtpConfigRepository).save(any(SmtpConfig.class));
    }

    @Test
    @DisplayName("Test getAllSmtpConfigs - Success")
    void getAllSmtpConfigs_Success() {
        // Arrange
        List<SmtpConfig> configs = Arrays.asList(sampleConfig);
        when(smtpConfigRepository.findAll()).thenReturn(configs);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.getAllSmtpConfigs();

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertTrue((Boolean) response.getBody().get(ControllerConstants.KEY_SUCCESS));
        verify(smtpConfigRepository).findAll();
    }

    @Test
    @DisplayName("Test getSmtpConfigByProvider - Success")
    void getSmtpConfigByProvider_Success() {
        // Arrange
        when(smtpConfigRepository.findByProvider("Gmail")).thenReturn(Optional.of(sampleConfig));

        // Act
        ResponseEntity<Map<String, Object>> response = controller.getSmtpConfigByProvider("Gmail");

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertTrue((Boolean) response.getBody().get(ControllerConstants.KEY_SUCCESS));
        verify(smtpConfigRepository).findByProvider("Gmail");
    }

    @Test
    @DisplayName("Test getSmtpConfigByProvider - Not Found")
    void getSmtpConfigByProvider_NotFound() {
        // Arrange
        when(smtpConfigRepository.findByProvider("Outlook")).thenReturn(Optional.empty());

        // Act
        ResponseEntity<Map<String, Object>> response = controller.getSmtpConfigByProvider("Outlook");

        // Assert
        assertEquals(HttpStatus.NOT_FOUND, response.getStatusCode());
        assertNotNull(response.getBody());
        assertFalse((Boolean) response.getBody().get(ControllerConstants.KEY_SUCCESS));
        verify(smtpConfigRepository).findByProvider("Outlook");
    }

    @Test
    @DisplayName("Test updateSmtpConfig - Success")
    void updateSmtpConfig_Success() {
        // Arrange
        when(smtpConfigRepository.findById(1L)).thenReturn(Optional.of(sampleConfig));
        when(smtpConfigRepository.save(any(SmtpConfig.class))).thenReturn(sampleConfig);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.updateSmtpConfig(1L, sampleDto);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get(ControllerConstants.KEY_SUCCESS));
        verify(smtpConfigRepository).findById(1L);
        verify(smtpConfigRepository).save(any(SmtpConfig.class));
    }

    @Test
    @DisplayName("Test validateSmtpConfig - Success")
    void validateSmtpConfig_Success() {
        // Arrange
        when(smtpEmailService.validateSmtpConfig(any(SmtpConfig.class))).thenReturn(true);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.validateSmtpConfig(sampleDto);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get(ControllerConstants.KEY_SUCCESS));
        verify(smtpEmailService).validateSmtpConfig(any(SmtpConfig.class));
    }

    @Test
    @DisplayName("Test deleteSmtpConfig - Success")
    void deleteSmtpConfig_Success() {
        // Arrange
        when(smtpConfigRepository.findById(1L)).thenReturn(Optional.of(sampleConfig));
        doNothing().when(smtpConfigRepository).delete(any(SmtpConfig.class));

        // Act
        ResponseEntity<Map<String, Object>> response = controller.deleteSmtpConfig(1L);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertTrue((Boolean) response.getBody().get(ControllerConstants.KEY_SUCCESS));
        verify(smtpConfigRepository).findById(1L);
        verify(smtpConfigRepository).delete(any(SmtpConfig.class));
    }

    @Test
    @DisplayName("Test deleteSmtpConfig - Not Found")
    void deleteSmtpConfig_NotFound() {
        // Arrange
        when(smtpConfigRepository.findById(999L)).thenReturn(Optional.empty());

        // Act
        ResponseEntity<Map<String, Object>> response = controller.deleteSmtpConfig(999L);

        // Assert
        assertEquals(HttpStatus.NOT_FOUND, response.getStatusCode());
        verify(smtpConfigRepository).findById(999L);
        verify(smtpConfigRepository, never()).deleteById(anyLong());
    }

    @Test
    @DisplayName("Test saveSmtpConfig - Exception")
    void saveSmtpConfig_Exception() {
        // Arrange
        when(smtpConfigRepository.findByProvider("Gmail")).thenThrow(new RuntimeException("Database error"));

        // Act
        ResponseEntity<Map<String, Object>> response = controller.saveSmtpConfig(sampleDto);

        // Assert
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get(ControllerConstants.KEY_SUCCESS));
        verify(smtpConfigRepository).findByProvider("Gmail");
    }

    @Test
    @DisplayName("Test getAllSmtpConfigs - Exception")
    void getAllSmtpConfigs_Exception() {
        // Arrange
        when(smtpConfigRepository.findAll()).thenThrow(new RuntimeException("Database error"));

        // Act
        ResponseEntity<Map<String, Object>> response = controller.getAllSmtpConfigs();

        // Assert
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get(ControllerConstants.KEY_SUCCESS));
    }

    @Test
    @DisplayName("Test getSmtpConfigByProvider - Exception")
    void getSmtpConfigByProvider_Exception() {
        // Arrange
        when(smtpConfigRepository.findByProvider("Gmail")).thenThrow(new RuntimeException("Database error"));

        // Act
        ResponseEntity<Map<String, Object>> response = controller.getSmtpConfigByProvider("Gmail");

        // Assert
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get(ControllerConstants.KEY_SUCCESS));
    }

    @Test
    @DisplayName("Test updateSmtpConfig - Not Found")
    void updateSmtpConfig_NotFound() {
        // Arrange
        when(smtpConfigRepository.findById(999L)).thenReturn(Optional.empty());

        // Act
        ResponseEntity<Map<String, Object>> response = controller.updateSmtpConfig(999L, sampleDto);

        // Assert
        assertEquals(HttpStatus.NOT_FOUND, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get(ControllerConstants.KEY_SUCCESS));
        verify(smtpConfigRepository).findById(999L);
        verify(smtpConfigRepository, never()).save(any());
    }

    @Test
    @DisplayName("Test updateSmtpConfig - Exception")
    void updateSmtpConfig_Exception() {
        // Arrange
        when(smtpConfigRepository.findById(1L)).thenReturn(Optional.of(sampleConfig));
        when(smtpConfigRepository.save(any(SmtpConfig.class))).thenThrow(new RuntimeException("Database error"));

        // Act
        ResponseEntity<Map<String, Object>> response = controller.updateSmtpConfig(1L, sampleDto);

        // Assert
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get(ControllerConstants.KEY_SUCCESS));
    }

    @Test
    @DisplayName("Test validateSmtpConfig - Invalid")
    void validateSmtpConfig_Invalid() {
        // Arrange
        when(smtpEmailService.validateSmtpConfig(any(SmtpConfig.class))).thenReturn(false);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.validateSmtpConfig(sampleDto);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get(ControllerConstants.KEY_SUCCESS));
        assertTrue(response.getBody().get(ControllerConstants.KEY_MESSAGE).toString().contains("validation failed"));
        verify(smtpEmailService).validateSmtpConfig(any(SmtpConfig.class));
    }

    @Test
    @DisplayName("Test validateSmtpConfig - RuntimeException")
    void validateSmtpConfig_RuntimeException() {
        // Arrange
        when(smtpEmailService.validateSmtpConfig(any(SmtpConfig.class)))
                .thenThrow(new RuntimeException("Connection failed"));

        // Act
        ResponseEntity<Map<String, Object>> response = controller.validateSmtpConfig(sampleDto);

        // Assert
        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get(ControllerConstants.KEY_SUCCESS));
        assertEquals("Connection failed", response.getBody().get(ControllerConstants.KEY_MESSAGE));
    }

    @Test
    @DisplayName("Test validateSmtpConfig - Unexpected Exception")
    void validateSmtpConfig_UnexpectedException() {
        // Arrange
        when(smtpEmailService.validateSmtpConfig(any(SmtpConfig.class)))
                .thenThrow(new IllegalStateException("Unexpected error"));

        // Act
        ResponseEntity<Map<String, Object>> response = controller.validateSmtpConfig(sampleDto);

        // Assert
        // IllegalStateException extends RuntimeException, so it's caught by RuntimeException handler which returns 400 BAD_REQUEST
        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get(ControllerConstants.KEY_SUCCESS));
        assertEquals("Unexpected error", response.getBody().get(ControllerConstants.KEY_MESSAGE));
    }

    @Test
    @DisplayName("Test sendTestEmail - Success")
    void sendTestEmail_Success() {
        // Arrange
        when(smtpEmailService.sendEmail(eq("test@example.com"), anyString(), anyString(), isNull(), isNull(), isNull()))
            .thenReturn(true);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.sendTestEmail(null, "test@example.com", null);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get(ControllerConstants.KEY_SUCCESS));
        assertTrue(response.getBody().get(ControllerConstants.KEY_MESSAGE).toString().contains("Test email sent successfully"));
        verify(smtpEmailService).sendEmail(eq("test@example.com"), anyString(), anyString(), isNull(), isNull(), isNull());
    }

    @Test
    @DisplayName("Test sendTestEmail - Failure")
    void sendTestEmail_Failure() {
        // Arrange
        when(smtpEmailService.sendEmail(eq("test@example.com"), anyString(), anyString(), isNull(), isNull(), isNull()))
            .thenReturn(false);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.sendTestEmail(null, "test@example.com", null);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get(ControllerConstants.KEY_SUCCESS));
        assertTrue(response.getBody().get(ControllerConstants.KEY_MESSAGE).toString().contains("Failed to send test email"));
        verify(smtpEmailService).sendEmail(eq("test@example.com"), anyString(), anyString(), isNull(), isNull(), isNull());
    }

    @Test
    @DisplayName("Test saveSmtpConfig - Create New with Null Fields")
    void saveSmtpConfig_CreateNewWithNullFields() {
        // Arrange
        SmtpConfigDto dto = new SmtpConfigDto();
        dto.setProvider("Gmail");
        dto.setSmtpServer("  smtp.gmail.com  ");
        dto.setUsername("  test@gmail.com  ");
        dto.setPassword("password");
        dto.setFromEmail("  test@gmail.com  ");
        dto.setPort(587);
        dto.setEncryption("TLS");
        
        when(smtpConfigRepository.findByProvider("Gmail")).thenReturn(Optional.empty());
        when(smtpConfigRepository.save(any(SmtpConfig.class))).thenAnswer(invocation -> {
            SmtpConfig config = invocation.getArgument(0);
            config.setId(1L);
            return config;
        });

        // Act
        ResponseEntity<Map<String, Object>> response = controller.saveSmtpConfig(dto);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get(ControllerConstants.KEY_SUCCESS));
        verify(smtpConfigRepository).save(any(SmtpConfig.class));
    }

    @Test
    @DisplayName("Test getAllSmtpConfigs - Empty List")
    void getAllSmtpConfigs_EmptyList() {
        // Arrange
        when(smtpConfigRepository.findAll()).thenReturn(Collections.emptyList());

        // Act
        ResponseEntity<Map<String, Object>> response = controller.getAllSmtpConfigs();

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get(ControllerConstants.KEY_SUCCESS));
        @SuppressWarnings("unchecked")
        List<Map<String, Object>> configList = (List<Map<String, Object>>) response.getBody().get(ControllerConstants.KEY_DATA);
        assertTrue(configList.isEmpty());
    }

    @Test
    @DisplayName("Test getAllSmtpConfigs - Multiple Configs")
    void getAllSmtpConfigs_MultipleConfigs() {
        // Arrange
        SmtpConfig config1 = new SmtpConfig();
        config1.setId(1L);
        config1.setProvider("Gmail");
        config1.setSmtpServer("smtp.gmail.com");
        config1.setPort(587);
        
        SmtpConfig config2 = new SmtpConfig();
        config2.setId(2L);
        config2.setProvider("Outlook");
        config2.setSmtpServer("smtp-mail.outlook.com");
        config2.setPort(587);
        
        when(smtpConfigRepository.findAll()).thenReturn(Arrays.asList(config1, config2));

        // Act
        ResponseEntity<Map<String, Object>> response = controller.getAllSmtpConfigs();

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        @SuppressWarnings("unchecked")
        List<Map<String, Object>> configList = (List<Map<String, Object>>) response.getBody().get(ControllerConstants.KEY_DATA);
        assertEquals(2, configList.size());
    }

    @Test
    @DisplayName("Test sendTestEmail - With Provider")
    void sendTestEmail_WithProvider() {
        // Arrange
        when(smtpEmailService.sendEmail(eq("test@example.com"), anyString(), anyString(), eq("Gmail"), isNull(), isNull()))
            .thenReturn(true);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.sendTestEmail("Gmail", "test@example.com", null);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get(ControllerConstants.KEY_SUCCESS));
        verify(smtpEmailService).sendEmail(eq("test@example.com"), anyString(), anyString(), eq("Gmail"), isNull(), isNull());
    }

    @Test
    @DisplayName("Test sendTestEmail - Failed")
    void sendTestEmail_Failed() {
        // Arrange
        when(smtpEmailService.sendEmail(eq("test@example.com"), anyString(), anyString(), isNull(), isNull(), isNull()))
            .thenReturn(false);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.sendTestEmail(null, "test@example.com", null);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get(ControllerConstants.KEY_SUCCESS));
        assertTrue(response.getBody().get(ControllerConstants.KEY_MESSAGE).toString().contains("Failed to send test email"));
    }

    @Test
    @DisplayName("Test sendTestEmail - Exception")
    void sendTestEmail_Exception() {
        // Arrange
        when(smtpEmailService.sendEmail(eq("test@example.com"), anyString(), anyString(), isNull(), isNull(), isNull()))
            .thenThrow(new RuntimeException("SMTP error"));

        // Act
        ResponseEntity<Map<String, Object>> response = controller.sendTestEmail(null, "test@example.com", null);

        // Assert
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get(ControllerConstants.KEY_SUCCESS));
        assertTrue(response.getBody().get(ControllerConstants.KEY_MESSAGE).toString().contains("Error sending test email"));
    }

    @Test
    @DisplayName("Test validateSmtpConfig - IllegalArgumentException (validation error)")
    void validateSmtpConfig_IllegalArgumentException() {
        // Arrange
        when(smtpEmailService.validateSmtpConfig(any(SmtpConfig.class)))
                .thenThrow(new IllegalArgumentException("Invalid config"));

        // Act
        ResponseEntity<Map<String, Object>> response = controller.validateSmtpConfig(sampleDto);

        // Assert
        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get(ControllerConstants.KEY_SUCCESS));
        assertEquals("Invalid config", response.getBody().get(ControllerConstants.KEY_MESSAGE));
    }

    @Test
    @DisplayName("Test sendTestEmail - OTP save throws but sending proceeds")
    void sendTestEmail_OtpSaveThrows() {
        // Arrange
        doThrow(new RuntimeException("save failed")).when(emailOtpService).saveOtp(anyString(), anyString(), anyInt());
        when(smtpEmailService.sendEmail(eq("test@example.com"), anyString(), anyString(), isNull(), isNull(), isNull()))
            .thenReturn(true);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.sendTestEmail(null, "test@example.com", null);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get(ControllerConstants.KEY_SUCCESS));
        verify(emailOtpService).saveOtp(eq("test@example.com"), anyString(), anyInt());
        verify(smtpEmailService).sendEmail(eq("test@example.com"), anyString(), anyString(), isNull(), isNull(), isNull());
    }

    @Test
    @DisplayName("Test sendInvitationEmail - sending=true uses /login and trims trailing slash")
    void sendInvitationEmail_SendingTrue_Success() throws Exception {
        // create controller with a frontendBaseUrl that ends with '/'
        SmtpController localController = new SmtpController(smtpConfigRepository, smtpEmailService, emailOtpService, "http://example.com/");


        when(smtpEmailService.sendEmail(eq("invite@example.com"), anyString(), anyString(), eq("Gmail"), isNull(), isNull(), (org.springframework.web.multipart.MultipartFile[]) any()))
            .thenReturn(true);

        // Act
        ResponseEntity<Map<String, Object>> response = localController.sendInvitationEmail("Gmail", "invite@example.com", true, null);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get(ControllerConstants.KEY_SUCCESS));
        ArgumentCaptor<String> bodyCaptor = ArgumentCaptor.forClass(String.class);
        verify(smtpEmailService).sendEmail(eq("invite@example.com"), anyString(), bodyCaptor.capture(), eq("Gmail"), isNull(), isNull(), (org.springframework.web.multipart.MultipartFile[]) any());
        String body = bodyCaptor.getValue();
        assertTrue(body.contains("/"));
    }

    @Test
    @DisplayName("Test sendInvitationEmail - sending=false includes encoded email")
    void sendInvitationEmail_SendingFalse_Encoded_Success() throws Exception {
        // create controller with a frontendBaseUrl without trailing slash
        SmtpController localController = new SmtpController(smtpConfigRepository, smtpEmailService, emailOtpService, "http://example.org");
        String rawEmail = "user+test@example.com";
        String encoded = URLEncoder.encode(rawEmail, StandardCharsets.UTF_8.name());


        when(smtpEmailService.sendEmail(eq(rawEmail), anyString(), anyString(), isNull(), isNull(), isNull(), (org.springframework.web.multipart.MultipartFile[]) any()))
            .thenReturn(true);

        // Act
        ResponseEntity<Map<String, Object>> response = localController.sendInvitationEmail(null, rawEmail, false, null);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get(ControllerConstants.KEY_SUCCESS));
        ArgumentCaptor<String> bodyCaptor = ArgumentCaptor.forClass(String.class);
        verify(smtpEmailService).sendEmail(eq(rawEmail), anyString(), bodyCaptor.capture(), isNull(), isNull(), isNull(), (org.springframework.web.multipart.MultipartFile[]) any());
        String body = bodyCaptor.getValue();
        assertTrue(body.contains("email=" + encoded));
    }

    @Test
    @DisplayName("Test sendInvitationEmail - Failure")
    void sendInvitationEmail_Failure() {
        // Arrange

        when(smtpEmailService.sendEmail(eq("invite@example.com"), anyString(), anyString(), isNull(), isNull(), isNull(), (org.springframework.web.multipart.MultipartFile[]) any()))
            .thenReturn(false);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.sendInvitationEmail(null, "invite@example.com", null, null);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get(ControllerConstants.KEY_SUCCESS));
        assertTrue(response.getBody().get(ControllerConstants.KEY_MESSAGE).toString().contains("Failed to send invitation email"));
    }

    @Test
    @DisplayName("Test validateOtp - Valid and Invalid")
    void validateOtp_ValidAndInvalid() {
        // valid
        when(emailOtpService.validateOtp("a@b.com", "123456")).thenReturn(true);
        ResponseEntity<Map<String, Object>> okResp = controller.validateOtp("a@b.com", "123456");
        assertEquals(HttpStatus.OK, okResp.getStatusCode());
        assertTrue((Boolean) okResp.getBody().get(ControllerConstants.KEY_SUCCESS));

        // invalid
        when(emailOtpService.validateOtp("a@b.com", "000000")).thenReturn(false);
        ResponseEntity<Map<String, Object>> badResp = controller.validateOtp("a@b.com", "000000");
        assertEquals(HttpStatus.BAD_REQUEST, badResp.getStatusCode());
        assertFalse((Boolean) badResp.getBody().get(ControllerConstants.KEY_SUCCESS));
    }

    @Test
    @DisplayName("Test validateOtp - Exception")
    void validateOtp_Exception() {
        // Arrange
        when(emailOtpService.validateOtp("test@example.com", "123456"))
                .thenThrow(new RuntimeException("OTP service error"));

        // Act
        ResponseEntity<Map<String, Object>> response = controller.validateOtp("test@example.com", "123456");

        // Assert
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get(ControllerConstants.KEY_SUCCESS));
    }

    @Test
    @DisplayName("Test sendTestEmail - With SendEmailRequest body")
    void sendTestEmail_WithSendEmailRequest() {
        // Arrange
        com.iqg.enplan.settings.configuration.dto.SendEmailRequest sendReq = 
                new com.iqg.enplan.settings.configuration.dto.SendEmailRequest();
        sendReq.setFromEmail("sender@example.com");
        sendReq.setPassword("customPass");

        when(smtpEmailService.sendEmail(eq("recipient@example.com"), anyString(), anyString(), 
                eq("Gmail"), eq("sender@example.com"), eq("customPass")))
            .thenReturn(true);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.sendTestEmail("Gmail", "recipient@example.com", sendReq);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get(ControllerConstants.KEY_SUCCESS));
        verify(smtpEmailService).sendEmail(eq("recipient@example.com"), anyString(), anyString(), 
                eq("Gmail"), eq("sender@example.com"), eq("customPass"));
    }

    @Test
    @DisplayName("Test sendInvitationEmail - With multiple recipients in request body")
    void sendInvitationEmail_MultipleRecipients() {
        // Arrange
        com.iqg.enplan.settings.configuration.dto.SendEmailRequest sendReq = 
                new com.iqg.enplan.settings.configuration.dto.SendEmailRequest();
        sendReq.setToEmail(Arrays.asList("user1@example.com", "user2@example.com"));
        sendReq.setFromEmail("admin@example.com");
        sendReq.setPassword("pass123");

        when(smtpEmailService.sendEmail(anyString(), anyString(), anyString(), 
                isNull(), eq("admin@example.com"), eq("pass123"), (org.springframework.web.multipart.MultipartFile[]) any()))
            .thenReturn(true);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.sendInvitationEmail(null, false, sendReq, null, null);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get(ControllerConstants.KEY_SUCCESS));
        assertTrue(response.getBody().get(ControllerConstants.KEY_MESSAGE).toString().contains("user1@example.com"));
        assertTrue(response.getBody().get(ControllerConstants.KEY_MESSAGE).toString().contains("user2@example.com"));
        verify(smtpEmailService, times(2)).sendEmail(anyString(), anyString(), anyString(), 
            isNull(), eq("admin@example.com"), eq("pass123"), (org.springframework.web.multipart.MultipartFile[]) any());
    }

    @Test
    @DisplayName("Test sendInvitationEmail - Empty toEmail list throws validation error")
    void sendInvitationEmail_EmptyToEmailList() {
        // Arrange
        com.iqg.enplan.settings.configuration.dto.SendEmailRequest sendReq = 
                new com.iqg.enplan.settings.configuration.dto.SendEmailRequest();
        sendReq.setToEmail(Collections.emptyList());

        // Act
        ResponseEntity<Map<String, Object>> response = controller.sendInvitationEmail(null, false, sendReq, null, null);

        // Assert
        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get(ControllerConstants.KEY_SUCCESS));
        assertTrue(response.getBody().get(ControllerConstants.KEY_MESSAGE).toString().contains("toEmail is required"));
    }

    @Test
    @DisplayName("Test sendInvitationEmail - Null toEmail throws validation error")
    void sendInvitationEmail_NullToEmail() {
        // Arrange
        com.iqg.enplan.settings.configuration.dto.SendEmailRequest sendReq = 
                new com.iqg.enplan.settings.configuration.dto.SendEmailRequest();
        sendReq.setToEmail(null);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.sendInvitationEmail(null, false, sendReq, null, null);

        // Assert
        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get(ControllerConstants.KEY_SUCCESS));
    }

    @Test
    @DisplayName("Test sendInvitationEmail - Partial failure")
    void sendInvitationEmail_PartialFailure() {
        // Arrange
        com.iqg.enplan.settings.configuration.dto.SendEmailRequest sendReq = 
                new com.iqg.enplan.settings.configuration.dto.SendEmailRequest();
        sendReq.setToEmail(Arrays.asList("success@example.com", "fail@example.com"));

        when(smtpEmailService.sendEmail(eq("success@example.com"), anyString(), anyString(), 
            isNull(), isNull(), isNull(), (org.springframework.web.multipart.MultipartFile[]) any())).thenReturn(true);
        when(smtpEmailService.sendEmail(eq("fail@example.com"), anyString(), anyString(), 
            isNull(), isNull(), isNull(), (org.springframework.web.multipart.MultipartFile[]) any())).thenReturn(false);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.sendInvitationEmail(null, false, sendReq, null, null);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get(ControllerConstants.KEY_SUCCESS));
        assertTrue(response.getBody().get(ControllerConstants.KEY_MESSAGE).toString().contains("fail@example.com"));
    }

    @Test
    @DisplayName("Test sendInvitationEmail - With custom subject and body in invitation")
    void sendInvitationEmail_CustomSubjectAndBody() {
        // Arrange
        com.iqg.enplan.settings.configuration.dto.SendEmailRequest sendReq = 
                new com.iqg.enplan.settings.configuration.dto.SendEmailRequest();
        sendReq.setToEmail(Arrays.asList("user@example.com"));
        
        com.iqg.enplan.settings.configuration.dto.InvitationDto invitation = 
                new com.iqg.enplan.settings.configuration.dto.InvitationDto();
        invitation.setSubject("Custom Subject");
        invitation.setBody("Custom body with {{invitationUrl}}");
        sendReq.setBody(invitation);

        when(smtpEmailService.sendEmail(anyString(), eq("Custom Subject"), anyString(), 
                isNull(), isNull(), isNull(), (org.springframework.web.multipart.MultipartFile[]) any()))
            .thenReturn(true);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.sendInvitationEmail(null, false, sendReq, null, null);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get(ControllerConstants.KEY_SUCCESS));
        ArgumentCaptor<String> subjectCaptor = ArgumentCaptor.forClass(String.class);
        verify(smtpEmailService).sendEmail(anyString(), subjectCaptor.capture(), anyString(), 
            isNull(), isNull(), isNull(), (org.springframework.web.multipart.MultipartFile[]) any());
        assertEquals("Custom Subject", subjectCaptor.getValue());
    }

    @Test
    @DisplayName("Test sendInvitationEmail - Fallback to template from service")
    void sendInvitationEmail_FallbackToTemplate() {
        // Arrange
        com.iqg.enplan.settings.configuration.dto.SendEmailRequest sendReq = 
                new com.iqg.enplan.settings.configuration.dto.SendEmailRequest();
        sendReq.setToEmail(Arrays.asList("user@example.com"));

        SmtpEmailService.EmailTemplate template = new SmtpEmailService.EmailTemplate(
                "Template Subject", "Template body {{invitationUrl}}");

        when(smtpEmailService.getEmailTemplate(eq("Gmail"), eq(false))).thenReturn(template);
        when(smtpEmailService.sendEmail(anyString(), eq("Template Subject"), anyString(), 
                eq("Gmail"), isNull(), isNull(), (org.springframework.web.multipart.MultipartFile[]) any()))
            .thenReturn(true);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.sendInvitationEmail("Gmail", false, sendReq, null, null);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get(ControllerConstants.KEY_SUCCESS));
        verify(smtpEmailService).getEmailTemplate(eq("Gmail"), eq(false));
    }

    @Test
    @DisplayName("Test sendInvitationEmail - No template and no body defaults to fallback message")
    void sendInvitationEmail_NoTemplateNoBody() {
        // Arrange
        com.iqg.enplan.settings.configuration.dto.SendEmailRequest sendReq = 
                new com.iqg.enplan.settings.configuration.dto.SendEmailRequest();
        sendReq.setToEmail(Arrays.asList("user@example.com"));

        when(smtpEmailService.getEmailTemplate(isNull(), eq(false))).thenReturn(null);
        when(smtpEmailService.sendEmail(anyString(), anyString(), anyString(), 
                isNull(), isNull(), isNull(), (org.springframework.web.multipart.MultipartFile[]) any()))
            .thenReturn(true);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.sendInvitationEmail(null, false, sendReq, null, null);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        ArgumentCaptor<String> bodyCaptor = ArgumentCaptor.forClass(String.class);
        verify(smtpEmailService).sendEmail(anyString(), anyString(), bodyCaptor.capture(), 
            isNull(), isNull(), isNull(), (org.springframework.web.multipart.MultipartFile[]) any());
        assertTrue(bodyCaptor.getValue().contains("Body template not found"));
    }

    @Test
    @DisplayName("Test sendInvitationEmail - Blank subject/body in invitation uses template")
    void sendInvitationEmail_BlankSubjectBodyUsesTemplate() {
        // Arrange
        com.iqg.enplan.settings.configuration.dto.SendEmailRequest sendReq = 
                new com.iqg.enplan.settings.configuration.dto.SendEmailRequest();
        sendReq.setToEmail(Arrays.asList("user@example.com"));
        
        com.iqg.enplan.settings.configuration.dto.InvitationDto invitation = 
                new com.iqg.enplan.settings.configuration.dto.InvitationDto();
        invitation.setSubject("  ");  // blank
        invitation.setBody("  ");      // blank
        sendReq.setBody(invitation);

        SmtpEmailService.EmailTemplate template = new SmtpEmailService.EmailTemplate(
                "Template Subject", "Template body {{invitationUrl}}");

        when(smtpEmailService.getEmailTemplate(isNull(), eq(false))).thenReturn(template);
        when(smtpEmailService.sendEmail(anyString(), eq("Template Subject"), anyString(), 
                isNull(), isNull(), isNull(), (org.springframework.web.multipart.MultipartFile[]) any()))
            .thenReturn(true);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.sendInvitationEmail(null, false, sendReq, null, null);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        verify(smtpEmailService).getEmailTemplate(isNull(), eq(false));
    }

    @Test
    @DisplayName("Test sendInvitationEmail - Backwards compatible overload merges emails")
    void sendInvitationEmail_BackwardsCompatible() {
        // Arrange
        com.iqg.enplan.settings.configuration.dto.SendEmailRequest sendReq = 
                new com.iqg.enplan.settings.configuration.dto.SendEmailRequest();
        sendReq.setToEmail(Arrays.asList("existing@example.com"));

        when(smtpEmailService.sendEmail(anyString(), anyString(), anyString(), 
                eq("Gmail"), isNull(), isNull(), (org.springframework.web.multipart.MultipartFile[]) any()))
            .thenReturn(true);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.sendInvitationEmail(
                "Gmail", "new@example.com", false, sendReq);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get(ControllerConstants.KEY_SUCCESS));
        verify(smtpEmailService, times(2)).sendEmail(anyString(), anyString(), anyString(), 
            eq("Gmail"), isNull(), isNull(), (org.springframework.web.multipart.MultipartFile[]) any());
    }

    @Test
    @DisplayName("Test sendInvitationEmail - Backwards compatible with null request")
    void sendInvitationEmail_BackwardsCompatibleNullRequest() {
        // Arrange
        when(smtpEmailService.sendEmail(eq("single@example.com"), anyString(), anyString(), 
                isNull(), isNull(), isNull(), (org.springframework.web.multipart.MultipartFile[]) any()))
            .thenReturn(true);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.sendInvitationEmail(
                null, "single@example.com", false, null);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get(ControllerConstants.KEY_SUCCESS));
    }

    @Test
    @DisplayName("Test sendInvitationEmail - Null frontendBaseUrl defaults to localhost")
    void sendInvitationEmail_NullFrontendBaseUrl() {
        // Create controller with null frontendBaseUrl
        SmtpController localController = new SmtpController(
                smtpConfigRepository, smtpEmailService, emailOtpService, null);

        com.iqg.enplan.settings.configuration.dto.SendEmailRequest sendReq = 
                new com.iqg.enplan.settings.configuration.dto.SendEmailRequest();
        sendReq.setToEmail(Arrays.asList("user@example.com"));

        when(smtpEmailService.sendEmail(anyString(), anyString(), anyString(), 
                isNull(), isNull(), isNull(), (org.springframework.web.multipart.MultipartFile[]) any()))
            .thenReturn(true);

        // Act
        ResponseEntity<Map<String, Object>> response = localController.sendInvitationEmail(null, false, sendReq, null, null);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        ArgumentCaptor<String> bodyCaptor = ArgumentCaptor.forClass(String.class);
        verify(smtpEmailService).sendEmail(anyString(), anyString(), bodyCaptor.capture(), 
            isNull(), isNull(), isNull(), (org.springframework.web.multipart.MultipartFile[]) any());
        assertTrue(bodyCaptor.getValue().contains("localhost:3000"));
    }

    @Test
    @DisplayName("Test sendInvitationEmail - Exception during sending")
    void sendInvitationEmail_Exception() {
        // Arrange
        com.iqg.enplan.settings.configuration.dto.SendEmailRequest sendReq = 
                new com.iqg.enplan.settings.configuration.dto.SendEmailRequest();
        sendReq.setToEmail(Arrays.asList("user@example.com"));

        when(smtpEmailService.sendEmail(anyString(), anyString(), anyString(), 
                isNull(), isNull(), isNull(), (org.springframework.web.multipart.MultipartFile[]) any()))
            .thenThrow(new RuntimeException("SMTP error"));

        // Act
        ResponseEntity<Map<String, Object>> response = controller.sendInvitationEmail(null, false, sendReq, null, null);

        // Assert
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get(ControllerConstants.KEY_SUCCESS));
    }

    @Test
    @DisplayName("Test buildSmtpConfigMap - Verify all fields are included")
    void buildSmtpConfigMap_AllFields() {
        // This test indirectly tests the buildSmtpConfigMap method via getAllSmtpConfigs
        // Arrange
        sampleConfig.setIsActive(true);
        sampleConfig.setBody("Email body template");
        when(smtpConfigRepository.findAll()).thenReturn(Arrays.asList(sampleConfig));

        // Act
        ResponseEntity<Map<String, Object>> response = controller.getAllSmtpConfigs();

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        @SuppressWarnings("unchecked")
        List<Map<String, Object>> configList = (List<Map<String, Object>>) response.getBody().get(ControllerConstants.KEY_DATA);
        assertEquals(1, configList.size());
        
        Map<String, Object> config = configList.get(0);
        assertNotNull(config.get("id"));
        assertNotNull(config.get("provider"));
        assertNotNull(config.get("smtpServer"));
        assertNotNull(config.get("port"));
        assertNotNull(config.get("encryption"));
        assertNotNull(config.get("username"));
        assertNotNull(config.get("fromEmail"));
        assertNotNull(config.get("isActive"));
    }

    @Test
    @DisplayName("Test sendTestEmail - Verify OTP is 6 digits")
    void sendTestEmail_VerifyOtpFormat() {
        // Arrange
        ArgumentCaptor<String> otpCaptor = ArgumentCaptor.forClass(String.class);
        when(smtpEmailService.sendEmail(anyString(), anyString(), anyString(), 
                isNull(), isNull(), isNull()))
            .thenReturn(true);

        // Act
        controller.sendTestEmail(null, "test@example.com", null);

        // Assert
        verify(emailOtpService).saveOtp(eq("test@example.com"), otpCaptor.capture(), eq(300));
        String otp = otpCaptor.getValue();
        assertEquals(6, otp.length());
        assertTrue(otp.matches("\\d{6}"));
    }

    @Test
    @DisplayName("Test sendInvitationEmail - Template with null body uses fallback")
    void sendInvitationEmail_TemplateNullBody() {
        // Arrange
        com.iqg.enplan.settings.configuration.dto.SendEmailRequest sendReq = 
                new com.iqg.enplan.settings.configuration.dto.SendEmailRequest();
        sendReq.setToEmail(Arrays.asList("user@example.com"));

        SmtpEmailService.EmailTemplate template = new SmtpEmailService.EmailTemplate(
                "Template Subject", null);  // null body

        when(smtpEmailService.getEmailTemplate(isNull(), eq(false))).thenReturn(template);
        when(smtpEmailService.sendEmail(anyString(), anyString(), anyString(), 
                isNull(), isNull(), isNull(), (org.springframework.web.multipart.MultipartFile[]) any()))
            .thenReturn(true);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.sendInvitationEmail(null, false, sendReq, null, null);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        ArgumentCaptor<String> bodyCaptor = ArgumentCaptor.forClass(String.class);
        verify(smtpEmailService).sendEmail(anyString(), anyString(), bodyCaptor.capture(), 
            isNull(), isNull(), isNull(), (org.springframework.web.multipart.MultipartFile[]) any());
        assertTrue(bodyCaptor.getValue().contains("Body template not found"));
    }

    @Test
    @DisplayName("Test sendInvitationEmail - Template with blank body uses fallback")
    void sendInvitationEmail_TemplateBlankBody() {
        // Arrange
        com.iqg.enplan.settings.configuration.dto.SendEmailRequest sendReq = 
                new com.iqg.enplan.settings.configuration.dto.SendEmailRequest();
        sendReq.setToEmail(Arrays.asList("user@example.com"));

        SmtpEmailService.EmailTemplate template = new SmtpEmailService.EmailTemplate(
                "Template Subject", "   ");  // blank body

        when(smtpEmailService.getEmailTemplate(isNull(), eq(false))).thenReturn(template);
        when(smtpEmailService.sendEmail(anyString(), anyString(), anyString(), 
                isNull(), isNull(), isNull(), (org.springframework.web.multipart.MultipartFile[]) any()))
            .thenReturn(true);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.sendInvitationEmail(null, false, sendReq, null, null);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        ArgumentCaptor<String> bodyCaptor = ArgumentCaptor.forClass(String.class);
        verify(smtpEmailService).sendEmail(anyString(), anyString(), bodyCaptor.capture(), 
            isNull(), isNull(), isNull(), (org.springframework.web.multipart.MultipartFile[]) any());
        assertTrue(bodyCaptor.getValue().contains("Body template not found"));
    }

    @Test
    @DisplayName("Reflection: cover private helpers and branches")
    void reflection_coverPrivateHelpers() throws Exception {
        // Use a fresh controller with trailing slash base to test normalizeBaseUrl trimming
        SmtpController localController = new SmtpController(smtpConfigRepository, smtpEmailService, emailOtpService, "http://base.example/");

        Class<?> clazz = SmtpController.class;

        // normalizeBaseUrl()
        Method normalize = clazz.getDeclaredMethod("normalizeBaseUrl");
        normalize.setAccessible(true);
        String normalized = (String) normalize.invoke(localController);
        assertEquals("http://base.example", normalized);

        // buildInvitationUrl(base, sendFlag, encodedEmail)
        Method buildUrl = clazz.getDeclaredMethod("buildInvitationUrl", String.class, boolean.class, String.class);
        buildUrl.setAccessible(true);
        String url1 = (String) buildUrl.invoke(localController, "http://example.com", true, "e%40x.com");
        assertTrue(url1.endsWith("/"));
        String url2 = (String) buildUrl.invoke(localController, "http://example.com", false, "e%40x.com");
        assertTrue(url2.contains("email=e%40x.com"));

        // encodeEmailSafe(email)
        Method encode = clazz.getDeclaredMethod("encodeEmailSafe", String.class);
        encode.setAccessible(true);
        String enc = (String) encode.invoke(localController, "a+b@example.com");
        assertTrue(enc.contains("%"));

        // nonBlankOrNull
        Method nonBlank = clazz.getDeclaredMethod("nonBlankOrNull", String.class);
        nonBlank.setAccessible(true);
        assertNull(nonBlank.invoke(localController, (Object) null));
        assertNull(nonBlank.invoke(localController, "   "));
        assertEquals("x", nonBlank.invoke(localController, "x"));

        // buildInvitationResponse - success and failure
        Method buildResp = clazz.getDeclaredMethod("buildInvitationResponse", java.util.List.class, java.util.List.class);
        buildResp.setAccessible(true);
        @SuppressWarnings("unchecked")
        java.util.Map<String, Object> okResp = (java.util.Map<String, Object>) buildResp.invoke(localController, java.util.Arrays.asList("a@b.com"), java.util.Collections.emptyList());
        assertTrue((Boolean) okResp.get(ControllerConstants.KEY_SUCCESS));
        @SuppressWarnings("unchecked")
        java.util.Map<String, Object> failResp = (java.util.Map<String, Object>) buildResp.invoke(localController, java.util.Arrays.asList("a@b.com"), java.util.Arrays.asList("a@b.com"));
        assertFalse((Boolean) failResp.get(ControllerConstants.KEY_SUCCESS));

        // buildSmtpConfigMap and setSmtpConfigFields
        Method buildMap = clazz.getDeclaredMethod("buildSmtpConfigMap", Class.forName("com.iqg.enplan.settings.configuration.model.SmtpConfig"));
        buildMap.setAccessible(true);
        Method setFields = clazz.getDeclaredMethod("setSmtpConfigFields", Class.forName("com.iqg.enplan.settings.configuration.model.SmtpConfig"), Class.forName("com.iqg.enplan.settings.configuration.dto.SmtpConfigDto"));
        setFields.setAccessible(true);
        com.iqg.enplan.settings.configuration.model.SmtpConfig cfg = new com.iqg.enplan.settings.configuration.model.SmtpConfig();
        com.iqg.enplan.settings.configuration.dto.SmtpConfigDto dto = new com.iqg.enplan.settings.configuration.dto.SmtpConfigDto();
        dto.setSmtpServer("  server  ");
        dto.setUsername("  u ");
        dto.setPassword(" p ");
        dto.setFromEmail(" f@example.com ");
        dto.setPort(25);
        dto.setEncryption("TLS");
        setFields.invoke(localController, cfg, dto);
        @SuppressWarnings("unchecked")
        java.util.Map<String, Object> cfgMap = (java.util.Map<String, Object>) buildMap.invoke(localController, cfg);
        assertEquals(25, cfgMap.get("port"));

        // prepareEmailContent -> resolveSubjectAndBody -> template fallback branches
        // case: invitation null and no template -> default subject and fallback body
        when(smtpEmailService.getEmailTemplate(isNull(), eq(false))).thenReturn(null);
        Method prepare = clazz.getDeclaredMethod("prepareEmailContent", Class.forName("com.iqg.enplan.settings.configuration.dto.SendEmailRequest"), String.class, boolean.class);
        prepare.setAccessible(true);
        Object contentObj = prepare.invoke(localController, null, null, false);
        // EmailContent is private - access fields via reflection
        Class<?> emailContentClass = Class.forName("com.iqg.enplan.settings.configuration.controller.SmtpController$EmailContent");
        Field subj = emailContentClass.getDeclaredField("subject");
        subj.setAccessible(true);
        Field body = emailContentClass.getDeclaredField("body");
        body.setAccessible(true);
        assertEquals("Enplan Invitation", subj.get(contentObj));
        assertTrue(body.get(contentObj).toString().contains("Body template not found"));

        // sendInvitationToEmail: create EmailContent and InvitationContext via reflection
        Constructor<?> emailCtor = emailContentClass.getDeclaredConstructor(String.class, String.class);
        emailCtor.setAccessible(true);
        Object emailContent = emailCtor.newInstance("S", "body {{invitationUrl}}");

        Class<?> ctxClass = Class.forName("com.iqg.enplan.settings.configuration.controller.SmtpController$InvitationContext");
        Constructor<?> ctxCtor = ctxClass.getDeclaredConstructor(String.class, String.class, String.class, String.class, boolean.class, org.springframework.web.multipart.MultipartFile[].class);
        ctxCtor.setAccessible(true);
        Object ctx = ctxCtor.newInstance(null, null, null, "http://ex", false, (Object) null);

        Method sendSingle = java.util.Arrays.stream(clazz.getDeclaredMethods())
            .filter(m -> m.getName().equals("sendInvitationToEmail"))
            .findFirst()
            .orElseThrow(() -> new NoSuchMethodException("sendInvitationToEmail"));
        sendSingle.setAccessible(true);
        when(smtpEmailService.sendEmail(eq("t@e.com"), anyString(), anyString(), isNull(), isNull(), isNull(), (org.springframework.web.multipart.MultipartFile[]) any())).thenReturn(true);
        // invoke and expect true
        boolean sent = (Boolean) sendSingle.invoke(localController, "t@e.com", emailContent, ctx);
        assertTrue(sent);

        // sendEmailsToRecipients - one success, one fail
        Method sendMany = clazz.getDeclaredMethod("sendEmailsToRecipients", java.util.List.class, emailContentClass, String.class, Class.forName("com.iqg.enplan.settings.configuration.dto.SendEmailRequest"), boolean.class, org.springframework.web.multipart.MultipartFile[].class);
        sendMany.setAccessible(true);
        com.iqg.enplan.settings.configuration.dto.SendEmailRequest req = new com.iqg.enplan.settings.configuration.dto.SendEmailRequest();
        req.setFromEmail(null);
        when(smtpEmailService.sendEmail(eq("ok@example.com"), anyString(), anyString(), isNull(), isNull(), isNull(), (org.springframework.web.multipart.MultipartFile[]) any())).thenReturn(true);
        when(smtpEmailService.sendEmail(eq("fail@example.com"), anyString(), anyString(), isNull(), isNull(), isNull(), (org.springframework.web.multipart.MultipartFile[]) any())).thenReturn(false);
        @SuppressWarnings("unchecked")
        java.util.List<String> failed = (java.util.List<String>) sendMany.invoke(localController, java.util.Arrays.asList("ok@example.com", "fail@example.com"), emailContent, null, req, false, (Object) null);
        assertEquals(1, failed.size());
    }

    @Test
    @DisplayName("Reflection: resolveSubjectAndBody branch combinations")
    void reflection_resolveSubjectAndBody_combinations() throws Exception {
        SmtpController localController = new SmtpController(smtpConfigRepository, smtpEmailService, emailOtpService, "http://x");
        Class<?> clazz = SmtpController.class;
        Class<?> emailContentClass = Class.forName("com.iqg.enplan.settings.configuration.controller.SmtpController$EmailContent");
        Method resolve = clazz.getDeclaredMethod("resolveSubjectAndBody", Class.forName("com.iqg.enplan.settings.configuration.dto.InvitationDto"), String.class, boolean.class, String.class);
        resolve.setAccessible(true);

        // Case A: invitation has subject, null body; template provides body
        com.iqg.enplan.settings.configuration.dto.InvitationDto invA = new com.iqg.enplan.settings.configuration.dto.InvitationDto();
        invA.setSubject("InvSub");
        invA.setBody(null);
        SmtpEmailService.EmailTemplate tA = new SmtpEmailService.EmailTemplate("TplSub", "TplBody");
        when(smtpEmailService.getEmailTemplate(isNull(), eq(false))).thenReturn(tA);
        Object cA = resolve.invoke(localController, invA, null, false, "Default");
        Field subj = emailContentClass.getDeclaredField("subject"); subj.setAccessible(true);
        Field body = emailContentClass.getDeclaredField("body"); body.setAccessible(true);
        assertEquals("InvSub", subj.get(cA));
        assertEquals("TplBody", body.get(cA));

        // Case B: invitation has null subject, has body; template provides subject
        com.iqg.enplan.settings.configuration.dto.InvitationDto invB = new com.iqg.enplan.settings.configuration.dto.InvitationDto();
        invB.setSubject(null);
        invB.setBody("InvBody");
        SmtpEmailService.EmailTemplate tB = new SmtpEmailService.EmailTemplate("TplSub2", "TplBody2");
        when(smtpEmailService.getEmailTemplate(eq("Gmail"), eq(false))).thenReturn(tB);
        Object cB = resolve.invoke(localController, invB, "Gmail", false, "DefaultSub");
        assertEquals("TplSub2", subj.get(cB));
        assertEquals("InvBody", body.get(cB));
    }

    @Test
    @DisplayName("Reflection: additional send variants to cover branches")
    void reflection_additionalSendVariants() throws Exception {
        SmtpController localController = new SmtpController(smtpConfigRepository, smtpEmailService, emailOtpService, "http://ex/");
        Class<?> clazz = SmtpController.class;
        Class<?> emailContentClass = Class.forName("com.iqg.enplan.settings.configuration.controller.SmtpController$EmailContent");
        Constructor<?> emailCtor = emailContentClass.getDeclaredConstructor(String.class, String.class);
        emailCtor.setAccessible(true);
        Object emailContent = emailCtor.newInstance("S", "body {{invitationUrl}}");

        // sendInvitationToEmail with provider and sendFlag true (invitationUrl should be /login)
        Class<?> ctxClass = Class.forName("com.iqg.enplan.settings.configuration.controller.SmtpController$InvitationContext");
        Constructor<?> ctxCtor = ctxClass.getDeclaredConstructor(String.class, String.class, String.class, String.class, boolean.class, org.springframework.web.multipart.MultipartFile[].class);
        ctxCtor.setAccessible(true);
        Object ctxTrue = ctxCtor.newInstance("Gmail", "from@e.com", "pw", "http://ex", true, (Object) null);
        Method sendSingle = java.util.Arrays.stream(clazz.getDeclaredMethods())
            .filter(m -> m.getName().equals("sendInvitationToEmail"))
            .findFirst()
            .orElseThrow(() -> new NoSuchMethodException("sendInvitationToEmail"));
        sendSingle.setAccessible(true);
        when(smtpEmailService.sendEmail(eq("x@e.com"), anyString(), anyString(), eq("Gmail"), eq("from@e.com"), eq("pw"), (org.springframework.web.multipart.MultipartFile[]) any())).thenReturn(true);
        boolean sentTrue = (Boolean) sendSingle.invoke(localController, "x@e.com", emailContent, ctxTrue);
        assertTrue(sentTrue);

        // sendEmailsToRecipients with sendEmailRequest null (covers ternary branch where request is null)
        Method sendMany = java.util.Arrays.stream(clazz.getDeclaredMethods())
            .filter(m -> m.getName().equals("sendEmailsToRecipients"))
            .findFirst()
            .orElseThrow(() -> new NoSuchMethodException("sendEmailsToRecipients"));
        sendMany.setAccessible(true);
        when(smtpEmailService.sendEmail(eq("one@e.com"), anyString(), anyString(), isNull(), isNull(), isNull(), (org.springframework.web.multipart.MultipartFile[]) any())).thenReturn(false);
        @SuppressWarnings("unchecked")
        java.util.List<String> failed = (java.util.List<String>) sendMany.invoke(localController, java.util.Arrays.asList("one@e.com"), emailContent, null, null, false, (Object) null);
        assertEquals(1, failed.size());

        // public overload: ensure toEmail non-null branch in merging is covered
        ResponseEntity<Map<String,Object>> resp = localController.sendInvitationEmail("Gm", "solo@e.com", false, null);
        assertEquals(HttpStatus.OK, resp.getStatusCode());
    }

    @Test
    @DisplayName("Test determineBaseFromRequest - Origin header used")
    void determineBaseFromRequest_OriginHeader() {
        jakarta.servlet.http.HttpServletRequest req = mock(jakarta.servlet.http.HttpServletRequest.class);
        when(req.getHeader("Origin")).thenReturn("http://orig.example.com/");

        com.iqg.enplan.settings.configuration.dto.SendEmailRequest sendReq = new com.iqg.enplan.settings.configuration.dto.SendEmailRequest();
        sendReq.setToEmail(Arrays.asList("invite@orig.com"));

        when(smtpEmailService.sendEmail(anyString(), anyString(), anyString(), isNull(), isNull(), isNull(), (org.springframework.web.multipart.MultipartFile[]) any()))
            .thenReturn(true);

        ResponseEntity<Map<String, Object>> response = controller.sendInvitationEmail(null, true, sendReq, null, req);
        assertEquals(HttpStatus.OK, response.getStatusCode());

        ArgumentCaptor<String> bodyCaptor = ArgumentCaptor.forClass(String.class);
        verify(smtpEmailService).sendEmail(eq("invite@orig.com"), anyString(), bodyCaptor.capture(), isNull(), isNull(), isNull(), (org.springframework.web.multipart.MultipartFile[]) any());
        assertTrue(bodyCaptor.getValue().contains("http://orig.example.com/"));
    }

    @Test
    @DisplayName("Test determineBaseFromRequest - X-Forwarded headers used")
    void determineBaseFromRequest_XForwardedHeaders() {
        jakarta.servlet.http.HttpServletRequest req = mock(jakarta.servlet.http.HttpServletRequest.class);
        when(req.getHeader("Origin")).thenReturn(null);
        when(req.getHeader("X-Forwarded-Proto")).thenReturn("https");
        when(req.getHeader("X-Forwarded-Host")).thenReturn("cdn.example.com:8443");

        com.iqg.enplan.settings.configuration.dto.SendEmailRequest sendReq = new com.iqg.enplan.settings.configuration.dto.SendEmailRequest();
        sendReq.setToEmail(Arrays.asList("u@cdn.com"));

        when(smtpEmailService.sendEmail(anyString(), anyString(), anyString(), isNull(), isNull(), isNull(), (org.springframework.web.multipart.MultipartFile[]) any()))
            .thenReturn(true);

        ResponseEntity<Map<String, Object>> response = controller.sendInvitationEmail(null, false, sendReq, null, req);
        assertEquals(HttpStatus.OK, response.getStatusCode());

        ArgumentCaptor<String> bodyCaptor = ArgumentCaptor.forClass(String.class);
        verify(smtpEmailService).sendEmail(eq("u@cdn.com"), anyString(), bodyCaptor.capture(), isNull(), isNull(), isNull(), (org.springframework.web.multipart.MultipartFile[]) any());
        assertTrue(bodyCaptor.getValue().contains("https://cdn.example.com:8443/login/invitation?email="));
    }

    @Test
    @DisplayName("Test determineBaseFromRequest - fallback to serverName with port")
    void determineBaseFromRequest_ServerNameAndPort() {
        jakarta.servlet.http.HttpServletRequest req = mock(jakarta.servlet.http.HttpServletRequest.class);
        when(req.getHeader("Origin")).thenReturn(null);
        when(req.getHeader("X-Forwarded-Proto")).thenReturn(null);
        when(req.getHeader("X-Forwarded-Host")).thenReturn(null);
        when(req.getHeader("Host")).thenReturn(null);
        when(req.getServerName()).thenReturn("server.example.com");
        when(req.getServerPort()).thenReturn(8080);
        when(req.getScheme()).thenReturn("http");

        com.iqg.enplan.settings.configuration.dto.SendEmailRequest sendReq = new com.iqg.enplan.settings.configuration.dto.SendEmailRequest();
        sendReq.setToEmail(Arrays.asList("p@server.com"));

        when(smtpEmailService.sendEmail(anyString(), anyString(), anyString(), isNull(), isNull(), isNull(), (org.springframework.web.multipart.MultipartFile[]) any()))
            .thenReturn(true);

        ResponseEntity<Map<String, Object>> response = controller.sendInvitationEmail(null, true, sendReq, null, req);
        assertEquals(HttpStatus.OK, response.getStatusCode());

        ArgumentCaptor<String> bodyCaptor = ArgumentCaptor.forClass(String.class);
        verify(smtpEmailService).sendEmail(eq("p@server.com"), anyString(), bodyCaptor.capture(), isNull(), isNull(), isNull(), (org.springframework.web.multipart.MultipartFile[]) any());
        assertTrue(bodyCaptor.getValue().contains("server.example.com:8080/"));
    }

    @Test
    @DisplayName("Reflection: trimTrailingSlash handles null and trailing slash")
    void reflection_trimTrailingSlash_nullAndSlash() throws Exception {
        SmtpController localController = new SmtpController(smtpConfigRepository, smtpEmailService, emailOtpService, "http://x");
        Class<?> clazz = SmtpController.class;
        Method trim = clazz.getDeclaredMethod("trimTrailingSlash", String.class);
        trim.setAccessible(true);

        Object nullResult = trim.invoke(localController, (Object) null);
        assertNull(nullResult);

        Object trimmed = trim.invoke(localController, "http://a/b/");
        assertEquals("http://a/b", trimmed);
    }

    @Test
    @DisplayName("Test sendInvitationEmail - With files and provider (sendFlag true)")
    void sendInvitationEmail_WithFilesAndProvider_SendTrue() {
        org.springframework.web.multipart.MultipartFile file = mock(org.springframework.web.multipart.MultipartFile.class);
        org.springframework.web.multipart.MultipartFile[] files = new org.springframework.web.multipart.MultipartFile[]{file};

        com.iqg.enplan.settings.configuration.dto.SendEmailRequest sendReq = new com.iqg.enplan.settings.configuration.dto.SendEmailRequest();
        sendReq.setToEmail(Arrays.asList("fileuser@example.com"));
        sendReq.setFromEmail("admin@example.com");
        sendReq.setPassword("pw");

        when(smtpEmailService.sendEmail(eq("fileuser@example.com"), anyString(), anyString(), eq("Gmail"), eq("admin@example.com"), eq("pw"), (org.springframework.web.multipart.MultipartFile[]) any()))
                .thenReturn(true);

        ResponseEntity<Map<String, Object>> response = controller.sendInvitationEmail("Gmail", true, sendReq, files, null);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        verify(smtpEmailService).sendEmail(eq("fileuser@example.com"), anyString(), anyString(), eq("Gmail"), eq("admin@example.com"), eq("pw"), (org.springframework.web.multipart.MultipartFile[]) any());
    }

    @Test
    @DisplayName("Test sendInvitationEmail - With files and partial failure")
    void sendInvitationEmail_WithFiles_PartialFailure() {
        org.springframework.web.multipart.MultipartFile file = mock(org.springframework.web.multipart.MultipartFile.class);
        org.springframework.web.multipart.MultipartFile[] files = new org.springframework.web.multipart.MultipartFile[]{file};

        com.iqg.enplan.settings.configuration.dto.SendEmailRequest sendReq = new com.iqg.enplan.settings.configuration.dto.SendEmailRequest();
        sendReq.setToEmail(Arrays.asList("okfile@example.com", "failfile@example.com"));

        when(smtpEmailService.sendEmail(eq("okfile@example.com"), anyString(), anyString(), isNull(), isNull(), isNull(), (org.springframework.web.multipart.MultipartFile[]) any()))
                .thenReturn(true);
        when(smtpEmailService.sendEmail(eq("failfile@example.com"), anyString(), anyString(), isNull(), isNull(), isNull(), (org.springframework.web.multipart.MultipartFile[]) any()))
                .thenReturn(false);

        ResponseEntity<Map<String, Object>> response = controller.sendInvitationEmail(null, false, sendReq, files, null);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get(ControllerConstants.KEY_SUCCESS));
        assertTrue(response.getBody().get(ControllerConstants.KEY_MESSAGE).toString().contains("failfile@example.com"));
    }

    @Test
    @DisplayName("Test determineBaseFromRequest - Origin blank and scheme/host fallbacks (port 80 omitted)")
    void determineBaseFromRequest_OriginBlank_Port80() {
        jakarta.servlet.http.HttpServletRequest req = mock(jakarta.servlet.http.HttpServletRequest.class);
        when(req.getHeader("Origin")).thenReturn("   ");
        when(req.getHeader("X-Forwarded-Proto")).thenReturn("");
        when(req.getHeader("X-Forwarded-Host")).thenReturn("");
        when(req.getHeader("Host")).thenReturn(null);
        when(req.getServerName()).thenReturn("host");
        when(req.getServerPort()).thenReturn(80);
        when(req.getScheme()).thenReturn("http");

        com.iqg.enplan.settings.configuration.dto.SendEmailRequest sendReq = new com.iqg.enplan.settings.configuration.dto.SendEmailRequest();
        sendReq.setToEmail(Arrays.asList("h@host.com"));

        when(smtpEmailService.sendEmail(anyString(), anyString(), anyString(), isNull(), isNull(), isNull(), (org.springframework.web.multipart.MultipartFile[]) any()))
            .thenReturn(true);

        ResponseEntity<Map<String, Object>> response = controller.sendInvitationEmail(null, false, sendReq, null, req);
        assertEquals(HttpStatus.OK, response.getStatusCode());

        ArgumentCaptor<String> bodyCaptor = ArgumentCaptor.forClass(String.class);
        verify(smtpEmailService).sendEmail(eq("h@host.com"), anyString(), bodyCaptor.capture(), isNull(), isNull(), isNull(), (org.springframework.web.multipart.MultipartFile[]) any());
        assertTrue(bodyCaptor.getValue().contains("http://host/login/invitation?email="));
    }

    @Test
    @DisplayName("Test determineBaseFromRequest - serverPort non-standard appended")
    void determineBaseFromRequest_ServerPortAppended() {
        jakarta.servlet.http.HttpServletRequest req = mock(jakarta.servlet.http.HttpServletRequest.class);
        when(req.getHeader("Origin")).thenReturn(null);
        when(req.getHeader("X-Forwarded-Proto")).thenReturn(null);
        when(req.getHeader("X-Forwarded-Host")).thenReturn(null);
        when(req.getHeader("Host")).thenReturn(null);
        when(req.getServerName()).thenReturn("srv.example");
        when(req.getServerPort()).thenReturn(1234);
        when(req.getScheme()).thenReturn("https");

        com.iqg.enplan.settings.configuration.dto.SendEmailRequest sendReq = new com.iqg.enplan.settings.configuration.dto.SendEmailRequest();
        sendReq.setToEmail(Arrays.asList("p@srv.com"));

        when(smtpEmailService.sendEmail(anyString(), anyString(), anyString(), isNull(), isNull(), isNull(), (org.springframework.web.multipart.MultipartFile[]) any()))
            .thenReturn(true);

        ResponseEntity<Map<String, Object>> response = controller.sendInvitationEmail(null, true, sendReq, null, req);
        assertEquals(HttpStatus.OK, response.getStatusCode());

        ArgumentCaptor<String> bodyCaptor = ArgumentCaptor.forClass(String.class);
        verify(smtpEmailService).sendEmail(eq("p@srv.com"), anyString(), bodyCaptor.capture(), isNull(), isNull(), isNull(), (org.springframework.web.multipart.MultipartFile[]) any());
        assertTrue(bodyCaptor.getValue().contains("srv.example:1234/"));
    }
}

