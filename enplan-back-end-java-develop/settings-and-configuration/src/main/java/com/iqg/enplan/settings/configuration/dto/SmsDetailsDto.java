package com.iqg.enplan.settings.configuration.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@SuppressWarnings("java:S1068") // Kept for configuration serialization/back-compat
public class SmsDetailsDto {
    private String smsGateway; // Twilio, Nexmo, MessageBird
}

