package com.iqg.enplan.settings.configuration.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@SuppressWarnings("java:S1068") // DTO fields retained for configuration serialization and tests
public class TwoFactorAuthConfigDto {
    private Long id;
    
    @NotBlank(message = "authenticationMethod is required")
    private String authenticationMethod; // SMS, Email, Authenticator App
    
    private Integer retryLimit;
    private Integer otpExpiryTime; // seconds

    private SmsDetailsDto smsDetails;
    private EmailDetailsDto emailDetails;
    private AuthenticatorDetailsDto authenticatorDetails;
}
