package com.iqg.enplan.settings.configuration.dto;

import jakarta.validation.Valid;
import lombok.Data;
import java.util.List;

/**
 * Request DTO that carries SMTP credentials, recipient list and an optional nested email body.
 */
@Data
public class SendEmailRequest {
    @SuppressWarnings("unused")
    private String fromEmail;
    @SuppressWarnings("unused")
    private String password;

    /**
     * The list of recipient email addresses. JSON key: "toEmail"
     */
    @SuppressWarnings("unused")
    private List<String> toEmail;

    @Valid
    private InvitationDto body;
}
