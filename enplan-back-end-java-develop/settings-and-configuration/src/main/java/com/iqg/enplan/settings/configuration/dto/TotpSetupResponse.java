package com.iqg.enplan.settings.configuration.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import com.fasterxml.jackson.annotation.JsonProperty;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@SuppressWarnings("unused")
public class TotpSetupResponse {
    @JsonProperty("success")
    private Boolean success;

    @JsonProperty("message")
    private String message;

    @JsonProperty("secret")
    private String secret; // Base32 encoded secret

    @JsonProperty("qrCodeUrl")
    private String qrCodeUrl; // otpauth:// URL for QR code generation

    @JsonProperty("qrCodeImageUrl")
    private String qrCodeImageUrl; // HTTP URL to view QR code image (clickable)

    @JsonProperty("qrCodeBase64")
    private String qrCodeBase64; // Base64 encoded QR code image (optional)
}

