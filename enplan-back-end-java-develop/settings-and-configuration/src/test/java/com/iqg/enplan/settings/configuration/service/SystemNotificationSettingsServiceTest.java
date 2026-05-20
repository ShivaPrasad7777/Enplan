package com.iqg.enplan.settings.configuration.service;

import com.iqg.enplan.settings.configuration.dto.SystemNotificationSettingsDto;
import com.iqg.enplan.settings.configuration.model.SystemNotificationSettings;
import com.iqg.enplan.settings.configuration.repository.SystemNotificationSettingsRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("SystemNotificationSettingsService Tests")
class SystemNotificationSettingsServiceTest {

    @Mock
    private SystemNotificationSettingsRepository repository;

    @InjectMocks
    private SystemNotificationSettingsService service;

    private SystemNotificationSettingsDto sampleDto;
    private SystemNotificationSettings existingSettings;

    @BeforeEach
    void setUp() {
        sampleDto = new SystemNotificationSettingsDto();
        sampleDto.setFrequencyOption("Daily");
        sampleDto.setEnablePushNotification(true);
        sampleDto.setTimeOfDelivery("10:00:00 AM");
        sampleDto.setDaysOfDelivery(Arrays.asList("Monday", "Tuesday", "Wednesday"));

        existingSettings = new SystemNotificationSettings();
        existingSettings.setId(1L);
        existingSettings.setFrequencyOption("Hourly");
        existingSettings.setEnablePushNotification(false);
        existingSettings.setTimeOfDelivery(LocalTime.of(9, 0, 0));
        existingSettings.setDaysOfDelivery(Arrays.asList("Monday"));
        existingSettings.setCreatedAt(LocalDateTime.now().minusDays(1));
        existingSettings.setUpdatedAt(LocalDateTime.now().minusDays(1));
    }

    @Test
    @DisplayName("Should create new settings when none exist")
    void testSaveOrUpdate_CreateNew() {
        when(repository.findFirstByOrderByIdAsc()).thenReturn(Optional.empty());
        when(repository.save(any(SystemNotificationSettings.class))).thenAnswer(invocation -> {
            SystemNotificationSettings settings = invocation.getArgument(0);
            settings.setId(1L);
            settings.setCreatedAt(LocalDateTime.now());
            settings.setUpdatedAt(LocalDateTime.now());
            return settings;
        });

        SystemNotificationSettings result = service.saveOrUpdate(sampleDto);

        assertNotNull(result);
        assertEquals("Daily", result.getFrequencyOption());
        assertTrue(result.getEnablePushNotification());
        assertEquals(LocalTime.of(10, 0, 0), result.getTimeOfDelivery());
        assertEquals(Arrays.asList("Monday", "Tuesday", "Wednesday"), result.getDaysOfDelivery());
        
        verify(repository, times(1)).findFirstByOrderByIdAsc();
        verify(repository, times(1)).save(any(SystemNotificationSettings.class));
    }

    @Test
    @DisplayName("Should update existing settings")
    void testSaveOrUpdate_UpdateExisting() {
        when(repository.findFirstByOrderByIdAsc()).thenReturn(Optional.of(existingSettings));
        when(repository.save(any(SystemNotificationSettings.class))).thenAnswer(invocation -> {
            SystemNotificationSettings settings = invocation.getArgument(0);
            settings.setUpdatedAt(LocalDateTime.now());
            return settings;
        });

        SystemNotificationSettings result = service.saveOrUpdate(sampleDto);

        assertNotNull(result);
        assertEquals(1L, result.getId());
        assertEquals("Daily", result.getFrequencyOption());
        assertTrue(result.getEnablePushNotification());
        assertEquals(LocalTime.of(10, 0, 0), result.getTimeOfDelivery());
        assertEquals(Arrays.asList("Monday", "Tuesday", "Wednesday"), result.getDaysOfDelivery());
        
        verify(repository, times(1)).findFirstByOrderByIdAsc();
        verify(repository, times(1)).save(existingSettings);
    }

    @Test
    @DisplayName("Should handle time format without seconds")
    void testSaveOrUpdate_TimeWithoutSeconds() {
        sampleDto.setTimeOfDelivery("10:00 AM");
        when(repository.findFirstByOrderByIdAsc()).thenReturn(Optional.empty());
        when(repository.save(any(SystemNotificationSettings.class))).thenAnswer(invocation -> {
            SystemNotificationSettings settings = invocation.getArgument(0);
            settings.setId(1L);
            return settings;
        });

        SystemNotificationSettings result = service.saveOrUpdate(sampleDto);

        assertNotNull(result);
        assertEquals(LocalTime.of(10, 0, 0), result.getTimeOfDelivery());
    }

