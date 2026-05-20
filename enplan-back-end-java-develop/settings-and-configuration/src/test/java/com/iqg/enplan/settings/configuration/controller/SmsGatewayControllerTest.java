package com.iqg.enplan.settings.configuration.controller;

import com.iqg.enplan.settings.configuration.dto.NexmoCredentialsDto;
import com.iqg.enplan.settings.configuration.dto.TwilioCredentialsDto;
import com.iqg.enplan.settings.configuration.model.SmsGatewayCredentials;
import com.iqg.enplan.settings.configuration.repository.SmsGatewayCredentialsRepository;
import com.iqg.enplan.settings.configuration.service.NexmoSmsService;
import com.iqg.enplan.settings.configuration.service.TwilioSmsService;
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
class SmsGatewayControllerTest {

    @Mock
    private SmsGatewayCredentialsRepository credentialsRepository;

    @Mock
    private TwilioSmsService twilioSmsService;

    @Mock
    private NexmoSmsService nexmoSmsService;

    @InjectMocks
    private SmsGatewayController controller;

    private TwilioCredentialsDto twilioDto;
    private NexmoCredentialsDto nexmoDto;
    private SmsGatewayCredentials credentials;

    @BeforeEach
    void setUp() {
        twilioDto = new TwilioCredentialsDto();
        twilioDto.setAccountSid("AC123");
        twilioDto.setAuthToken("token123");
        twilioDto.setPhoneNumber("+1234567890");

        nexmoDto = new NexmoCredentialsDto();
        nexmoDto.setApiKey("key123");
        nexmoDto.setApiSecret("secret123");
        nexmoDto.setBrandName("TestBrand");

        credentials = new SmsGatewayCredentials();
        credentials.setId(1L);
        credentials.setGatewayName("Twilio");
        credentials.setAccountSid("AC123");
        credentials.setAuthToken("token123");
        credentials.setPhoneNumber("+1234567890");
    }

