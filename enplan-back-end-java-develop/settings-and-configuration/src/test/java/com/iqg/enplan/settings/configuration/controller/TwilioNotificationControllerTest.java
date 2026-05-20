package com.iqg.enplan.settings.configuration.controller;

import com.iqg.enplan.settings.configuration.dto.*;
import com.iqg.enplan.settings.configuration.model.SmsGatewayCredentials;
import com.iqg.enplan.settings.configuration.model.WhatsAppGatewayCredentials;
import com.iqg.enplan.settings.configuration.repository.SmsGatewayCredentialsRepository;
import com.iqg.enplan.settings.configuration.repository.WhatsAppGatewayCredentialsRepository;
import com.iqg.enplan.settings.configuration.service.TwilioSmsService;
import com.iqg.enplan.settings.configuration.service.TwilioWhatsAppService;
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
class TwilioNotificationControllerTest {

    @Mock
    private SmsGatewayCredentialsRepository credentialsRepository;

    @Mock
    private WhatsAppGatewayCredentialsRepository whatsAppCredentialsRepository;

    @Mock
    private TwilioSmsService twilioSmsService;

    @Mock
    private TwilioWhatsAppService twilioWhatsAppService;

    @InjectMocks
    private TwilioNotificationController controller;

    private TwilioCredentialsDto twilioDto;
    private WhatsAppCredentialsDto whatsAppDto;
    private SmsGatewayCredentials smsCredentials;
    private WhatsAppGatewayCredentials whatsAppCredentials;

    @BeforeEach
    void setUp() {
        twilioDto = new TwilioCredentialsDto();
        twilioDto.setAccountSid("AC123");
        twilioDto.setAuthToken("token123");
        twilioDto.setPhoneNumber("+1234567890");

        whatsAppDto = new WhatsAppCredentialsDto();
        whatsAppDto.setAccountSid("AC123");
        whatsAppDto.setAuthToken("token123");
        whatsAppDto.setPhoneNumber("+1234567890");

        smsCredentials = new SmsGatewayCredentials();
        smsCredentials.setId(1L);
        smsCredentials.setGatewayName("Twilio");

        whatsAppCredentials = new WhatsAppGatewayCredentials();
        whatsAppCredentials.setId(1L);
        whatsAppCredentials.setGatewayName("Twilio");
    }

