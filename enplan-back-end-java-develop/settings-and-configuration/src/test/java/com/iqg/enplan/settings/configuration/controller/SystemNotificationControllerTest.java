package com.iqg.enplan.settings.configuration.controller;

import com.iqg.enplan.settings.configuration.dto.SystemNotificationSettingsDto;
import com.iqg.enplan.settings.configuration.model.SystemNotificationSettings;
import com.iqg.enplan.settings.configuration.service.SystemNotificationSettingsService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;
import com.iqg.enplan.settings.configuration.controller.ControllerConstants;

@ExtendWith(MockitoExtension.class)
@DisplayName("SystemNotificationController Tests")
class SystemNotificationControllerTest {

    @Mock
    private SystemNotificationSettingsService settingsService;

    @InjectMocks
    private SystemNotificationController controller;

    private SystemNotificationSettingsDto sampleDto;
    private SystemNotificationSettings sampleSettings;

    @BeforeEach
    void setUp() {
        sampleDto = new SystemNotificationSettingsDto();
        sampleDto.setFrequencyOption("Daily");
        sampleDto.setEnablePushNotification(true);
        sampleDto.setTimeOfDelivery("10:00:00 AM");
        sampleDto.setDaysOfDelivery(Arrays.asList("Monday", "Tuesday", "Wednesday"));

        sampleSettings = new SystemNotificationSettings();
        sampleSettings.setId(1L);
        sampleSettings.setFrequencyOption("Daily");
        sampleSettings.setEnablePushNotification(true);
        sampleSettings.setTimeOfDelivery(LocalTime.of(10, 0, 0));
        sampleSettings.setDaysOfDelivery(Arrays.asList("Monday", "Tuesday", "Wednesday"));
        sampleSettings.setCreatedAt(LocalDateTime.now());
        sampleSettings.setUpdatedAt(LocalDateTime.now());
    }

    @Test
    @DisplayName("Should save settings successfully")
    void testSaveSettings_Success() {
        when(settingsService.saveOrUpdate(any(SystemNotificationSettingsDto.class)))
                .thenReturn(sampleSettings);

        ResponseEntity<Map<String, Object>> response = controller.saveSettings(sampleDto);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get(ControllerConstants.KEY_SUCCESS));
        assertEquals("System notification settings saved successfully", response.getBody().get(ControllerConstants.KEY_MESSAGE));
        assertNotNull(response.getBody().get("data"));
        
