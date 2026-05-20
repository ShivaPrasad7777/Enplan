package com.iqg.enplan.settings.configuration.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class SendWhatsAppRequest {
    @NotBlank(message = "Phone number is required")
    @Pattern(regexp = "^\\+[1-9]\\d{1,14}$", message = "Phone number must be in E.164 format (e.g., +1234567890, +919703790514). Must start with + followed by 1-15 digits.")
    private String phoneNumber; // Recipient phone number in E.164 format (e.g., +1234567890)
    
    @NotBlank(message = "Message text is required")
    private String message; // WhatsApp message text to send
}

