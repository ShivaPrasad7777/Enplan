package com.iqg.enplan.settings.configuration.dto;

import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * DTO for SMTP Configuration
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class SmtpConfigDto {
    
    @NotBlank(message = "Provider is required")
    @Pattern(regexp = "^(Gmail|Outlook)$", message = "Provider must be either 'Gmail' or 'Outlook'")
    private String provider;
    
    @NotBlank(message = "SMTP server is required")
    private String smtpServer;
    
    @NotNull(message = "Port is required")
    @Min(value = 1, message = "Port must be between 1 and 65535")
    @Max(value = 65535, message = "Port must be between 1 and 65535")
    private Integer port;
    
    @NotBlank(message = "Encryption is required")
    @Pattern(regexp = "^(None|SSL/TLS|STARTTLS)$", message = "Encryption must be 'None', 'SSL/TLS', or 'STARTTLS'")
    private String encryption;
    
    @NotBlank(message = "Username is required")
    private String username;
    
    @NotBlank(message = "Password is required")
    private String password;
    
    @NotBlank(message = "From email is required")
    @Email(message = "From email must be a valid email address")
    private String fromEmail;

    // Optional JSON templates for email body and subjects
    @SuppressWarnings("unused")
    private String body;

    // Backwards-compatible constructor (without `body`) used by older tests/code
    public SmtpConfigDto(String provider, String smtpServer, Integer port, String encryption,
                         String username, String password, String fromEmail) {
        this.provider = provider;
        this.smtpServer = smtpServer;
        this.port = port;
        this.encryption = encryption;
        this.username = username;
        this.password = password;
        this.fromEmail = fromEmail;
        this.body = null;
    }
}

