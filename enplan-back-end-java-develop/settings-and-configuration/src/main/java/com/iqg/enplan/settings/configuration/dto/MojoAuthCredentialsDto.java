package com.iqg.enplan.settings.configuration.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class MojoAuthCredentialsDto {
    @NotBlank(message = "Client ID (API Key) is required")
    private String clientId; // MojoAuth Client ID acts as API Key

    @NotBlank(message = "IdP URL is required")
    private String idpUrl; // MojoAuth IdP URL (e.g., https://enplan-7206ac.auth.mojoauth.com/.well-known/openid-configuration)
                          // Required: Used to extract base URL for MojoAuth API endpoints
}

