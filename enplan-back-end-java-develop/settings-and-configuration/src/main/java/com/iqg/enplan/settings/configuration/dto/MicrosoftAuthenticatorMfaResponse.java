package com.iqg.enplan.settings.configuration.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.Map;

/**
 * Response DTO for Microsoft Authenticator MFA operations
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@SuppressWarnings("java:S1068") // Response DTO fields retained for serialization and tests
public class MicrosoftAuthenticatorMfaResponse {
    
    private boolean success;
    private String message;
    private String userEmail;
    private boolean hasAuthenticatorRegistered;
    private String status; // "pending", "approved", "denied", "timeout"
    private LocalDateTime initiatedAt;
    private Map<String, Object> additionalInfo;
}


