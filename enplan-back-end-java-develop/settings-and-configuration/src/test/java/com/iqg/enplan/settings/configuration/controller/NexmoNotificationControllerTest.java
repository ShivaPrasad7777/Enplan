package com.iqg.enplan.settings.configuration.controller;

import com.iqg.enplan.settings.configuration.dto.NexmoCredentialsDto;
import com.iqg.enplan.settings.configuration.dto.SendSmsRequest;
import com.iqg.enplan.settings.configuration.model.SmsGatewayCredentials;
import com.iqg.enplan.settings.configuration.repository.SmsGatewayCredentialsRepository;
import com.iqg.enplan.settings.configuration.service.NexmoSmsService;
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
class NexmoNotificationControllerTest {

    @Mock
    private SmsGatewayCredentialsRepository credentialsRepository;

    @Mock
    private NexmoSmsService nexmoSmsService;

    @InjectMocks
    private NexmoNotificationController controller;

    private NexmoCredentialsDto nexmoDto;
    private SmsGatewayCredentials nexmoCredentials;
    private SendSmsRequest sendSmsRequest;

    @BeforeEach
    void setUp() {
        nexmoDto = new NexmoCredentialsDto();
        nexmoDto.setApiKey("api_key_123");
        nexmoDto.setApiSecret("api_secret_123");
        nexmoDto.setBrandName("ENPLAN");

        nexmoCredentials = new SmsGatewayCredentials();
        nexmoCredentials.setId(1L);
        nexmoCredentials.setGatewayName("Nexmo");
        nexmoCredentials.setApiKey("api_key_123");
        nexmoCredentials.setApiSecret("api_secret_123");
        nexmoCredentials.setBrandName("ENPLAN");
        nexmoCredentials.setIsActive(true);

        sendSmsRequest = new SendSmsRequest();
        sendSmsRequest.setPhoneNumber("+1234567890");
        sendSmsRequest.setMessage("Test message");
    }

    // ========== saveNexmoCredentials Tests ==========

