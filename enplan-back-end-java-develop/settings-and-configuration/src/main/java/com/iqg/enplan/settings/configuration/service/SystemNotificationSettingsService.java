package com.iqg.enplan.settings.configuration.service;

import com.iqg.enplan.settings.configuration.dto.SystemNotificationSettingsDto;
import com.iqg.enplan.settings.configuration.model.SystemNotificationSettings;
import com.iqg.enplan.settings.configuration.repository.SystemNotificationSettingsRepository;
import com.iqg.enplan.settings.configuration.util.TimeFormatConverter;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

/**
 * Service for managing System Notification Settings
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class SystemNotificationSettingsService {
    
    private final SystemNotificationSettingsRepository repository;
    
    /**
     * Save or update system notification settings
     * Since there's typically only one settings record, this will update if exists, otherwise create
     */
    @Transactional
    public SystemNotificationSettings saveOrUpdate(SystemNotificationSettingsDto dto) {
        log.info("Saving system notification settings. Frequency: {}, Push Notification: {}", 
            dto.getFrequencyOption(), dto.getEnablePushNotification());
        
        // Check if settings already exist
        Optional<SystemNotificationSettings> existingOpt = repository.findFirstByOrderByIdAsc();
        
        SystemNotificationSettings settings;
        if (existingOpt.isPresent()) {
            settings = existingOpt.get();
            log.info("Updating existing notification settings with ID: {}", settings.getId());
        } else {
            settings = new SystemNotificationSettings();
            log.info("Creating new notification settings");
        }
        
        // Update fields
        settings.setFrequencyOption(dto.getFrequencyOption());
        settings.setEnablePushNotification(dto.getEnablePushNotification());
        
        // Convert 12-hour format string to LocalTime
        if (dto.getTimeOfDelivery() != null && !dto.getTimeOfDelivery().trim().isEmpty()) {
            try {
                settings.setTimeOfDelivery(TimeFormatConverter.parse12HourFormat(dto.getTimeOfDelivery()));
            } catch (IllegalArgumentException e) {
                log.error("Invalid time format: {}", dto.getTimeOfDelivery(), e);
                throw new IllegalArgumentException("Invalid time format. Expected format: '10:00:00 AM' or '10:00 AM'. Got: " + dto.getTimeOfDelivery());
            }
        } else {
            settings.setTimeOfDelivery(null);
        }
        
        settings.setDaysOfDelivery(dto.getDaysOfDelivery());
        
        return repository.save(settings);
    }
    
    /**
     * Get current system notification settings
     */
    public Optional<SystemNotificationSettings> getSettings() {
        return repository.findFirstByOrderByIdAsc();
    }
    
    /**
     * Delete system notification settings
     */
    @Transactional
    public void deleteSettings(Long id) {
        if (repository.existsById(id)) {
            repository.deleteById(id);
            log.info("Deleted notification settings with ID: {}", id);
        } else {
            log.warn("Attempted to delete non-existent notification settings with ID: {}", id);
            throw new IllegalArgumentException("Notification settings not found with ID: " + id);
        }
    }
}

