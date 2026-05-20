package com.iqg.enplan.settings.configuration.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@SuppressWarnings("java:S1068") // DTO fields may be used by Jackson/clients; keeping for serialization/back-compat
public class AuthenticatorAppConfigDto {
    private Long configId;
    private Long providerId;
    private String clientId;
    private String clientSecret;
    private String idpUrl;
    private String redirectUrl;
    private String tenantId;
    private String authProtocol;
    private String userEmail;
}

