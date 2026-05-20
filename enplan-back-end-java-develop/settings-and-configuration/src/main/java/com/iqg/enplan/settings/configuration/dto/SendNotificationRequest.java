package com.iqg.enplan.settings.configuration.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * DTO for sending notifications to channels
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@SuppressWarnings("java:S1068") // DTO fields may be used by clients; keep for serialization/back-compat
public class SendNotificationRequest {
    
    @NotBlank(message = "Message is required")
    @Size(max = 5000, message = "Message must not exceed 5000 characters")
    private String message;
    
    private String provider; // Optional: if not provided, uses active config
    
    private String channelId; // Optional: for Slack, overrides default channel
    private String channelName; // Optional: for Teams, overrides default channel
}

