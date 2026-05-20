package com.iqg.enplan.settings.configuration.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@SuppressWarnings("java:S1068") // DTO fields retained for serialization/back-compat
public class SendOtpRequest {
    @NotBlank(message = "Phone number is required")
    // Relaxed pattern to allow numbers with or without + (will be normalized in controller)
    @Pattern(regexp = "^[+]?[1-9]\\d{6,14}$", message = "Phone number must be in E.164 format (e.g., +919703790514 or 919703790514)")
    private String phoneNumber;
    
    private String sessionId; // Optional: for tracking login sessions
}

