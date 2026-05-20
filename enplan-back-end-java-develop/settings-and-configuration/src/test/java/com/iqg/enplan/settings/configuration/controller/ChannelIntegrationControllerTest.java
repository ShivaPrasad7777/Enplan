package com.iqg.enplan.settings.configuration.controller;

import com.iqg.enplan.settings.configuration.dto.ChannelIntegrationConfigDto;
import com.iqg.enplan.settings.configuration.exception.ChannelIntegrationException;
import com.iqg.enplan.settings.configuration.exception.CredentialValidationException;
import com.iqg.enplan.settings.configuration.model.ChannelIntegrationConfig;
import com.iqg.enplan.settings.configuration.repository.ChannelIntegrationConfigRepository;
import com.iqg.enplan.settings.configuration.service.ChannelIntegrationService;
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
import com.iqg.enplan.settings.configuration.controller.ControllerConstants;
import com.iqg.enplan.settings.configuration.dto.*;

@ExtendWith(MockitoExtension.class)
class ChannelIntegrationControllerTest {

    @Mock
    private ChannelIntegrationService channelIntegrationService;

    @InjectMocks
    private ChannelIntegrationController controller;

    private ChannelIntegrationConfigDto sampleDto;
    private ChannelIntegrationConfig sampleConfig;

    @BeforeEach
    void setUp() {
        sampleDto = new ChannelIntegrationConfigDto();
        sampleDto.setProvider("SLACK");
        sampleDto.setWebhookUrl("https://hooks.slack.com/services/test");

        sampleConfig = new ChannelIntegrationConfig();
        sampleConfig.setId(1L);
        sampleConfig.setProvider("SLACK");
        sampleConfig.setWebhookUrl("https://hooks.slack.com/services/test");
    }

    @Test
    @DisplayName("Test createConfig - Success")
    void createConfig_Success() {
        // Arrange
        when(channelIntegrationService.saveConfig(any(ChannelIntegrationConfigDto.class))).thenReturn(sampleConfig);

        // Act
        ResponseEntity<?> response = controller.saveConfig(sampleDto);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        verify(channelIntegrationService).saveConfig(any(ChannelIntegrationConfigDto.class));
    }

    @Test
    @DisplayName("Test getAllConfigs - Success")
    void getAllConfigs_Success() {
        // Arrange
        List<ChannelIntegrationConfig> configs = Arrays.asList(sampleConfig);
        when(channelIntegrationService.getAllActive()).thenReturn(configs);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.getAllConfigs();

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertTrue((Boolean) response.getBody().get(ControllerConstants.KEY_SUCCESS));
        verify(channelIntegrationService).getAllActive();
    }

    @Test
    @DisplayName("Test getConfigByProvider - Success")
    void getConfigByProvider_Success() {
        // Arrange
        when(channelIntegrationService.getByProvider("SLACK")).thenReturn(Optional.of(sampleConfig));

        // Act
        ResponseEntity<Map<String, Object>> response = controller.getConfigByProvider("SLACK");

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertTrue((Boolean) response.getBody().get(ControllerConstants.KEY_SUCCESS));
        verify(channelIntegrationService).getByProvider("SLACK");
    }

    @Test
    @DisplayName("Test getConfigByProvider - Not Found")
    void getConfigByProvider_NotFound() {
        // Arrange
        when(channelIntegrationService.getByProvider("TEAMS")).thenReturn(Optional.empty());

        // Act
        ResponseEntity<Map<String, Object>> response = controller.getConfigByProvider("TEAMS");

        // Assert
        assertEquals(HttpStatus.NOT_FOUND, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get(ControllerConstants.KEY_SUCCESS));
        verify(channelIntegrationService).getByProvider("TEAMS");
    }

