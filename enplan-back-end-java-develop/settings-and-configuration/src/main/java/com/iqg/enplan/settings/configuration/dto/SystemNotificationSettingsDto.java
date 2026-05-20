package com.iqg.enplan.settings.configuration.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * DTO for System Notification Settings
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@SuppressWarnings("java:S1068") // DTO fields used by tests/serialization; retained for back-compat
public class SystemNotificationSettingsDto {
    
    @NotBlank(message = "Frequency option is required")
    private String frequencyOption; // Instant, Hourly, Daily, Weekly, Monthly
    
    @NotNull(message = "Enable push notification flag is required")
    private Boolean enablePushNotification;
    
    private String timeOfDelivery; // Optional, format: "10:00:00 AM" (12-hour format with AM/PM)
    
    private List<String> daysOfDelivery; // Optional, e.g., ["Monday", "Tuesday", ...] or ["Select All"]
}