    @Test
    @DisplayName("Should handle single digit hour time format")
    void testSaveOrUpdate_SingleDigitHour() {
        sampleDto.setTimeOfDelivery("9:00:00 AM");
        when(repository.findFirstByOrderByIdAsc()).thenReturn(Optional.empty());
        when(repository.save(any(SystemNotificationSettings.class))).thenAnswer(invocation -> {
            SystemNotificationSettings settings = invocation.getArgument(0);
            settings.setId(1L);
            return settings;
        });

        SystemNotificationSettings result = service.saveOrUpdate(sampleDto);

        assertNotNull(result);
        assertEquals(LocalTime.of(9, 0, 0), result.getTimeOfDelivery());
    }

    @Test
    @DisplayName("Should handle PM time format")
    void testSaveOrUpdate_PMTime() {
        sampleDto.setTimeOfDelivery("02:30:00 PM");
        when(repository.findFirstByOrderByIdAsc()).thenReturn(Optional.empty());
        when(repository.save(any(SystemNotificationSettings.class))).thenAnswer(invocation -> {
            SystemNotificationSettings settings = invocation.getArgument(0);
            settings.setId(1L);
            return settings;
        });

        SystemNotificationSettings result = service.saveOrUpdate(sampleDto);

        assertNotNull(result);
        assertEquals(LocalTime.of(14, 30, 0), result.getTimeOfDelivery());
    }

    @Test
    @DisplayName("Should throw exception for invalid time format")
    void testSaveOrUpdate_InvalidTimeFormat() {
        sampleDto.setTimeOfDelivery("invalid-time");
        when(repository.findFirstByOrderByIdAsc()).thenReturn(Optional.empty());

        assertThrows(RuntimeException.class, () -> service.saveOrUpdate(sampleDto));
        
        verify(repository, never()).save(any());
    }

    @Test
    @DisplayName("Should handle null time of delivery")
    void testSaveOrUpdate_NullTimeOfDelivery() {
        sampleDto.setTimeOfDelivery(null);
        when(repository.findFirstByOrderByIdAsc()).thenReturn(Optional.empty());
        when(repository.save(any(SystemNotificationSettings.class))).thenAnswer(invocation -> {
            SystemNotificationSettings settings = invocation.getArgument(0);
            settings.setId(1L);
            return settings;
        });

        SystemNotificationSettings result = service.saveOrUpdate(sampleDto);

        assertNotNull(result);
        assertNull(result.getTimeOfDelivery());
    }

    @Test
    @DisplayName("Should handle empty time of delivery")
    void testSaveOrUpdate_EmptyTimeOfDelivery() {
        sampleDto.setTimeOfDelivery("   ");
        when(repository.findFirstByOrderByIdAsc()).thenReturn(Optional.empty());
        when(repository.save(any(SystemNotificationSettings.class))).thenAnswer(invocation -> {
            SystemNotificationSettings settings = invocation.getArgument(0);
            settings.setId(1L);
            return settings;
        });

        SystemNotificationSettings result = service.saveOrUpdate(sampleDto);

        assertNotNull(result);
        assertNull(result.getTimeOfDelivery());
    }

    @Test
    @DisplayName("Should handle Select All days")
    void testSaveOrUpdate_SelectAllDays() {
        sampleDto.setDaysOfDelivery(Arrays.asList("Select All"));
        when(repository.findFirstByOrderByIdAsc()).thenReturn(Optional.empty());
        when(repository.save(any(SystemNotificationSettings.class))).thenAnswer(invocation -> {
            SystemNotificationSettings settings = invocation.getArgument(0);
            settings.setId(1L);
            return settings;
        });

        SystemNotificationSettings result = service.saveOrUpdate(sampleDto);

        assertNotNull(result);
        assertEquals(Arrays.asList("Select All"), result.getDaysOfDelivery());
    }

    @Test
    @DisplayName("Should get settings successfully")
    void testGetSettings_Success() {
        when(repository.findFirstByOrderByIdAsc()).thenReturn(Optional.of(existingSettings));

        Optional<SystemNotificationSettings> result = service.getSettings();

        assertTrue(result.isPresent());
        assertEquals(existingSettings, result.get());
        
        verify(repository, times(1)).findFirstByOrderByIdAsc();
    }

    @Test
    @DisplayName("Should return empty when no settings exist")
    void testGetSettings_NotFound() {
        when(repository.findFirstByOrderByIdAsc()).thenReturn(Optional.empty());

        Optional<SystemNotificationSettings> result = service.getSettings();

        assertFalse(result.isPresent());
        
        verify(repository, times(1)).findFirstByOrderByIdAsc();
    }

    @Test
    @DisplayName("Should delete settings successfully")
    void testDeleteSettings_Success() {
        when(repository.existsById(1L)).thenReturn(true);
        doNothing().when(repository).deleteById(1L);

        service.deleteSettings(1L);

        verify(repository, times(1)).existsById(1L);
        verify(repository, times(1)).deleteById(1L);
    }

    @Test
    @DisplayName("Should throw exception when deleting non-existent settings")
    void testDeleteSettings_NotFound() {
        when(repository.existsById(1L)).thenReturn(false);

        assertThrows(RuntimeException.class, () -> service.deleteSettings(1L));
        
        verify(repository, times(1)).existsById(1L);
        verify(repository, never()).deleteById(any());
    }
}