    @Test
    @DisplayName("Test saveConfig - Validation Error")
    void saveConfig_ValidationError() {
        // Arrange
        when(channelIntegrationService.saveConfig(any(ChannelIntegrationConfigDto.class)))
                .thenThrow(new IllegalArgumentException("Invalid provider"));

        // Act
        ResponseEntity<Map<String, Object>> response = controller.saveConfig(sampleDto);

        // Assert
        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get(ControllerConstants.KEY_SUCCESS));
        assertEquals(ControllerConstants.ERROR_VALIDATION, response.getBody().get(ControllerConstants.KEY_ERROR));
        verify(channelIntegrationService).saveConfig(any(ChannelIntegrationConfigDto.class));
    }

    @Test
    @DisplayName("Test saveConfig - Internal Error")
    void saveConfig_InternalError() {
        // Arrange
        when(channelIntegrationService.saveConfig(any(ChannelIntegrationConfigDto.class)))
                .thenThrow(new ChannelIntegrationException("Database error"));

        // Act
        ResponseEntity<Map<String, Object>> response = controller.saveConfig(sampleDto);

        // Assert
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get(ControllerConstants.KEY_SUCCESS));
        assertEquals(ControllerConstants.ERROR_INTERNAL, response.getBody().get(ControllerConstants.KEY_ERROR));
    }

    @Test
    @DisplayName("Test getAllConfigs - Exception")
    void getAllConfigs_Exception() {
        // Arrange
        when(channelIntegrationService.getAllActive()).thenThrow(new ChannelIntegrationException("Database error"));

        // Act
        ResponseEntity<Map<String, Object>> response = controller.getAllConfigs();

        // Assert
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get(ControllerConstants.KEY_SUCCESS));
    }

    @Test
    @DisplayName("Test getConfigByProvider - Exception")
    void getConfigByProvider_Exception() {
        // Arrange
        when(channelIntegrationService.getByProvider("SLACK")).thenThrow(new ChannelIntegrationException("Database error"));

        // Act
        ResponseEntity<Map<String, Object>> response = controller.getConfigByProvider("SLACK");

        // Assert
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get(ControllerConstants.KEY_SUCCESS));
    }

    @Test
    @DisplayName("Test validateCredentials - Success")
    void validateCredentials_Success() {
        // Arrange
        ValidateCredentialsRequest request = new ValidateCredentialsRequest();
        request.setProvider("SLACK");
        request.setWebhookUrl("https://hooks.slack.com/services/test");
        
        when(channelIntegrationService.validateCredentialsFromRequest(any(ValidateCredentialsRequest.class)))
                .thenReturn(true);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.validateCredentials("SLACK", request);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get(ControllerConstants.KEY_SUCCESS));
        verify(channelIntegrationService).validateCredentialsFromRequest(any(ValidateCredentialsRequest.class));
    }

    @Test
    @DisplayName("Test validateCredentials - Provider Mismatch")
    void validateCredentials_ProviderMismatch() {
        // Arrange
        ValidateCredentialsRequest request = new ValidateCredentialsRequest();
        request.setProvider("TEAMS");

        // Act
        ResponseEntity<Map<String, Object>> response = controller.validateCredentials("SLACK", request);

        // Assert
        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get(ControllerConstants.KEY_SUCCESS));
        assertEquals(ControllerConstants.ERROR_VALIDATION, response.getBody().get(ControllerConstants.KEY_ERROR));
    }

    @Test
    @DisplayName("Test validateCredentialsFromBody - Success")
    void validateCredentialsFromBody_Success() {
        // Arrange
        ValidateCredentialsRequest request = new ValidateCredentialsRequest();
        request.setProvider("SLACK");
        request.setWebhookUrl("https://hooks.slack.com/services/test");
        
        when(channelIntegrationService.validateCredentialsFromRequest(any(ValidateCredentialsRequest.class)))
                .thenReturn(true);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.validateCredentialsFromBody(request);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get(ControllerConstants.KEY_SUCCESS));
    }

    @Test
    @DisplayName("Test validateCredentials - CredentialValidationException")
    void validateCredentials_CredentialValidationException() {
        // Arrange
        ValidateCredentialsRequest request = new ValidateCredentialsRequest();
        request.setProvider("SLACK");
        request.setWebhookUrl("https://hooks.slack.com/services/test");
        
        when(channelIntegrationService.validateCredentialsFromRequest(any(ValidateCredentialsRequest.class)))
                .thenThrow(new CredentialValidationException("Invalid webhook URL", "WEBHOOK_URL"));

        // Act
        ResponseEntity<Map<String, Object>> response = controller.validateCredentials("SLACK", request);

        // Assert
        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get(ControllerConstants.KEY_SUCCESS));
        assertEquals("VALIDATION_FAILED", response.getBody().get(ControllerConstants.KEY_ERROR));
    }

    @Test
    @DisplayName("Test sendTestNotification - ChannelIntegrationException")
    void sendTestNotification_ChannelIntegrationException() {
        // Arrange
        TestNotificationRequest request = new TestNotificationRequest();
        request.setProvider("SLACK");
        request.setMessage("Test message");
        
        when(channelIntegrationService.sendTestNotification(any(TestNotificationRequest.class)))
                .thenThrow(new ChannelIntegrationException("Failed to send notification", "SLACK"));

        // Act
        ResponseEntity<Map<String, Object>> response = controller.sendTestNotification(request);

        // Assert
        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get(ControllerConstants.KEY_SUCCESS));
        assertEquals("SEND_FAILED", response.getBody().get(ControllerConstants.KEY_ERROR));
    }

    @Test
    @DisplayName("Test sendNotification - ChannelIntegrationException")
    void sendNotification_ChannelIntegrationException() {
        // Arrange
        SendNotificationRequest request = new SendNotificationRequest();
        request.setProvider("SLACK");
        request.setMessage("Test message");
        
        when(channelIntegrationService.sendNotification(any(SendNotificationRequest.class)))
                .thenThrow(new ChannelIntegrationException("Failed to send notification", "SLACK"));

        // Act
        ResponseEntity<Map<String, Object>> response = controller.sendNotification(request);

        // Assert
        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get(ControllerConstants.KEY_SUCCESS));
        assertEquals("SEND_FAILED", response.getBody().get(ControllerConstants.KEY_ERROR));
    }

    @Test
    @DisplayName("Test sendTestNotification - Success")
    void sendTestNotification_Success() {
        // Arrange
        TestNotificationRequest request = new TestNotificationRequest();
        request.setProvider("SLACK");
        request.setMessage("Test message");
        
        when(channelIntegrationService.sendTestNotification(any(TestNotificationRequest.class)))
                .thenReturn(true);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.sendTestNotification(request);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get(ControllerConstants.KEY_SUCCESS));
    }

    @Test
    @DisplayName("Test sendNotification - Success")
    void sendNotification_Success() {
        // Arrange
        SendNotificationRequest request = new SendNotificationRequest();
        request.setProvider("SLACK");
        request.setMessage("Test message");
        
        when(channelIntegrationService.sendNotification(any(SendNotificationRequest.class)))
                .thenReturn(true);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.sendNotification(request);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get(ControllerConstants.KEY_SUCCESS));
    }

    @Test
    @DisplayName("Test deleteConfig - Success")
    void deleteConfig_Success() {
        // Arrange
        doNothing().when(channelIntegrationService).delete(1L);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.deleteConfig(1L);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get(ControllerConstants.KEY_SUCCESS));
        verify(channelIntegrationService).delete(1L);
    }

    @Test
    @DisplayName("Test deleteConfig - Exception")
    void deleteConfig_Exception() {
        // Arrange
        doThrow(new ChannelIntegrationException("Delete error")).when(channelIntegrationService).delete(1L);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.deleteConfig(1L);

        // Assert
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get(ControllerConstants.KEY_SUCCESS));
    }

    @Test
    @DisplayName("Test deactivateConfig - Success")
    void deactivateConfig_Success() {
        // Arrange
        doNothing().when(channelIntegrationService).deactivate(1L);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.deactivateConfig(1L);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get(ControllerConstants.KEY_SUCCESS));
        verify(channelIntegrationService).deactivate(1L);
    }

    @Test
    @DisplayName("Test deactivateConfig - Exception")
    void deactivateConfig_Exception() {
        // Arrange
        doThrow(new ChannelIntegrationException("Deactivate error")).when(channelIntegrationService).deactivate(1L);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.deactivateConfig(1L);

        // Assert
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get(ControllerConstants.KEY_SUCCESS));
    }
}