        verify(settingsService, times(1)).saveOrUpdate(any(SystemNotificationSettingsDto.class));
    }

    @Test
    @DisplayName("Should return bad request for invalid frequency option")
    void testSaveSettings_InvalidFrequency() {
        sampleDto.setFrequencyOption("Invalid");

        ResponseEntity<Map<String, Object>> response = controller.saveSettings(sampleDto);

        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get(ControllerConstants.KEY_SUCCESS));
        assertTrue(response.getBody().get(ControllerConstants.KEY_MESSAGE).toString().contains("Invalid frequency option"));
        
        verify(settingsService, never()).saveOrUpdate(any());
    }

    @Test
    @DisplayName("Should handle invalid time format")
    void testSaveSettings_InvalidTimeFormat() {
        sampleDto.setTimeOfDelivery("invalid-time");
        when(settingsService.saveOrUpdate(any(SystemNotificationSettingsDto.class)))
                .thenThrow(new RuntimeException("Invalid time format"));

        ResponseEntity<Map<String, Object>> response = controller.saveSettings(sampleDto);

        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get("success"));
        
        verify(settingsService, times(1)).saveOrUpdate(any(SystemNotificationSettingsDto.class));
    }

    @Test
    @DisplayName("Should update settings successfully")
    void testUpdateSettings_Success() {
        when(settingsService.saveOrUpdate(any(SystemNotificationSettingsDto.class)))
                .thenReturn(sampleSettings);

        ResponseEntity<Map<String, Object>> response = controller.updateSettings(sampleDto);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get("success"));
        assertEquals("System notification settings updated successfully", response.getBody().get(ControllerConstants.KEY_MESSAGE));
        
        verify(settingsService, times(1)).saveOrUpdate(any(SystemNotificationSettingsDto.class));
    }

    @Test
    @DisplayName("Should get settings successfully")
    void testGetSettings_Success() {
        when(settingsService.getSettings()).thenReturn(Optional.of(sampleSettings));

        ResponseEntity<Map<String, Object>> response = controller.getSettings();

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get(ControllerConstants.KEY_SUCCESS));
        assertNotNull(response.getBody().get(ControllerConstants.KEY_DATA));
        
        verify(settingsService, times(1)).getSettings();
    }

    @Test
    @DisplayName("Should return not found when settings don't exist")
    void testGetSettings_NotFound() {
        when(settingsService.getSettings()).thenReturn(Optional.empty());

        ResponseEntity<Map<String, Object>> response = controller.getSettings();

        assertEquals(HttpStatus.NOT_FOUND, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get("success"));
        assertEquals("System notification settings not found", response.getBody().get(ControllerConstants.KEY_MESSAGE));
        
        verify(settingsService, times(1)).getSettings();
    }

    @Test
    @DisplayName("Should delete settings successfully")
    void testDeleteSettings_Success() {
        doNothing().when(settingsService).deleteSettings(1L);

        ResponseEntity<Map<String, Object>> response = controller.deleteSettings(1L);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get("success"));
        assertEquals("System notification settings deleted successfully", response.getBody().get(ControllerConstants.KEY_MESSAGE));
        
        verify(settingsService, times(1)).deleteSettings(1L);
    }

    @Test
    @DisplayName("Should handle delete error when settings not found")
    void testDeleteSettings_NotFound() {
        doThrow(new RuntimeException("Notification settings not found with ID: 1"))
                .when(settingsService).deleteSettings(1L);

        ResponseEntity<Map<String, Object>> response = controller.deleteSettings(1L);

        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, response.getStatusCode());
        assertFalse((Boolean) response.getBody().get("success"));
        
        verify(settingsService, times(1)).deleteSettings(1L);
    }

    @Test
    @DisplayName("Should accept all valid frequency options")
    void testValidFrequencyOptions() {
        String[] validFrequencies = {"Instant", "Hourly", "Daily", "Weekly", "Monthly"};
        
        for (String frequency : validFrequencies) {
            sampleDto.setFrequencyOption(frequency);
            when(settingsService.saveOrUpdate(any(SystemNotificationSettingsDto.class)))
                    .thenReturn(sampleSettings);

            ResponseEntity<Map<String, Object>> response = controller.saveSettings(sampleDto);

            assertEquals(HttpStatus.OK, response.getStatusCode(), 
                    "Frequency " + frequency + " should be valid");
        }
    }

    @Test
    @DisplayName("Should handle settings with Select All days")
    void testSaveSettings_WithSelectAll() {
        sampleDto.setDaysOfDelivery(Arrays.asList("Select All"));
        when(settingsService.saveOrUpdate(any(SystemNotificationSettingsDto.class)))
                .thenReturn(sampleSettings);

        ResponseEntity<Map<String, Object>> response = controller.saveSettings(sampleDto);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get("success"));
    }

    @Test
    @DisplayName("Should handle settings without time of delivery")
    void testSaveSettings_WithoutTimeOfDelivery() {
        sampleDto.setTimeOfDelivery(null);
        sampleSettings.setTimeOfDelivery(null);
        when(settingsService.saveOrUpdate(any(SystemNotificationSettingsDto.class)))
                .thenReturn(sampleSettings);

        ResponseEntity<Map<String, Object>> response = controller.saveSettings(sampleDto);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get("success"));
    }

    @Test
    @DisplayName("Should handle settings without days of delivery")
    void testSaveSettings_WithoutDaysOfDelivery() {
        sampleDto.setDaysOfDelivery(null);
        sampleSettings.setDaysOfDelivery(null);
        when(settingsService.saveOrUpdate(any(SystemNotificationSettingsDto.class)))
                .thenReturn(sampleSettings);

        ResponseEntity<Map<String, Object>> response = controller.saveSettings(sampleDto);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue((Boolean) response.getBody().get("success"));
    }
}

