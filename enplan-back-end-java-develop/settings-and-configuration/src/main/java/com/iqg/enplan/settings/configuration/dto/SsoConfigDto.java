package com.iqg.enplan.settings.configuration.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@SuppressWarnings("java:S1068") // DTO fields kept for configuration serialization/back-compat
public class SsoConfigDto {
    private Long configId;
    private Long providerId;
    private String clientId;
    private String clientSecret;
    private String idpUrl;
    private String certificate;
    private String redirectUrl;
    private String tenantId;
    private String authProtocol;


}
