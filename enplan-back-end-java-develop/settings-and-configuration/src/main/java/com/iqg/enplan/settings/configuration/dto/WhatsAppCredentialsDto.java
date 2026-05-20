package com.iqg.enplan.settings.configuration.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class WhatsAppCredentialsDto {
    @NotBlank(message = "Account SID is required")
    private String accountSid;
    
    @NotBlank(message = "Auth Token is required")
    private String authToken;
    
    @NotBlank(message = "Phone Number is required")
    private String phoneNumber; // WhatsApp-enabled phone number in E.164 format
}

