package com.iqg.enplan.settings.configuration.service;

import com.iqg.enplan.settings.configuration.exception.ChannelIntegrationException;
import com.iqg.enplan.settings.configuration.exception.CredentialValidationException;
import com.iqg.enplan.settings.configuration.model.SmtpConfig;
import com.iqg.enplan.settings.configuration.repository.SmtpConfigRepository;
import jakarta.mail.*;
import jakarta.mail.internet.InternetAddress;
import jakarta.mail.internet.MimeMessage;
import jakarta.mail.internet.MimeBodyPart;
import jakarta.mail.internet.MimeMultipart;
import jakarta.activation.DataHandler;
import jakarta.activation.DataSource;
import jakarta.mail.util.ByteArrayDataSource;
import org.springframework.web.multipart.MultipartFile;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.Optional;
import java.util.Properties;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.core.JsonProcessingException;

/**
 * Service for sending emails via SMTP
 * Supports Gmail and Outlook SMTP servers
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class SmtpEmailService {
    
    private static final String SMTP_SSL_TRUST = "mail.smtp.ssl.trust";
    private static final String MAIL_SMTP_HOST = "mail.smtp.host";
    private static final String MAIL_SMTP_PORT = "mail.smtp.port";
    private static final String MAIL_SMTP_AUTH = "mail.smtp.auth";
    private static final String MAIL_SMTP_SSL_ENABLE = "mail.smtp.ssl.enable";
    private static final String MAIL_SMTP_STARTTLS_ENABLE = "mail.smtp.starttls.enable";
    private static final String MAIL_SMTP_STARTTLS_REQUIRED = "mail.smtp.starttls.required";
    private static final String ENCRYPTION_SSL_TLS = "SSL/TLS";
    private static final String ENCRYPTION_STARTTLS = "STARTTLS";
    private static final String HTML_CONTENT_TYPE = "text/html; charset=utf-8";
    private static final String ERROR_APP_PASSWORD_REQUIRED = "Application-specific password required";
    private static final String ERROR_CODE_534_5_7_9 = "534-5.7.9";
    private static final String ERROR_BAD_CREDENTIALS = "BadCredentials";
    private static final String ERROR_USERNAME_PASSWORD_NOT_ACCEPTED = "Username and Password not accepted";
    private static final String ERROR_INVALID_LOGIN = "Invalid login";
    private static final String TIMEOUT_10000 = "10000";
    private static final String ERROR_PREFIX_AUTH_FAILED = "Authentication failed: ";

    private final SmtpConfigRepository smtpConfigRepository;
    private final ObjectMapper objectMapper = new ObjectMapper();

    /**
     * Simple holder for template subject and body.
     */
    public static class EmailTemplate {
        private final String subject;
        private final String body;

        public EmailTemplate(String subject, String body) {
            this.subject = subject;
            this.body = body;
        }

        public String getSubject() { return subject; }
        public String getBody() { return body; }
    }

    /**
     * Retrieves the email template (subject + body) for the given provider and sendFlag.
     * Selection rules:
     * - If provider is provided, try to find config by provider (ignoring isActive).
     * - If not found or body is empty, pick the first config that has a non-empty body.
     * - Returns null if no suitable template is found or parsing fails.
     */
    public EmailTemplate getEmailTemplate(String provider, boolean sendFlag) {
        try {
            // Use existing getSmtpConfig to retrieve config by provider (keeps central logic),
            // then fall back to any config that has a non-empty body if needed.
            SmtpConfig cfg = getSmtpConfig(provider);
            Optional<SmtpConfig> configOpt = Optional.ofNullable(cfg);

            if (configOpt.isEmpty() || configOpt.get().getBody() == null || configOpt.get().getBody().isBlank()) {
                configOpt = smtpConfigRepository.findAll().stream()
                        .filter(c -> c.getBody() != null && !c.getBody().isBlank())
                        .findFirst();
            }

            if (configOpt.isEmpty()) {
                return null;
            }

            String jsonTemplates = configOpt.get().getBody();
            if (jsonTemplates == null || jsonTemplates.isBlank()) {
                return null;
            }

            JsonNode root = objectMapper.readTree(jsonTemplates);
            // If both fromEmail and password are provided, use the HR template regardless of sendFlag
            String key = sendFlag ? "loginInvitation" : "acceptInvitation";

            JsonNode node = root.path(key);
            if (node.isMissingNode()) {
                return null;
            }
            String subject = node.has("subject") ? node.get("subject").asText(null) : null;
            String body = node.has("body") ? node.get("body").asText(null) : null;
            return new EmailTemplate(subject, body);
        } catch (JsonProcessingException e) {
            log.warn("Unable to parse SMTP template JSON: {}", e.getMessage());
            return null;
        } catch (Exception e) {
            log.warn("Error fetching SMTP template: {}", e.getMessage());
            return null;
        }
    }
    
    /**
     * Sends an email via SMTP using the configured SMTP settings
     * 
     * @param toEmail Recipient email address
     * @param subject Email subject
     * @param body Email body (supports HTML)
     * @param provider SMTP provider (Gmail or Outlook) - if null, uses first active config
     * @return true if sent successfully, false otherwise
     */
    public boolean sendEmail(String toEmail, String subject, String body, String provider, String fromEmail, String password) {
        SmtpConfig config = null;
        try {
            config = getSmtpConfig(provider);
            if (config == null) {
                return false;
            }

            Properties props = buildMailProperties(config, false);
            Session session = createSession(props, config, fromEmail, password);

            MimeMessage message = createBaseMimeMessage(session, config, fromEmail, toEmail, subject);
            message.setContent(body, HTML_CONTENT_TYPE);

            Transport.send(message);

            log.info("Email sent successfully via SMTP. Provider: {}, To: {}, Subject: {}", 
                config.getProvider(), toEmail, subject);
            return true;
        } catch (Exception e) {
            handleSendException(e, config, provider, toEmail);
            return false;
        }
    }

    /**
     * Backwards-compatible overload: older callers/tests expect a 4-arg method.
     */
    public boolean sendEmail(String toEmail, String subject, String body, String provider) {
        return sendEmail(toEmail, subject, body, provider, null, null);
    }

    /**
     * Overload supporting file attachments.
     * Accepts Spring `MultipartFile[]` and attaches each non-empty file to the email.
     */
    public boolean sendEmail(String toEmail, String subject, String body, String provider, String fromEmail, String password, MultipartFile[] attachments) {
        SmtpConfig config = null;
        try {
            config = getSmtpConfig(provider);
            if (config == null) {
                return false;
            }

            Properties props = buildMailProperties(config, false);
            Session session = createSession(props, config, fromEmail, password);

            MimeMessage message = createBaseMimeMessage(session, config, fromEmail, toEmail, subject);
            Multipart multipart = buildMultipartForBodyAndAttachments(body, attachments);
            message.setContent(multipart);

            Transport.send(message);

            log.info("Email with attachments sent successfully via SMTP. Provider: {}, To: {}, Subject: {}", config.getProvider(), toEmail, subject);
            return true;
        } catch (Exception e) {
            handleSendException(e, config, provider, toEmail);
            return false;
        }
    }
    
    /**
     * Validates SMTP configuration by attempting to connect and authenticate
     * 
     * @param config SMTP configuration to validate
     * @return true if configuration is valid, false otherwise
     */
    public boolean validateSmtpConfig(SmtpConfig config) {
        try {
            // Validate email format
            if (config.getUsername() == null || config.getUsername().trim().isEmpty()) {
                throw new CredentialValidationException("Username (email address) is required", "SMTP_USERNAME");
            }
            if (!config.getUsername().contains("@")) {
                throw new CredentialValidationException("Username must be a valid email address (e.g., yourname@gmail.com)", "SMTP_USERNAME");
            }
            if (config.getPassword() == null || config.getPassword().trim().isEmpty()) {
                throw new CredentialValidationException("Password is required", "SMTP_PASSWORD");
            }
            if (config.getFromEmail() == null || config.getFromEmail().trim().isEmpty()) {
                throw new CredentialValidationException("From email address is required", "SMTP_FROM_EMAIL");
            }
            if (!config.getFromEmail().contains("@")) {
                throw new CredentialValidationException("From email must be a valid email address", "SMTP_FROM_EMAIL");
            }
            
            Properties props = buildMailProperties(config, true);
            
            // Create session
            Session session = Session.getInstance(props, new Authenticator() {
                @Override
                protected PasswordAuthentication getPasswordAuthentication() {
                    return new PasswordAuthentication(config.getUsername(), config.getPassword());
                }
            });
            
            // Try to connect
            Transport transport = session.getTransport("smtp");
            transport.connect(config.getSmtpServer(), config.getPort(), 
                config.getUsername(), config.getPassword());
            transport.close();
            
            log.info("SMTP configuration validated successfully. Provider: {}", config.getProvider());
            return true;
            
        } catch (AuthenticationFailedException e) {
            log.error("SMTP authentication failed. Provider: {}, Username: {}, Error: {}", 
                config.getProvider(), config.getUsername(), e.getMessage());
            String detailedMessage = buildAuthenticationErrorMessage(config, e.getMessage());
            throw new CredentialValidationException(detailedMessage, "SMTP_CREDENTIALS", e);
        } catch (MessagingException e) {
            String detailedMessage = buildMessagingErrorMessage(config, e.getMessage());
            log.error("SMTP configuration validation failed. Provider: {}, Error: {}", 
                config.getProvider(), e.getMessage(), e);
            throw new ChannelIntegrationException(detailedMessage, "SMTP", e);
        } catch (Exception e) {
            log.error("Unexpected error validating SMTP configuration. Provider: {}, Error: {}", 
                config.getProvider(), e.getMessage(), e);
            throw new ChannelIntegrationException("Unexpected error: " + e.getMessage(), "SMTP", e);
        }
    }
    
    private String buildAuthenticationErrorMessage(SmtpConfig config, String errorMessage) {
        boolean isGmail = isGmailProvider(config);
        if (isGmail && errorMessage != null) {
            return buildGmailAuthErrorMessage(config, errorMessage);
        }
        return ERROR_PREFIX_AUTH_FAILED + errorMessage + 
            ". Please verify your username and password are correct. " +
            "For Outlook/Office 365, you may need to use an App Password if 2FA is enabled.";
    }
    
    private String buildGmailAuthErrorMessage(SmtpConfig config, String errorMessage) {
        if (errorMessage.contains(ERROR_APP_PASSWORD_REQUIRED) || errorMessage.contains(ERROR_CODE_534_5_7_9)) {
            return ERROR_PREFIX_AUTH_FAILED + errorMessage + 
                ". Gmail requires an App Password when 2-Step Verification is enabled. " +
                "Please either: 1) Disable 2-Step Verification in your Google Account settings, or 2) Generate and use an App Password.";
        }
        if (isBadCredentialsError(errorMessage)) {
            return ERROR_PREFIX_AUTH_FAILED + errorMessage + 
                ". Gmail has blocked third-party SMTP access with regular passwords. " +
                "Google has deprecated 'Less secure app access' and it's no longer available in Google Account settings. " +
                "Solutions: 1) Use an App Password (requires enabling 2-Step Verification temporarily to generate it, then you can disable 2FA), " +
                "2) Use Outlook/Office 365 which supports regular passwords, " +
                "3) Verify your email (" + config.getUsername() + ") and password are correct.";
        }
        return ERROR_PREFIX_AUTH_FAILED + errorMessage + 
            ". Please verify your email address and password are correct. " +
            "Ensure 2-Step Verification is disabled if you want to use your regular password.";
    }
    
    private String buildMessagingErrorMessage(SmtpConfig config, String errorMessage) {
        if (errorMessage == null) {
            return "SMTP validation failed. Please check your SMTP settings.";
        }
        
        if (isAuthenticationError(errorMessage)) {
            return buildAuthErrorMessageForMessagingException(config, errorMessage);
        }
        
        if (isConnectionError(errorMessage)) {
            return "Connection failed: " + errorMessage + 
                ". Please check: 1) SMTP server address is correct (" + config.getSmtpServer() + "), " +
                "2) Port number is correct (" + config.getPort() + "), " +
                "3) Network connectivity, 4) Firewall settings.";
        }
        
        return "SMTP validation failed: " + errorMessage + ". Please check your SMTP settings.";
    }
    
    private String buildAuthErrorMessageForMessagingException(SmtpConfig config, String errorMessage) {
        boolean isGmail = isGmailProvider(config);
        if (isGmail) {
            if (errorMessage.contains(ERROR_APP_PASSWORD_REQUIRED) || errorMessage.contains(ERROR_CODE_534_5_7_9)) {
                return ERROR_PREFIX_AUTH_FAILED + errorMessage + 
                    ". Gmail requires an App Password when 2-Step Verification is enabled. " +
                    "Please either: 1) Disable 2-Step Verification in your Google Account settings, or 2) Generate and use an App Password.";
            }
            return ERROR_PREFIX_AUTH_FAILED + errorMessage + 
                ". Gmail has blocked third-party SMTP access with regular passwords. " +
                "Google has deprecated 'Less secure app access' and it's no longer available in Google Account settings. " +
                "Solutions: 1) Use an App Password (requires enabling 2-Step Verification temporarily to generate it, then you can disable 2FA), " +
                "2) Use Outlook/Office 365 which supports regular passwords, " +
                "3) Verify your email (" + config.getUsername() + ") and password are correct.";
        }
        return ERROR_PREFIX_AUTH_FAILED + errorMessage + 
            ". Please verify your username and password are correct. " +
            "For Outlook/Office 365, you may need to use an App Password if 2FA is enabled.";
    }
    
    private boolean isGmailProvider(SmtpConfig config) {
        return "Gmail".equalsIgnoreCase(config.getProvider()) || 
               config.getSmtpServer().contains("gmail.com");
    }
    
    private boolean isBadCredentialsError(String errorMessage) {
        return errorMessage.contains(ERROR_BAD_CREDENTIALS) || 
               errorMessage.contains(ERROR_USERNAME_PASSWORD_NOT_ACCEPTED) ||
               errorMessage.contains("535") || 
               errorMessage.contains(ERROR_INVALID_LOGIN);
    }
    
    private boolean isAuthenticationError(String errorMessage) {
        return errorMessage.contains("authentication") || 
               errorMessage.contains("535") || 
               errorMessage.contains(ERROR_INVALID_LOGIN) ||
               errorMessage.contains(ERROR_BAD_CREDENTIALS) || 
               errorMessage.contains(ERROR_USERNAME_PASSWORD_NOT_ACCEPTED);
    }
    
    private boolean isConnectionError(String errorMessage) {
        return errorMessage.contains("connection") || 
               errorMessage.contains("timeout") || 
               errorMessage.contains("refused") || 
               errorMessage.contains("ConnectException") || 
               errorMessage.contains("SocketTimeoutException");
    }
    
    private String getProviderName(SmtpConfig config, String provider) {
        if (config != null) {
            return config.getProvider();
        }
        if (provider != null) {
            return provider;
        }
        return "Unknown";
    }

    private Properties buildMailProperties(SmtpConfig config, boolean includeTimeouts) {
        Properties props = new Properties();
        props.put(MAIL_SMTP_HOST, config.getSmtpServer());
        props.put(MAIL_SMTP_PORT, config.getPort());
        props.put(MAIL_SMTP_AUTH, "true");
        if (includeTimeouts) {
            props.put("mail.smtp.connectiontimeout", TIMEOUT_10000);
            props.put("mail.smtp.timeout", TIMEOUT_10000);
            props.put("mail.smtp.writetimeout", TIMEOUT_10000);
        }

        if (ENCRYPTION_SSL_TLS.equals(config.getEncryption())) {
            props.put(MAIL_SMTP_SSL_ENABLE, "true");
            props.put(SMTP_SSL_TRUST, config.getSmtpServer());
        } else if (ENCRYPTION_STARTTLS.equals(config.getEncryption())) {
            props.put(MAIL_SMTP_STARTTLS_ENABLE, "true");
            props.put(MAIL_SMTP_STARTTLS_REQUIRED, "true");
            props.put(SMTP_SSL_TRUST, config.getSmtpServer());
        }
        return props;
    }

    private Session createSession(Properties props, SmtpConfig config, String fromEmail, String password) {
        final SmtpConfig finalConfig = config;
        return Session.getInstance(props, new Authenticator() {
            @Override
            protected PasswordAuthentication getPasswordAuthentication() {
                return new PasswordAuthentication(fromEmail != null ? fromEmail : finalConfig.getUsername(), password != null ? password : finalConfig.getPassword());
            }
        });
    }

    private MimeMessage createBaseMimeMessage(Session session, SmtpConfig config, String fromEmail, String toEmail, String subject) throws MessagingException {
        MimeMessage message = new MimeMessage(session);
        message.setFrom(new InternetAddress(fromEmail != null ? fromEmail : config.getFromEmail()));
        message.setRecipients(Message.RecipientType.TO, InternetAddress.parse(toEmail));
        message.setSubject(subject);
        return message;
    }

    private void handleSendException(Exception e, SmtpConfig config, String provider, String toEmail) {
        if (e instanceof AuthenticationFailedException) {
            String providerName = getProviderName(config, provider);
            log.error("SMTP authentication failed while sending email. Provider: {}, To: {}, Error: {}", providerName, toEmail, e.getMessage(), e);
            logSmtpErrorDetails(e.getMessage());
        } else if (e instanceof MessagingException) {
            String providerName = getProviderName(config, provider);
            log.error("Failed to send email via SMTP. Provider: {}, To: {}, Error: {}", providerName, toEmail, e.getMessage(), e);
            logSmtpErrorDetails(e.getMessage());
        } else {
            log.error("Unexpected error sending email via SMTP. To: {}, Error: {}", toEmail, e.getMessage(), e);
        }
    }
    
    private void logSmtpErrorDetails(String errorMessage) {
        if (errorMessage != null) {
            if (errorMessage.contains(ERROR_APP_PASSWORD_REQUIRED) || errorMessage.contains(ERROR_CODE_534_5_7_9)) {
                log.error("Gmail requires an App Password when 2-Step Verification is enabled. Please disable 2FA or use an App Password.");
            } else if (isBadCredentialsError(errorMessage)) {
                log.error("Authentication failed. Please verify your email address and password are correct. Ensure 2-Step Verification is disabled if using regular password.");
            }else{
                // added the log for the fda map issue
                log.error("SMTP error: {}", errorMessage);
            }
        }
    }

    private Multipart buildMultipartForBodyAndAttachments(String body, MultipartFile[] attachments) {
        try {
            MimeBodyPart bodyContainer = createHtmlBodyContainer(body);

            Multipart multipart = new MimeMultipart("mixed");
            multipart.addBodyPart(bodyContainer);

            if (attachments != null) {
                for (MultipartFile file : attachments) {
                    addAttachmentToMultipart(multipart, file);
                }
            }

            return multipart;
        } catch (Exception e) {
            log.warn("Error building multipart for email: {}", e.getMessage());
            try {
                MimeMultipart fallback = new MimeMultipart("alternative");
                MimeBodyPart htmlPart = new MimeBodyPart();
                htmlPart.setContent(body, HTML_CONTENT_TYPE);
                fallback.addBodyPart(htmlPart);
                return fallback;
            } catch (MessagingException me) {
                return new MimeMultipart();
            }
        }
    }

    private MimeBodyPart createHtmlBodyContainer(String body) throws MessagingException {
        MimeBodyPart htmlPart = new MimeBodyPart();
        htmlPart.setContent(body, HTML_CONTENT_TYPE);

        MimeMultipart alternative = new MimeMultipart("alternative");
        alternative.addBodyPart(htmlPart);

        MimeBodyPart bodyContainer = new MimeBodyPart();
        bodyContainer.setContent(alternative);
        return bodyContainer;
    }

    private void addAttachmentToMultipart(Multipart multipart, MultipartFile file) {
        if (file == null || file.isEmpty()) return;
        try {
            MimeBodyPart attachmentPart = new MimeBodyPart();
            DataSource ds = new ByteArrayDataSource(file.getBytes(), file.getContentType() != null ? file.getContentType() : "application/octet-stream");
            attachmentPart.setDataHandler(new DataHandler(ds));
            String filename = file.getOriginalFilename();
            attachmentPart.setFileName(filename != null ? filename : "attachment");
            attachmentPart.setDisposition(Part.ATTACHMENT);
            multipart.addBodyPart(attachmentPart);
        } catch (Exception ex) {
            log.warn("Failed to attach file {}: {}", file == null ? "<null>" : file.getOriginalFilename(), ex.getMessage());
        }
    }

    /**
     * Gets SMTP configuration by provider or first active config.
     */
    private SmtpConfig getSmtpConfig(String provider) {
        if (provider != null && !provider.trim().isEmpty()) {
            Optional<SmtpConfig> configOpt = smtpConfigRepository.findByProviderAndIsActiveTrue(provider);
            if (configOpt.isEmpty()) {
                log.error("SMTP configuration not found for provider: {}", provider);
                return null;
            }
            return configOpt.get();
        } else {
            // Get first active config if provider not specified
            Optional<SmtpConfig> configOpt = smtpConfigRepository.findAll().stream()
                .filter(c -> c.getIsActive() != null && c.getIsActive())
                .findFirst();
            if (configOpt.isEmpty()) {
                log.error("No active SMTP configuration found");
                return null;
            }
            return configOpt.get();
        }
    }
}

