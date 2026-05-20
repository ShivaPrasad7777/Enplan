package com.iqg.enplan.settings.configuration.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class NexmoCredentialsDto {
    @NotBlank(message = "API Key is required")
    private String apiKey; // Vonage API Key
    
    @NotBlank(message = "API Secret is required")
    private String apiSecret; // Vonage API Secret
    
    @NotBlank(message = "Brand Name is required")
    @Pattern(regexp = "^[A-Za-z0-9]{1,11}$", message = "Brand Name must be 1-11 alphanumeric characters")
    private String brandName; // Vonage Brand Name (Sender ID) - max 11 characters, alphanumeric (will be converted to uppercase)
}