    @Test
    @DisplayName("Test updateTwilioCredentials - Success")
    void updateTwilioCredentials_Success() {
        when(credentialsRepository.findById(1L)).thenReturn(Optional.of(smsCredentials));
        when(credentialsRepository.save(any(SmsGatewayCredentials.class))).thenReturn(smsCredentials);
        TwilioCredentialsDto dto = new TwilioCredentialsDto();
        dto.setAccountSid("AC123");
        dto.setAuthToken("token123");
        dto.setPhoneNumber("+1234567890");
        ResponseEntity<Map<String, Object>> response = controller.updateTwilioCredentials(1L, dto);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get("success"));
    }

    @Test
    @DisplayName("Test updateTwilioCredentials - Not Found")
    void updateTwilioCredentials_NotFound() {
        when(credentialsRepository.findById(2L)).thenReturn(Optional.empty());
        TwilioCredentialsDto dto = new TwilioCredentialsDto();
        ResponseEntity<Map<String, Object>> response = controller.updateTwilioCredentials(2L, dto);
        assertEquals(HttpStatus.NOT_FOUND, response.getStatusCode());
    }

    @Test
    @DisplayName("Test deleteTwilioCredentials - Success")
    void deleteTwilioCredentials_Success() {
        when(credentialsRepository.findById(1L)).thenReturn(Optional.of(smsCredentials));
        ResponseEntity<Map<String, Object>> response = controller.deleteTwilioCredentials(1L);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get("success"));
        verify(credentialsRepository).delete(any(SmsGatewayCredentials.class));
    }

    @Test
    @DisplayName("Test deleteTwilioCredentials - Not Found")
    void deleteTwilioCredentials_NotFound() {
        when(credentialsRepository.findById(2L)).thenReturn(Optional.empty());
        ResponseEntity<Map<String, Object>> response = controller.deleteTwilioCredentials(2L);
        assertEquals(HttpStatus.NOT_FOUND, response.getStatusCode());
    }

    @Test
    @DisplayName("Test validateTwilioCredentials - Success")
    void validateTwilioCredentials_Success() {
        when(twilioSmsService.validateCredentials(anyString(), anyString(), anyString())).thenReturn(true);
        TwilioCredentialsDto dto = new TwilioCredentialsDto();
        dto.setAccountSid("AC123");
        dto.setAuthToken("token123");
        dto.setPhoneNumber("+1234567890");
        ResponseEntity<Map<String, Object>> response = controller.validateTwilioCredentials(dto);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertTrue((Boolean) response.getBody().get("success"));
    }

    @Test
    @DisplayName("Test sendTestSms - Success")
    void sendTestSms_Success() {
        when(twilioSmsService.sendSms(anyString(), anyString())).thenReturn("SMTEST123");
        ResponseEntity<Map<String, Object>> response = controller.sendTestSms("+1234567890");
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get("success"));
        assertEquals("SMTEST123", response.getBody().get("messageSid"));
    }

    @Test
    @DisplayName("Test saveWhatsAppCredentials - Update Existing")
    void saveWhatsAppCredentials_UpdateExisting() {
        when(whatsAppCredentialsRepository.findByGatewayName("Twilio")).thenReturn(Optional.of(whatsAppCredentials));
        when(whatsAppCredentialsRepository.save(any(WhatsAppGatewayCredentials.class))).thenReturn(whatsAppCredentials);
        ResponseEntity<Map<String, Object>> response = controller.saveWhatsAppCredentials(whatsAppDto);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get("success"));
    }

    @Test
    @DisplayName("Test updateWhatsAppCredentials - Success")
    void updateWhatsAppCredentials_Success() {
        when(whatsAppCredentialsRepository.findById(1L)).thenReturn(Optional.of(whatsAppCredentials));
        when(whatsAppCredentialsRepository.save(any(WhatsAppGatewayCredentials.class))).thenReturn(whatsAppCredentials);
        WhatsAppCredentialsDto dto = new WhatsAppCredentialsDto();
        dto.setAccountSid("AC123");
        dto.setAuthToken("token123");
        dto.setPhoneNumber("+1234567890");
        ResponseEntity<Map<String, Object>> response = controller.updateWhatsAppCredentials(1L, dto);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get("success"));
    }

    @Test
    @DisplayName("Test updateWhatsAppCredentials - Not Found")
    void updateWhatsAppCredentials_NotFound() {
        when(whatsAppCredentialsRepository.findById(2L)).thenReturn(Optional.empty());
        WhatsAppCredentialsDto dto = new WhatsAppCredentialsDto();
        ResponseEntity<Map<String, Object>> response = controller.updateWhatsAppCredentials(2L, dto);
        assertEquals(HttpStatus.NOT_FOUND, response.getStatusCode());
    }

    @Test
    @DisplayName("Test deleteWhatsAppCredentials - Success")
    void deleteWhatsAppCredentials_Success() {
        when(whatsAppCredentialsRepository.findById(1L)).thenReturn(Optional.of(whatsAppCredentials));
        ResponseEntity<Map<String, Object>> response = controller.deleteWhatsAppCredentials(1L);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get("success"));
        verify(whatsAppCredentialsRepository).delete(any(WhatsAppGatewayCredentials.class));
    }

    @Test
    @DisplayName("Test deleteWhatsAppCredentials - Not Found")
    void deleteWhatsAppCredentials_NotFound() {
        when(whatsAppCredentialsRepository.findById(2L)).thenReturn(Optional.empty());
        ResponseEntity<Map<String, Object>> response = controller.deleteWhatsAppCredentials(2L);
        assertEquals(HttpStatus.NOT_FOUND, response.getStatusCode());
    }

    @Test
    @DisplayName("Test validateWhatsAppCredentials - Success")
    void validateWhatsAppCredentials_Success() {
        when(twilioSmsService.validateCredentials(anyString(), anyString(), anyString())).thenReturn(true);
        WhatsAppCredentialsDto dto = new WhatsAppCredentialsDto();
        dto.setAccountSid("AC123");
        dto.setAuthToken("token123");
        dto.setPhoneNumber("+1234567890");
        ResponseEntity<Map<String, Object>> response = controller.validateWhatsAppCredentials(dto);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertTrue((Boolean) response.getBody().get("success"));
    }

    @Test
    @DisplayName("Test sendTestWhatsApp - Success")
    void sendTestWhatsApp_Success() {
        when(twilioWhatsAppService.sendWhatsApp(anyString(), anyString())).thenReturn("WHTEST123");
        ResponseEntity<Map<String, Object>> response = controller.sendTestWhatsApp("+1234567890");
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get("success"));
        assertEquals("WHTEST123", response.getBody().get("messageSid"));
    }

    @Test
    @DisplayName("Test validateWhatsAppConfiguration - Success")
    void validateWhatsAppConfiguration_Success() {
        when(twilioWhatsAppService.validateWhatsAppConfiguration()).thenReturn(new HashMap<>());
        ResponseEntity<Map<String, Object>> response = controller.validateWhatsAppConfiguration();
        assertEquals(HttpStatus.OK, response.getStatusCode());
    }

    @Test
    @DisplayName("Test getOptInInstructions - Success")
    void getOptInInstructions_Success() {
        when(twilioWhatsAppService.getOptInInstructions()).thenReturn(new HashMap<>());
        ResponseEntity<Map<String, Object>> response = controller.getOptInInstructions();
        assertEquals(HttpStatus.OK, response.getStatusCode());
    }

    @Test
    @DisplayName("Test checkMessageStatus - Success")
    void checkMessageStatus_Success() {
        when(twilioWhatsAppService.checkMessageStatus(anyString())).thenReturn(new HashMap<>());
        ResponseEntity<Map<String, Object>> response = controller.checkMessageStatus("MSG123");
        assertEquals(HttpStatus.OK, response.getStatusCode());
    }

    @Test
    @DisplayName("Test saveTwilioCredentials - Success")
    void saveTwilioCredentials_Success() {
        // Arrange
        when(credentialsRepository.findByGatewayName("Twilio")).thenReturn(Optional.empty());
        when(credentialsRepository.save(any(SmsGatewayCredentials.class))).thenReturn(smsCredentials);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.saveTwilioCredentials(twilioDto);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get("success"));
        verify(credentialsRepository).save(any(SmsGatewayCredentials.class));
    }

    @Test
    @DisplayName("Test saveTwilioCredentials - Update Existing")
    void saveTwilioCredentials_UpdateExisting() {
        // Arrange
        when(credentialsRepository.findByGatewayName("Twilio")).thenReturn(Optional.of(smsCredentials));
        when(credentialsRepository.save(any(SmsGatewayCredentials.class))).thenReturn(smsCredentials);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.saveTwilioCredentials(twilioDto);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get("success"));
        verify(credentialsRepository).save(any(SmsGatewayCredentials.class));
    }

    @Test
    @DisplayName("Test getAllTwilioCredentials - Success")
    void getAllTwilioCredentials_Success() {
        // Arrange
        List<SmsGatewayCredentials> credentialsList = Arrays.asList(smsCredentials);
        when(credentialsRepository.findAll()).thenReturn(credentialsList);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.getAllTwilioCredentials();

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get("success"));
    }

    @Test
    @DisplayName("Test getActiveTwilioCredentials - Success")
    void getActiveTwilioCredentials_Success() {
        // Arrange
        when(credentialsRepository.findByGatewayNameAndIsActiveTrue("Twilio"))
            .thenReturn(Optional.of(smsCredentials));

        // Act
        ResponseEntity<Map<String, Object>> response = controller.getActiveTwilioCredentials();

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get("success"));
    }

    @Test
    @DisplayName("Test getTwilioCredentialsById - Success")
    void getTwilioCredentialsById_Success() {
        // Arrange
        when(credentialsRepository.findById(1L)).thenReturn(Optional.of(smsCredentials));

        // Act
        ResponseEntity<Map<String, Object>> response = controller.getTwilioCredentialsById(1L);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get("success"));
    }

    @Test
    @DisplayName("Test sendSmsNotification - Success")
    void sendSmsNotification_Success() {
        // Arrange
        SendSmsRequest request = new SendSmsRequest();
        request.setPhoneNumber("+1234567890");
        request.setMessage("Test message");
        
        when(twilioSmsService.sendSms(anyString(), anyString())).thenReturn("SM123456");

        // Act
        ResponseEntity<Map<String, Object>> response = controller.sendSmsNotification(request);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get("success"));
    }

    @Test
    @DisplayName("Test saveWhatsAppCredentials - Success")
    void saveWhatsAppCredentials_Success() {
        // Arrange
        when(whatsAppCredentialsRepository.findByGatewayName("Twilio")).thenReturn(Optional.empty());
        when(whatsAppCredentialsRepository.save(any(WhatsAppGatewayCredentials.class))).thenReturn(whatsAppCredentials);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.saveWhatsAppCredentials(whatsAppDto);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get("success"));
    }

    @Test
    @DisplayName("Test sendWhatsAppNotification - Success")
    void sendWhatsAppNotification_Success() {
        // Arrange
        SendWhatsAppRequest request = new SendWhatsAppRequest();
        request.setPhoneNumber("+1234567890");
        request.setMessage("Test message");
        
        when(twilioWhatsAppService.sendWhatsApp(anyString(), anyString())).thenReturn("WH123456");
        when(twilioWhatsAppService.validateWhatsAppConfiguration()).thenReturn(new HashMap<>());

        // Act
        ResponseEntity<Map<String, Object>> response = controller.sendWhatsAppNotification(request);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get("success"));
    }
}

