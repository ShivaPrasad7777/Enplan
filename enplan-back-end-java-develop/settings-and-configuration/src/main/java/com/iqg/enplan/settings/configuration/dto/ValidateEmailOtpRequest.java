package com.iqg.enplan.settings.configuration.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ValidateEmailOtpRequest {
    @NotBlank(message = "Email address is required")
    @Email(message = "Email address must be valid")
    private String emailAddress;
    
    @NotBlank(message = "OTP code is required")
    @jakarta.validation.constraints.Pattern(regexp = "^\\d{6}$", message = "OTP code must be 6 digits")
    private String otpCode;
}

