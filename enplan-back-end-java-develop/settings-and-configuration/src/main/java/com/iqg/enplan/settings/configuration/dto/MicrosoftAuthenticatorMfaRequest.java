package com.iqg.enplan.settings.configuration.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Request DTO for Microsoft Authenticator MFA operations
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@SuppressWarnings("java:S1068") // Request DTO fields kept for API/back-compat
public class MicrosoftAuthenticatorMfaRequest {
    
    @NotBlank(message = "User email is required")
    @Email(message = "Invalid email format")
    private String userEmail;
    
    private String sessionId; // Optional session ID for tracking
}


