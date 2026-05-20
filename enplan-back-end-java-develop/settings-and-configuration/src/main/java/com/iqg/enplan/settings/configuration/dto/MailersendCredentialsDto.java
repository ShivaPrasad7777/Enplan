package com.iqg.enplan.settings.configuration.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * DTO for Mailersend email gateway credentials.
 * Mailersend requires:
 * - API Token (stored in clientId field)
 * - From Email (sender email address, optional - can use trial domain for free tier)
 * - Test Email (optional, for validation testing)
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@SuppressWarnings("java:S1068") // Fields used for serialization / configuration UI
public class MailersendCredentialsDto {
    @NotBlank(message = "API Token is required")
    private String apiToken; // Mailersend API Token (will be stored in clientId field)

    @NotBlank(message = "From email is required. Please provide your specific trial domain email (e.g., noreply@test-xxxxx.mlsender.net)")
    @Email(message = "From email must be a valid email address")
    private String fromEmail; // Sender email address (REQUIRED - must use your specific trial domain, will be stored in idpUrl field)

    private String testEmail; // Optional: Test recipient email for validation (not validated, defaults to test@example.com if not provided)
}

