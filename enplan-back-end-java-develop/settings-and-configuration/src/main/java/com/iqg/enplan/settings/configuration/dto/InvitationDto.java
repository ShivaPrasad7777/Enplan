package com.iqg.enplan.settings.configuration.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

/**
 * DTO representing an invitation payload that may contain subject and body.
 * Validation: both subject and body must not be blank when provided inside
 * a parent request that is validated.
 */
@Data
public class InvitationDto {
    @NotBlank(message = "subject must not be blank")
    private String subject;

    @NotBlank(message = "body must not be blank")
    private String body;
}