    @Test
    @DisplayName("Test saveNexmoCredentials - Create New")
    void saveNexmoCredentials_CreateNew() {
        // Arrange
        when(credentialsRepository.findByGatewayName("Nexmo")).thenReturn(Optional.empty());
        when(credentialsRepository.save(any(SmsGatewayCredentials.class))).thenAnswer(invocation -> {
            SmsGatewayCredentials creds = invocation.getArgument(0);
            creds.setId(1L); // Simulate ID being set by JPA
            return creds;
        });

        // Act
        ResponseEntity<Map<String, Object>> response = controller.saveNexmoCredentials(nexmoDto);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get("success"));
        assertNotNull(response.getBody().get("id"));
        assertEquals("sms_gateway_credentials", response.getBody().get("table"));
        verify(credentialsRepository).save(any(SmsGatewayCredentials.class));
    }

    @Test
    @DisplayName("Test saveNexmoCredentials - Update Existing")
    void saveNexmoCredentials_UpdateExisting() {
        // Arrange
        when(credentialsRepository.findByGatewayName("Nexmo")).thenReturn(Optional.of(nexmoCredentials));
        when(credentialsRepository.save(any(SmsGatewayCredentials.class))).thenReturn(nexmoCredentials);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.saveNexmoCredentials(nexmoDto);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get("success"));
        verify(credentialsRepository).save(any(SmsGatewayCredentials.class));
    }

    @Test
    @DisplayName("Test saveNexmoCredentials - Invalid Brand Name (null)")
    void saveNexmoCredentials_InvalidBrandName_Null() {
        // Arrange
        nexmoDto.setBrandName(null);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.saveNexmoCredentials(nexmoDto);

        // Assert
        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get("success"));
        verify(credentialsRepository, never()).save(any());
    }

    @Test
    @DisplayName("Test saveNexmoCredentials - Invalid Brand Name (empty)")
    void saveNexmoCredentials_InvalidBrandName_Empty() {
        // Arrange
        nexmoDto.setBrandName("");

        // Act
        ResponseEntity<Map<String, Object>> response = controller.saveNexmoCredentials(nexmoDto);

        // Assert
        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get("success"));
        verify(credentialsRepository, never()).save(any());
    }

    @Test
    @DisplayName("Test saveNexmoCredentials - Invalid Brand Name (too long)")
    void saveNexmoCredentials_InvalidBrandName_TooLong() {
        // Arrange
        nexmoDto.setBrandName("ABCDEFGHIJKL"); // 12 characters

        // Act
        ResponseEntity<Map<String, Object>> response = controller.saveNexmoCredentials(nexmoDto);

        // Assert
        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get("success"));
        verify(credentialsRepository, never()).save(any());
    }

    @Test
    @DisplayName("Test saveNexmoCredentials - Brand Name with Special Characters")
    void saveNexmoCredentials_InvalidBrandName_SpecialCharacters() {
        // Arrange
        nexmoDto.setBrandName("ENPLAN!"); // contains special character

        // Act
        ResponseEntity<Map<String, Object>> response = controller.saveNexmoCredentials(nexmoDto);

        // Assert
        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get("success"));
        verify(credentialsRepository, never()).save(any());
    }

    @Test
    @DisplayName("Test saveNexmoCredentials - Brand Name converted to uppercase")
    void saveNexmoCredentials_BrandNameUppercase() {
        // Arrange
        nexmoDto.setBrandName("enplan"); // lowercase input
        when(credentialsRepository.findByGatewayName("Nexmo")).thenReturn(Optional.empty());
        when(credentialsRepository.save(any(SmsGatewayCredentials.class))).thenAnswer(invocation -> {
            SmsGatewayCredentials creds = invocation.getArgument(0);
            assertEquals("ENPLAN", creds.getBrandName()); // Should be uppercase
            return nexmoCredentials;
        });

        // Act
        ResponseEntity<Map<String, Object>> response = controller.saveNexmoCredentials(nexmoDto);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        verify(credentialsRepository).save(any(SmsGatewayCredentials.class));
    }

    // ========== getAllNexmoCredentials Tests ==========

    @Test
    @DisplayName("Test getAllNexmoCredentials - Success")
    void getAllNexmoCredentials_Success() {
        // Arrange
        List<SmsGatewayCredentials> credentialsList = Arrays.asList(nexmoCredentials);
        when(credentialsRepository.findAll()).thenReturn(credentialsList);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.getAllNexmoCredentials();

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get("success"));
        assertNotNull(response.getBody().get("data"));
    }

    @Test
    @DisplayName("Test getAllNexmoCredentials - Empty List")
    void getAllNexmoCredentials_EmptyList() {
        // Arrange
        when(credentialsRepository.findAll()).thenReturn(Collections.emptyList());

        // Act
        ResponseEntity<Map<String, Object>> response = controller.getAllNexmoCredentials();

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get("success"));
        @SuppressWarnings("unchecked")
        List<Map<String, Object>> data = (List<Map<String, Object>>) response.getBody().get("data");
        assertTrue(data.isEmpty());
    }

    @Test
    @DisplayName("Test getAllNexmoCredentials - Filters Non-Nexmo")
    void getAllNexmoCredentials_FiltersNonNexmo() {
        // Arrange
        SmsGatewayCredentials twilioCreds = new SmsGatewayCredentials();
        twilioCreds.setId(2L);
        twilioCreds.setGatewayName("Twilio");
        
        List<SmsGatewayCredentials> allCredentials = Arrays.asList(nexmoCredentials, twilioCreds);
        when(credentialsRepository.findAll()).thenReturn(allCredentials);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.getAllNexmoCredentials();

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        @SuppressWarnings("unchecked")
        List<Map<String, Object>> data = (List<Map<String, Object>>) response.getBody().get("data");
        assertEquals(1, data.size());
        assertEquals("Nexmo", data.get(0).get("gatewayName"));
    }

    // ========== getActiveNexmoCredentials Tests ==========

    @Test
    @DisplayName("Test getActiveNexmoCredentials - Success")
    void getActiveNexmoCredentials_Success() {
        // Arrange
        when(credentialsRepository.findByGatewayNameAndIsActiveTrue("Nexmo"))
            .thenReturn(Optional.of(nexmoCredentials));

        // Act
        ResponseEntity<Map<String, Object>> response = controller.getActiveNexmoCredentials();

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get("success"));
        assertNotNull(response.getBody().get("data"));
    }

    @Test
    @DisplayName("Test getActiveNexmoCredentials - Not Found")
    void getActiveNexmoCredentials_NotFound() {
        // Arrange
        when(credentialsRepository.findByGatewayNameAndIsActiveTrue("Nexmo"))
            .thenReturn(Optional.empty());

        // Act
        ResponseEntity<Map<String, Object>> response = controller.getActiveNexmoCredentials();

        // Assert
        assertEquals(HttpStatus.NOT_FOUND, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get("success"));
    }

    // ========== getNexmoCredentialsById Tests ==========

    @Test
    @DisplayName("Test getNexmoCredentialsById - Success")
    void getNexmoCredentialsById_Success() {
        // Arrange
        when(credentialsRepository.findById(1L)).thenReturn(Optional.of(nexmoCredentials));

        // Act
        ResponseEntity<Map<String, Object>> response = controller.getNexmoCredentialsById(1L);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get("success"));
        assertNotNull(response.getBody().get("data"));
    }

    @Test
    @DisplayName("Test getNexmoCredentialsById - Not Found")
    void getNexmoCredentialsById_NotFound() {
        // Arrange
        when(credentialsRepository.findById(2L)).thenReturn(Optional.empty());

        // Act
        ResponseEntity<Map<String, Object>> response = controller.getNexmoCredentialsById(2L);

        // Assert
        assertEquals(HttpStatus.NOT_FOUND, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get("success"));
    }

    @Test
    @DisplayName("Test getNexmoCredentialsById - Not Nexmo Credential")
    void getNexmoCredentialsById_NotNexmoCredential() {
        // Arrange
        SmsGatewayCredentials twilioCreds = new SmsGatewayCredentials();
        twilioCreds.setId(1L);
        twilioCreds.setGatewayName("Twilio");
        when(credentialsRepository.findById(1L)).thenReturn(Optional.of(twilioCreds));

        // Act
        ResponseEntity<Map<String, Object>> response = controller.getNexmoCredentialsById(1L);

        // Assert
        assertEquals(HttpStatus.NOT_FOUND, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get("success"));
    }

    // ========== updateNexmoCredentials Tests ==========

    @Test
    @DisplayName("Test updateNexmoCredentials - Success")
    void updateNexmoCredentials_Success() {
        // Arrange
        when(credentialsRepository.findById(1L)).thenReturn(Optional.of(nexmoCredentials));
        when(credentialsRepository.save(any(SmsGatewayCredentials.class))).thenReturn(nexmoCredentials);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.updateNexmoCredentials(1L, nexmoDto);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get("success"));
        verify(credentialsRepository).save(any(SmsGatewayCredentials.class));
    }

    @Test
    @DisplayName("Test updateNexmoCredentials - Not Found")
    void updateNexmoCredentials_NotFound() {
        // Arrange
        when(credentialsRepository.findById(2L)).thenReturn(Optional.empty());

        // Act
        ResponseEntity<Map<String, Object>> response = controller.updateNexmoCredentials(2L, nexmoDto);

        // Assert
        assertEquals(HttpStatus.NOT_FOUND, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get("success"));
        verify(credentialsRepository, never()).save(any());
    }

    @Test
    @DisplayName("Test updateNexmoCredentials - Not Nexmo Credential")
    void updateNexmoCredentials_NotNexmoCredential() {
        // Arrange
        SmsGatewayCredentials twilioCreds = new SmsGatewayCredentials();
        twilioCreds.setId(1L);
        twilioCreds.setGatewayName("Twilio");
        when(credentialsRepository.findById(1L)).thenReturn(Optional.of(twilioCreds));

        // Act
        ResponseEntity<Map<String, Object>> response = controller.updateNexmoCredentials(1L, nexmoDto);

        // Assert
        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get("success"));
        verify(credentialsRepository, never()).save(any());
    }

    @Test
    @DisplayName("Test updateNexmoCredentials - Invalid Brand Name")
    void updateNexmoCredentials_InvalidBrandName() {
        // Arrange
        nexmoDto.setBrandName("invalid!");
        when(credentialsRepository.findById(1L)).thenReturn(Optional.of(nexmoCredentials));

        // Act
        ResponseEntity<Map<String, Object>> response = controller.updateNexmoCredentials(1L, nexmoDto);

        // Assert
        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get("success"));
        verify(credentialsRepository, never()).save(any());
    }

    // ========== deleteNexmoCredentials Tests ==========

    @Test
    @DisplayName("Test deleteNexmoCredentials - Success")
    void deleteNexmoCredentials_Success() {
        // Arrange
        when(credentialsRepository.findById(1L)).thenReturn(Optional.of(nexmoCredentials));
        doNothing().when(credentialsRepository).delete(any(SmsGatewayCredentials.class));

        // Act
        ResponseEntity<Map<String, Object>> response = controller.deleteNexmoCredentials(1L);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get("success"));
        verify(credentialsRepository).delete(any(SmsGatewayCredentials.class));
    }

    @Test
    @DisplayName("Test deleteNexmoCredentials - Not Found")
    void deleteNexmoCredentials_NotFound() {
        // Arrange
        when(credentialsRepository.findById(2L)).thenReturn(Optional.empty());

        // Act
        ResponseEntity<Map<String, Object>> response = controller.deleteNexmoCredentials(2L);

        // Assert
        assertEquals(HttpStatus.NOT_FOUND, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get("success"));
        verify(credentialsRepository, never()).delete(any());
    }

    @Test
    @DisplayName("Test deleteNexmoCredentials - Not Nexmo Credential")
    void deleteNexmoCredentials_NotNexmoCredential() {
        // Arrange
        SmsGatewayCredentials twilioCreds = new SmsGatewayCredentials();
        twilioCreds.setId(1L);
        twilioCreds.setGatewayName("Twilio");
        when(credentialsRepository.findById(1L)).thenReturn(Optional.of(twilioCreds));

        // Act
        ResponseEntity<Map<String, Object>> response = controller.deleteNexmoCredentials(1L);

        // Assert
        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get("success"));
        verify(credentialsRepository, never()).delete(any());
    }

    // ========== validateNexmoCredentials Tests ==========

    @Test
    @DisplayName("Test validateNexmoCredentials - Success")
    void validateNexmoCredentials_Success() {
        // Arrange
        when(nexmoSmsService.validateCredentials(anyString(), anyString(), anyString())).thenReturn(true);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.validateNexmoCredentials(nexmoDto);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get("success"));
        verify(nexmoSmsService).validateCredentials(anyString(), anyString(), anyString());
    }

    @Test
    @DisplayName("Test validateNexmoCredentials - Invalid")
    void validateNexmoCredentials_Invalid() {
        // Arrange
        when(nexmoSmsService.validateCredentials(anyString(), anyString(), anyString())).thenReturn(false);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.validateNexmoCredentials(nexmoDto);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get("success"));
        verify(nexmoSmsService).validateCredentials(anyString(), anyString(), anyString());
    }

    // ========== sendSmsNotification Tests ==========

    @Test
    @DisplayName("Test sendSmsNotification - Success")
    void sendSmsNotification_Success() {
        // Arrange
        when(nexmoSmsService.sendSms(anyString(), anyString())).thenReturn("OK");

        // Act
        ResponseEntity<Map<String, Object>> response = controller.sendSmsNotification(sendSmsRequest);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get("success"));
        assertEquals("OK", response.getBody().get("messageId"));
        assertEquals("+1234567890", response.getBody().get("phoneNumber"));
        verify(nexmoSmsService).sendSms(anyString(), anyString());
    }

    @Test
    @DisplayName("Test sendSmsNotification - Failed")
    void sendSmsNotification_Failed() {
        // Arrange
        when(nexmoSmsService.sendSms(anyString(), anyString())).thenReturn(null);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.sendSmsNotification(sendSmsRequest);

        // Assert
        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get("success"));
        verify(nexmoSmsService).sendSms(anyString(), anyString());
    }

    // ========== sendTestSms Tests ==========

    @Test
    @DisplayName("Test sendTestSms - Success")
    void sendTestSms_Success() {
        // Arrange
        when(nexmoSmsService.sendSms(anyString(), anyString())).thenReturn("OK");

        // Act
        ResponseEntity<Map<String, Object>> response = controller.sendTestSms("+1234567890");

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get("success"));
        assertEquals("OK", response.getBody().get("messageId"));
        assertEquals("+1234567890", response.getBody().get("phoneNumber"));
        verify(nexmoSmsService).sendSms(eq("+1234567890"), contains("test"));
    }

    @Test
    @DisplayName("Test sendTestSms - Failed")
    void sendTestSms_Failed() {
        // Arrange
        when(nexmoSmsService.sendSms(anyString(), anyString())).thenReturn(null);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.sendTestSms("+1234567890");

        // Assert
        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get("success"));
        verify(nexmoSmsService).sendSms(anyString(), anyString());
    }

    // ========== Exception Handling Tests ==========

    @Test
    @DisplayName("Test saveNexmoCredentials - Exception Handling")
    void saveNexmoCredentials_Exception() {
        // Arrange
        when(credentialsRepository.findByGatewayName("Nexmo")).thenThrow(new RuntimeException("Database error"));

        // Act
        ResponseEntity<Map<String, Object>> response = controller.saveNexmoCredentials(nexmoDto);

        // Assert
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get("success"));
    }

    @Test
    @DisplayName("Test validateNexmoCredentials - Exception Handling")
    void validateNexmoCredentials_Exception() {
        // Arrange
        when(nexmoSmsService.validateCredentials(anyString(), anyString(), anyString()))
            .thenThrow(new RuntimeException("Service error"));

        // Act
        ResponseEntity<Map<String, Object>> response = controller.validateNexmoCredentials(nexmoDto);

        // Assert
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get("success"));
    }

    @Test
    @DisplayName("Test sendSmsNotification - Exception Handling")
    void sendSmsNotification_Exception() {
        // Arrange
        when(nexmoSmsService.sendSms(anyString(), anyString())).thenThrow(new RuntimeException("Service error"));

        // Act
        ResponseEntity<Map<String, Object>> response = controller.sendSmsNotification(sendSmsRequest);

        // Assert
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get("success"));
    }
}

