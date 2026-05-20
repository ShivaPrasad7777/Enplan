package com.iqg.enplan.settings.configuration.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@SuppressWarnings("java:S1068") // DTO used in configuration APIs and tests; keep fields for serialization
public class EmailDetailsDto {
    private String emailSubject;
    private String emailBody;
}
