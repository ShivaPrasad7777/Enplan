package com.iqg.enplan.settings.configuration.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class TotpSetupRequest {
    @NotBlank(message = "User ID is required")
    private String userId;
    
    @NotBlank(message = "User email is required")
    @Email(message = "User email must be a valid email address")
    private String userEmail;
}