    @Test
    @DisplayName("Test saveTwilioCredentials - Create New")
    void saveTwilioCredentials_CreateNew() {
        // Arrange
        when(credentialsRepository.findByGatewayName("Twilio")).thenReturn(Optional.empty());
        when(credentialsRepository.save(any(SmsGatewayCredentials.class))).thenReturn(credentials);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.saveTwilioCredentials(twilioDto);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get("success"));
        verify(credentialsRepository).findByGatewayName("Twilio");
        verify(credentialsRepository).save(any(SmsGatewayCredentials.class));
    }

    @Test
    @DisplayName("Test saveTwilioCredentials - Update Existing")
    void saveTwilioCredentials_UpdateExisting() {
        // Arrange
        when(credentialsRepository.findByGatewayName("Twilio")).thenReturn(Optional.of(credentials));
        when(credentialsRepository.save(any(SmsGatewayCredentials.class))).thenReturn(credentials);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.saveTwilioCredentials(twilioDto);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get("success"));
        verify(credentialsRepository).save(any(SmsGatewayCredentials.class));
    }

    @Test
    @DisplayName("Test validateTwilioCredentials - Success")
    void validateTwilioCredentials_Success() {
        // Arrange
        when(twilioSmsService.validateCredentials(anyString(), anyString(), anyString())).thenReturn(true);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.validateTwilioCredentials(twilioDto);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get("success"));
        verify(twilioSmsService).validateCredentials(anyString(), anyString(), anyString());
    }

    @Test
    @DisplayName("Test saveNexmoCredentials - Create New")
    void saveNexmoCredentials_CreateNew() {
        // Arrange
        when(credentialsRepository.findByGatewayName("Nexmo")).thenReturn(Optional.empty());
        when(credentialsRepository.save(any(SmsGatewayCredentials.class))).thenReturn(credentials);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.saveNexmoCredentials(nexmoDto);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get("success"));
        verify(credentialsRepository).findByGatewayName("Nexmo");
    }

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
    @DisplayName("Test saveTwilioCredentials - Exception")
    void saveTwilioCredentials_Exception() {
        // Arrange
        when(credentialsRepository.findByGatewayName("Twilio"))
            .thenThrow(new RuntimeException("Database error"));

        // Act
        ResponseEntity<Map<String, Object>> response = controller.saveTwilioCredentials(twilioDto);

        // Assert
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get("success"));
        verify(credentialsRepository).findByGatewayName("Twilio");
    }

    @Test
    @DisplayName("Test validateTwilioCredentials - Invalid")
    void validateTwilioCredentials_Invalid() {
        // Arrange
        when(twilioSmsService.validateCredentials(anyString(), anyString(), anyString())).thenReturn(false);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.validateTwilioCredentials(twilioDto);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get("success"));
        verify(twilioSmsService).validateCredentials(anyString(), anyString(), anyString());
    }

    @Test
    @DisplayName("Test validateTwilioCredentials - Exception")
    void validateTwilioCredentials_Exception() {
        // Arrange
        when(twilioSmsService.validateCredentials(anyString(), anyString(), anyString()))
            .thenThrow(new RuntimeException("Validation error"));

        // Act
        ResponseEntity<Map<String, Object>> response = controller.validateTwilioCredentials(twilioDto);

        // Assert
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get("success"));
        verify(twilioSmsService).validateCredentials(anyString(), anyString(), anyString());
    }

    @Test
    @DisplayName("Test saveNexmoCredentials - Update Existing")
    void saveNexmoCredentials_UpdateExisting() {
        // Arrange
        SmsGatewayCredentials nexmoCredentials = new SmsGatewayCredentials();
        nexmoCredentials.setId(2L);
        nexmoCredentials.setGatewayName("Nexmo");
        when(credentialsRepository.findByGatewayName("Nexmo"))
            .thenReturn(Optional.of(nexmoCredentials));
        when(credentialsRepository.save(any(SmsGatewayCredentials.class)))
            .thenReturn(nexmoCredentials);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.saveNexmoCredentials(nexmoDto);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get("success"));
        verify(credentialsRepository).findByGatewayName("Nexmo");
        verify(credentialsRepository).save(any(SmsGatewayCredentials.class));
    }

    @Test
    @DisplayName("Test saveNexmoCredentials - Exception")
    void saveNexmoCredentials_Exception() {
        // Arrange
        when(credentialsRepository.findByGatewayName("Nexmo"))
            .thenThrow(new RuntimeException("Database error"));

        // Act
        ResponseEntity<Map<String, Object>> response = controller.saveNexmoCredentials(nexmoDto);

        // Assert
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get("success"));
        verify(credentialsRepository).findByGatewayName("Nexmo");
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

    @Test
    @DisplayName("Test validateNexmoCredentials - Exception")
    void validateNexmoCredentials_Exception() {
        // Arrange
        when(nexmoSmsService.validateCredentials(anyString(), anyString(), anyString()))
            .thenThrow(new RuntimeException("Validation error"));

        // Act
        ResponseEntity<Map<String, Object>> response = controller.validateNexmoCredentials(nexmoDto);

        // Assert
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get("success"));
        verify(nexmoSmsService).validateCredentials(anyString(), anyString(), anyString());
    }

    @Test
    @DisplayName("Test getTwilioCredentials - Success")
    void getTwilioCredentials_Success() {
        // Arrange
        when(credentialsRepository.findByGatewayName("Twilio"))
            .thenReturn(Optional.of(credentials));

        // Act
        ResponseEntity<Map<String, Object>> response = controller.getTwilioCredentials();

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get("success"));
        assertNotNull(response.getBody().get("data"));
        verify(credentialsRepository).findByGatewayName("Twilio");
    }

    @Test
    @DisplayName("Test getTwilioCredentials - Not Found")
    void getTwilioCredentials_NotFound() {
        // Arrange
        when(credentialsRepository.findByGatewayName("Twilio"))
            .thenReturn(Optional.empty());

        // Act
        ResponseEntity<Map<String, Object>> response = controller.getTwilioCredentials();

        // Assert
        assertEquals(HttpStatus.NOT_FOUND, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get("success"));
        verify(credentialsRepository).findByGatewayName("Twilio");
    }

    @Test
    @DisplayName("Test getTwilioCredentials - Exception")
    void getTwilioCredentials_Exception() {
        // Arrange
        when(credentialsRepository.findByGatewayName("Twilio"))
            .thenThrow(new RuntimeException("Database error"));

        // Act
        ResponseEntity<Map<String, Object>> response = controller.getTwilioCredentials();

        // Assert
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get("success"));
        verify(credentialsRepository).findByGatewayName("Twilio");
    }

    @Test
    @DisplayName("Test getNexmoCredentials - Success")
    void getNexmoCredentials_Success() {
        // Arrange
        SmsGatewayCredentials nexmoCredentials = new SmsGatewayCredentials();
        nexmoCredentials.setId(2L);
        nexmoCredentials.setGatewayName("Nexmo");
        nexmoCredentials.setApiKey("key123");
        nexmoCredentials.setBrandName("TestBrand");
        when(credentialsRepository.findByGatewayName("Nexmo"))
            .thenReturn(Optional.of(nexmoCredentials));

        // Act
        ResponseEntity<Map<String, Object>> response = controller.getNexmoCredentials();

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get("success"));
        assertNotNull(response.getBody().get("data"));
        verify(credentialsRepository).findByGatewayName("Nexmo");
    }

    @Test
    @DisplayName("Test getNexmoCredentials - Not Found")
    void getNexmoCredentials_NotFound() {
        // Arrange
        when(credentialsRepository.findByGatewayName("Nexmo"))
            .thenReturn(Optional.empty());

        // Act
        ResponseEntity<Map<String, Object>> response = controller.getNexmoCredentials();

        // Assert
        assertEquals(HttpStatus.NOT_FOUND, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get("success"));
        verify(credentialsRepository).findByGatewayName("Nexmo");
    }

    @Test
    @DisplayName("Test getNexmoCredentials - Exception")
    void getNexmoCredentials_Exception() {
        // Arrange
        when(credentialsRepository.findByGatewayName("Nexmo"))
            .thenThrow(new RuntimeException("Database error"));

        // Act
        ResponseEntity<Map<String, Object>> response = controller.getNexmoCredentials();

        // Assert
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get("success"));
        verify(credentialsRepository).findByGatewayName("Nexmo");
    }

    @Test
    @DisplayName("Test getAllCredentials - Success")
    void getAllCredentials_Success() {
        // Arrange
        List<SmsGatewayCredentials> credentialsList = Arrays.asList(credentials);
        when(credentialsRepository.findAll()).thenReturn(credentialsList);

        // Act
        ResponseEntity<List<SmsGatewayCredentials>> response = controller.getAllCredentials();

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertEquals(1, response.getBody().size());
        verify(credentialsRepository).findAll();
    }

    @Test
    @DisplayName("Test getAllCredentials - Empty List")
    void getAllCredentials_EmptyList() {
        // Arrange
        when(credentialsRepository.findAll()).thenReturn(Collections.emptyList());

        // Act
        ResponseEntity<List<SmsGatewayCredentials>> response = controller.getAllCredentials();

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertTrue(response.getBody().isEmpty());
        verify(credentialsRepository).findAll();
    }

    @Test
    @DisplayName("Test saveNexmoCredentials - Invalid Brand Name (null)")
    void saveNexmoCredentials_InvalidBrandName_Null() {
        // Arrange
        NexmoCredentialsDto invalidDto = new NexmoCredentialsDto();
        invalidDto.setApiKey("key123");
        invalidDto.setApiSecret("secret123");
        invalidDto.setBrandName(null);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.saveNexmoCredentials(invalidDto);

        // Assert
        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get("success"));
        verify(credentialsRepository, never()).save(any());
    }

    @Test
    @DisplayName("Test saveNexmoCredentials - Invalid Brand Name (doesn't match regex)")
    void saveNexmoCredentials_InvalidBrandName_InvalidFormat() {
        // Arrange
        NexmoCredentialsDto invalidDto = new NexmoCredentialsDto();
        invalidDto.setApiKey("key123");
        invalidDto.setApiSecret("secret123");
        invalidDto.setBrandName("invalid-brand-name!"); // Contains invalid characters

        // Act
        ResponseEntity<Map<String, Object>> response = controller.saveNexmoCredentials(invalidDto);

        // Assert
        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get("success"));
        verify(credentialsRepository, never()).save(any());
    }

    @Test
    @DisplayName("Test saveNexmoCredentials - Invalid Brand Name (too long)")
    void saveNexmoCredentials_InvalidBrandName_TooLong() {
        // Arrange
        NexmoCredentialsDto invalidDto = new NexmoCredentialsDto();
        invalidDto.setApiKey("key123");
        invalidDto.setApiSecret("secret123");
        invalidDto.setBrandName("VERYLONGBRANDNAME"); // More than 11 characters

        // Act
        ResponseEntity<Map<String, Object>> response = controller.saveNexmoCredentials(invalidDto);

        // Assert
        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get("success"));
        verify(credentialsRepository, never()).save(any());
    }

    @Test
    @DisplayName("Test saveNexmoCredentials - Null Brand Name Branch")
    void saveNexmoCredentials_NullBrandNameBranch() {
        // Arrange
        NexmoCredentialsDto dtoWithNullBrand = new NexmoCredentialsDto();
        dtoWithNullBrand.setApiKey("key123");
        dtoWithNullBrand.setApiSecret("secret123");
        dtoWithNullBrand.setBrandName(null);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.saveNexmoCredentials(dtoWithNullBrand);

        // Assert
        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        verify(credentialsRepository, never()).findByGatewayName(anyString());
    }

    @Test
    @DisplayName("Test updateTwilioCredentials - Success")
    void updateTwilioCredentials_Success() {
        // Arrange
        when(credentialsRepository.findByGatewayName("Twilio")).thenReturn(Optional.of(credentials));
        when(credentialsRepository.save(any(SmsGatewayCredentials.class))).thenReturn(credentials);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.updateTwilioCredentials(twilioDto);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get("success"));
        verify(credentialsRepository).findByGatewayName("Twilio");
        verify(credentialsRepository).save(any(SmsGatewayCredentials.class));
    }

    @Test
    @DisplayName("Test updateTwilioCredentials - Not Found")
    void updateTwilioCredentials_NotFound() {
        // Arrange
        when(credentialsRepository.findByGatewayName("Twilio")).thenReturn(Optional.empty());

        // Act
        ResponseEntity<Map<String, Object>> response = controller.updateTwilioCredentials(twilioDto);

        // Assert
        assertEquals(HttpStatus.NOT_FOUND, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get("success"));
        verify(credentialsRepository).findByGatewayName("Twilio");
        verify(credentialsRepository, never()).save(any());
    }

    @Test
    @DisplayName("Test updateTwilioCredentials - Exception")
    void updateTwilioCredentials_Exception() {
        // Arrange
        when(credentialsRepository.findByGatewayName("Twilio"))
            .thenThrow(new RuntimeException("Database error"));

        // Act
        ResponseEntity<Map<String, Object>> response = controller.updateTwilioCredentials(twilioDto);

        // Assert
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get("success"));
        verify(credentialsRepository).findByGatewayName("Twilio");
    }

    @Test
    @DisplayName("Test updateNexmoCredentials - Success")
    void updateNexmoCredentials_Success() {
        // Arrange
        SmsGatewayCredentials nexmoCredentials = new SmsGatewayCredentials();
        nexmoCredentials.setId(2L);
        nexmoCredentials.setGatewayName("Nexmo");
        when(credentialsRepository.findByGatewayName("Nexmo")).thenReturn(Optional.of(nexmoCredentials));
        when(credentialsRepository.save(any(SmsGatewayCredentials.class))).thenReturn(nexmoCredentials);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.updateNexmoCredentials(nexmoDto);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get("success"));
        verify(credentialsRepository).findByGatewayName("Nexmo");
        verify(credentialsRepository).save(any(SmsGatewayCredentials.class));
    }

    @Test
    @DisplayName("Test updateNexmoCredentials - Not Found")
    void updateNexmoCredentials_NotFound() {
        // Arrange
        when(credentialsRepository.findByGatewayName("Nexmo")).thenReturn(Optional.empty());

        // Act
        ResponseEntity<Map<String, Object>> response = controller.updateNexmoCredentials(nexmoDto);

        // Assert
        assertEquals(HttpStatus.NOT_FOUND, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get("success"));
        verify(credentialsRepository).findByGatewayName("Nexmo");
        verify(credentialsRepository, never()).save(any());
    }

    @Test
    @DisplayName("Test updateNexmoCredentials - Invalid Brand Name (null)")
    void updateNexmoCredentials_InvalidBrandName_Null() {
        // Arrange
        NexmoCredentialsDto invalidDto = new NexmoCredentialsDto();
        invalidDto.setApiKey("key123");
        invalidDto.setApiSecret("secret123");
        invalidDto.setBrandName(null);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.updateNexmoCredentials(invalidDto);

        // Assert
        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get("success"));
        verify(credentialsRepository, never()).findByGatewayName(anyString());
    }

    @Test
    @DisplayName("Test updateNexmoCredentials - Invalid Brand Name (doesn't match regex)")
    void updateNexmoCredentials_InvalidBrandName_InvalidFormat() {
        // Arrange
        NexmoCredentialsDto invalidDto = new NexmoCredentialsDto();
        invalidDto.setApiKey("key123");
        invalidDto.setApiSecret("secret123");
        invalidDto.setBrandName("invalid-brand!");

        // Act
        ResponseEntity<Map<String, Object>> response = controller.updateNexmoCredentials(invalidDto);

        // Assert
        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get("success"));
        verify(credentialsRepository, never()).findByGatewayName(anyString());
    }

    @Test
    @DisplayName("Test updateNexmoCredentials - Exception")
    void updateNexmoCredentials_Exception() {
        // Arrange
        when(credentialsRepository.findByGatewayName("Nexmo"))
            .thenThrow(new RuntimeException("Database error"));

        // Act
        ResponseEntity<Map<String, Object>> response = controller.updateNexmoCredentials(nexmoDto);

        // Assert
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get("success"));
        verify(credentialsRepository).findByGatewayName("Nexmo");
    }

    @Test
    @DisplayName("Test deleteTwilioCredentials - Success")
    void deleteTwilioCredentials_Success() {
        // Arrange
        when(credentialsRepository.findByGatewayName("Twilio")).thenReturn(Optional.of(credentials));
        doNothing().when(credentialsRepository).delete(any(SmsGatewayCredentials.class));

        // Act
        ResponseEntity<Map<String, Object>> response = controller.deleteTwilioCredentials();

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get("success"));
        verify(credentialsRepository).findByGatewayName("Twilio");
        verify(credentialsRepository).delete(credentials);
    }

    @Test
    @DisplayName("Test deleteTwilioCredentials - Not Found")
    void deleteTwilioCredentials_NotFound() {
        // Arrange
        when(credentialsRepository.findByGatewayName("Twilio")).thenReturn(Optional.empty());

        // Act
        ResponseEntity<Map<String, Object>> response = controller.deleteTwilioCredentials();

        // Assert
        assertEquals(HttpStatus.NOT_FOUND, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get("success"));
        verify(credentialsRepository).findByGatewayName("Twilio");
        verify(credentialsRepository, never()).delete(any());
    }

    @Test
    @DisplayName("Test deleteTwilioCredentials - Exception")
    void deleteTwilioCredentials_Exception() {
        // Arrange
        when(credentialsRepository.findByGatewayName("Twilio"))
            .thenThrow(new RuntimeException("Database error"));

        // Act
        ResponseEntity<Map<String, Object>> response = controller.deleteTwilioCredentials();

        // Assert
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get("success"));
        verify(credentialsRepository).findByGatewayName("Twilio");
    }

    @Test
    @DisplayName("Test deleteNexmoCredentials - Success")
    void deleteNexmoCredentials_Success() {
        // Arrange
        SmsGatewayCredentials nexmoCredentials = new SmsGatewayCredentials();
        nexmoCredentials.setId(2L);
        nexmoCredentials.setGatewayName("Nexmo");
        when(credentialsRepository.findByGatewayName("Nexmo")).thenReturn(Optional.of(nexmoCredentials));
        doNothing().when(credentialsRepository).delete(any(SmsGatewayCredentials.class));

        // Act
        ResponseEntity<Map<String, Object>> response = controller.deleteNexmoCredentials();

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get("success"));
        verify(credentialsRepository).findByGatewayName("Nexmo");
        verify(credentialsRepository).delete(nexmoCredentials);
    }

    @Test
    @DisplayName("Test deleteNexmoCredentials - Not Found")
    void deleteNexmoCredentials_NotFound() {
        // Arrange
        when(credentialsRepository.findByGatewayName("Nexmo")).thenReturn(Optional.empty());

        // Act
        ResponseEntity<Map<String, Object>> response = controller.deleteNexmoCredentials();

        // Assert
        assertEquals(HttpStatus.NOT_FOUND, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get("success"));
        verify(credentialsRepository).findByGatewayName("Nexmo");
        verify(credentialsRepository, never()).delete(any());
    }

    @Test
    @DisplayName("Test deleteNexmoCredentials - Exception")
    void deleteNexmoCredentials_Exception() {
        // Arrange
        when(credentialsRepository.findByGatewayName("Nexmo"))
            .thenThrow(new RuntimeException("Database error"));

        // Act
        ResponseEntity<Map<String, Object>> response = controller.deleteNexmoCredentials();

        // Assert
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get("success"));
        verify(credentialsRepository).findByGatewayName("Nexmo");
    }
}

