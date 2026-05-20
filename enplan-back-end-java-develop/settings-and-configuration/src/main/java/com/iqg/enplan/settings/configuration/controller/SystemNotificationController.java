package com.iqg.enplan.settings.configuration.controller;

import com.iqg.enplan.settings.configuration.dto.SystemNotificationSettingsDto;
import com.iqg.enplan.settings.configuration.model.SystemNotificationSettings;
import com.iqg.enplan.settings.configuration.service.SystemNotificationSettingsService;
import com.iqg.enplan.settings.configuration.util.TimeFormatConverter;
import jakarta.validation.Valid;
import lombok.extern.slf4j.Slf4j;
import com.iqg.enplan.settings.configuration.controller.ControllerConstants;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

/**
 * REST Controller for System Notification Settings
 */
@Slf4j
@RestController
@RequestMapping("/api/system-notification")
public class SystemNotificationController {
    
    private final SystemNotificationSettingsService settingsService;
    
    public SystemNotificationController(SystemNotificationSettingsService settingsService) {
        this.settingsService = settingsService;
    }
    
    /**
     * Create or update system notification settings
     * POST /api/system-notification/settings
     */
    @PostMapping("/settings")
    public ResponseEntity<Map<String, Object>> saveSettings(
            @Valid @RequestBody SystemNotificationSettingsDto dto) {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            // Validate frequency option
            if (!isValidFrequencyOption(dto.getFrequencyOption())) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(BaseControllerUtil.buildErrorResponse(
                        ControllerConstants.ERROR_VALIDATION,
                        "Invalid frequency option. Must be one of: Instant, Hourly, Daily, Weekly, Monthly"));
            }
            
            SystemNotificationSettings settings = settingsService.saveOrUpdate(dto);
            
            return ResponseEntity.ok(BaseControllerUtil.buildSuccessResponse(
                "System notification settings saved successfully", convertToResponseMap(settings)));
        }, "saving system notification settings");
    }
    
    /**
     * Update system notification settings
     * PUT /api/system-notification/settings
     */
    @PutMapping("/settings")
    public ResponseEntity<Map<String, Object>> updateSettings(
            @Valid @RequestBody SystemNotificationSettingsDto dto) {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            // Validate frequency option
            if (!isValidFrequencyOption(dto.getFrequencyOption())) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(BaseControllerUtil.buildErrorResponse(
                        ControllerConstants.ERROR_VALIDATION,
                        "Invalid frequency option. Must be one of: Instant, Hourly, Daily, Weekly, Monthly"));
            }
            
            SystemNotificationSettings settings = settingsService.saveOrUpdate(dto);
            
            return ResponseEntity.ok(BaseControllerUtil.buildSuccessResponse(
                "System notification settings updated successfully", convertToResponseMap(settings)));
        }, "updating system notification settings");
    }
    
    /**
     * Get current system notification settings
     * GET /api/system-notification/settings
     */
    @GetMapping("/settings")
    public ResponseEntity<Map<String, Object>> getSettings() {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            Optional<SystemNotificationSettings> settingsOpt = settingsService.getSettings();
            
            if (settingsOpt.isPresent()) {
                return ResponseEntity.ok(BaseControllerUtil.buildSuccessResponse(
                    "Settings retrieved successfully", convertToResponseMap(settingsOpt.get())));
            } else {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(BaseControllerUtil.buildNotFoundResponse("System notification settings not found"));
            }
        }, "retrieving system notification settings");
    }
    
    /**
     * Delete system notification settings
     * DELETE /api/system-notification/settings/{id}
     */
    @DeleteMapping("/settings/{id}")
    public ResponseEntity<Map<String, Object>> deleteSettings(@PathVariable Long id) {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            settingsService.deleteSettings(id);
            
            return ResponseEntity.ok(BaseControllerUtil.buildSuccessResponse(
                "System notification settings deleted successfully"));
        }, "deleting system notification settings");
    }
    
    /**
     * Validate frequency option
     */
    private boolean isValidFrequencyOption(String frequencyOption) {
        if (frequencyOption == null) {
            return false;
        }
        String normalized = frequencyOption.trim();
        return normalized.equalsIgnoreCase("Instant") ||
               normalized.equalsIgnoreCase("Hourly") ||
               normalized.equalsIgnoreCase("Daily") ||
               normalized.equalsIgnoreCase("Weekly") ||
               normalized.equalsIgnoreCase("Monthly");
    }
    
    /**
     * Convert entity to response map
     */
    private Map<String, Object> convertToResponseMap(SystemNotificationSettings settings) {
        Map<String, Object> data = new HashMap<>();
        data.put("id", settings.getId());
        data.put("frequencyOption", settings.getFrequencyOption());
        data.put("enablePushNotification", settings.getEnablePushNotification());
        // Convert LocalTime to 12-hour format (e.g., "10:00:00 AM")
        data.put("timeOfDelivery", TimeFormatConverter.formatTo12Hour(settings.getTimeOfDelivery()));
        data.put("daysOfDelivery", settings.getDaysOfDelivery());
        data.put("createdAt", settings.getCreatedAt());
        data.put("updatedAt", settings.getUpdatedAt());
        return data;
    }
}

