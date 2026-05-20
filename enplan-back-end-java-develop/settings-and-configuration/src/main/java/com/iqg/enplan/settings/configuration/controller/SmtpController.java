package com.iqg.enplan.settings.configuration.controller;

import com.iqg.enplan.settings.configuration.dto.SmtpConfigDto;
import com.iqg.enplan.settings.configuration.model.SmtpConfig;
import com.iqg.enplan.settings.configuration.repository.SmtpConfigRepository;
import com.iqg.enplan.settings.configuration.service.SmtpEmailService;
import jakarta.validation.Valid;
import lombok.extern.slf4j.Slf4j;
import com.iqg.enplan.settings.configuration.controller.ControllerConstants;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.io.UnsupportedEncodingException;
import org.springframework.beans.factory.annotation.Value;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.security.SecureRandom;
import jakarta.servlet.http.HttpServletRequest; // added to allow access to HTTP headers for building frontend base URL

/**
 * Controller for SMTP Configuration Management
 * Used for Notification Setup
 */
@Slf4j
@RestController
@RequestMapping("/api/notification/smtp")
public class SmtpController {
    /**
     * Reused SecureRandom instance for generating one-time passwords (OTPs).
     *
     * Intentionality: using a cryptographically secure PRNG prevents
     * predictable OTPs which would be possible with java.util.Random.
     *
     * Reliability: creating a single static instance avoids expensive
     * reseeding and ensures consistent behavior across calls.
     */
    private static final SecureRandom SECURE_RANDOM = new SecureRandom();
    
    private final SmtpConfigRepository smtpConfigRepository;
    private final SmtpEmailService smtpEmailService;
    private final com.iqg.enplan.settings.configuration.service.EmailOtpService emailOtpService;
    private final String frontendBaseUrl;
    
    public SmtpController(SmtpConfigRepository smtpConfigRepository,
                          SmtpEmailService smtpEmailService,
                          com.iqg.enplan.settings.configuration.service.EmailOtpService emailOtpService,
                          @Value("${app.frontend.base-url:http://localhost:3000}") String frontendBaseUrl) {
        this.smtpConfigRepository = smtpConfigRepository;
        this.smtpEmailService = smtpEmailService;
        this.emailOtpService = emailOtpService;
        this.frontendBaseUrl = frontendBaseUrl;
    }
    
    /**
     * Create or update SMTP configuration
     * POST /api/notification/smtp/credentials
     */
    @PostMapping("/credentials")
    public ResponseEntity<Map<String, Object>> saveSmtpConfig(
            @Valid @RequestBody SmtpConfigDto dto) {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            log.info("Saving SMTP configuration. Provider: {}, Server: {}", dto.getProvider(), dto.getSmtpServer());
            
            // Check if config already exists for this provider
            Optional<SmtpConfig> existingOpt = smtpConfigRepository.findByProvider(dto.getProvider());
            
            SmtpConfig config = existingOpt.orElseGet(SmtpConfig::new);
            if (existingOpt.isEmpty()) {
                config.setProvider(dto.getProvider());
            } else {
                config.setUpdatedAt(LocalDateTime.now());
            }
            setSmtpConfigFields(config, dto);
            config.setIsActive(true);
            
            smtpConfigRepository.save(config);
            
            Map<String, Object> response = BaseControllerUtil.buildSuccessResponse(
                "SMTP configuration saved successfully");
            response.put("id", config.getId());
            return ResponseEntity.ok(response);
        }, "saving SMTP configuration");
    }
    
    /**
     * Get all SMTP configurations
     * GET /api/notification/smtp/credentials
     */
    @GetMapping("/credentials")
    public ResponseEntity<Map<String, Object>> getAllSmtpConfigs() {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            List<SmtpConfig> configs = smtpConfigRepository.findAll();
            
            List<Map<String, Object>> configList = configs.stream()
                .map(this::buildSmtpConfigMap)
                .toList();
            
            return ResponseEntity.ok(BaseControllerUtil.buildSuccessResponse(
                "SMTP configurations retrieved successfully", configList));
        }, "retrieving SMTP configurations");
    }
    
    /**
     * Get SMTP configuration by provider
     * GET /api/notification/smtp/credentials/{provider}
     */
    @GetMapping("/credentials/{provider}")
    public ResponseEntity<Map<String, Object>> getSmtpConfigByProvider(
            @PathVariable String provider) {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            Optional<SmtpConfig> configOpt = smtpConfigRepository.findByProvider(provider);
            
            if (configOpt.isPresent()) {
                return ResponseEntity.ok(BaseControllerUtil.buildSuccessResponse(
                    "SMTP configuration retrieved successfully", buildSmtpConfigMap(configOpt.get())));
            } else {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(BaseControllerUtil.buildNotFoundResponse(
                        "SMTP configuration not found for provider: " + provider));
            }
        }, "retrieving SMTP configuration");
    }
    
    /**
     * Update SMTP configuration
     * PUT /api/notification/smtp/credentials/{id}
     */
    @PutMapping("/credentials/{id}")
    public ResponseEntity<Map<String, Object>> updateSmtpConfig(
            @PathVariable Long id,
            @Valid @RequestBody SmtpConfigDto dto) {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            Optional<SmtpConfig> configOpt = smtpConfigRepository.findById(id);
            
            if (configOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(BaseControllerUtil.buildNotFoundResponse(
                        "SMTP configuration not found with ID: " + id));
            }
            
            SmtpConfig config = configOpt.get();
            config.setProvider(dto.getProvider());
            setSmtpConfigFields(config, dto);
            config.setUpdatedAt(LocalDateTime.now());
            
            smtpConfigRepository.save(config);
            
            return ResponseEntity.ok(BaseControllerUtil.buildSuccessResponse(
                "SMTP configuration updated successfully"));
        }, "updating SMTP configuration");
    }
    
    /**
     * Delete SMTP configuration
     * DELETE /api/notification/smtp/credentials/{id}
     */
    @DeleteMapping("/credentials/{id}")
    public ResponseEntity<Map<String, Object>> deleteSmtpConfig(@PathVariable Long id) {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            Optional<SmtpConfig> configOpt = smtpConfigRepository.findById(id);
            
            if (configOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(BaseControllerUtil.buildNotFoundResponse(
                        "SMTP configuration not found with ID: " + id));
            }
            
            smtpConfigRepository.delete(configOpt.get());
            
            log.info("SMTP configuration deleted successfully. ID: {}", id);
            return ResponseEntity.ok(BaseControllerUtil.buildSuccessResponse(
                "SMTP configuration deleted successfully"));
        }, "deleting SMTP configuration");
    }
    
    /**
     * Validate SMTP configuration
     * POST /api/notification/smtp/validate
     */
    @PostMapping("/validate")
    public ResponseEntity<Map<String, Object>> validateSmtpConfig(
            @Valid @RequestBody SmtpConfigDto dto) {
        return BaseControllerUtil.executeWithCustomErrorHandling(() -> {
            log.info("Validating SMTP configuration. Provider: {}, Server: {}", dto.getProvider(), dto.getSmtpServer());
            
            // Create temporary config for validation
            SmtpConfig config = new SmtpConfig();
            config.setProvider(dto.getProvider());
            setSmtpConfigFields(config, dto);
            
            boolean isValid = smtpEmailService.validateSmtpConfig(config);
            
            return ResponseEntity.ok(BaseControllerUtil.buildValidationResponse(
                isValid,
                "SMTP configuration is valid and connection successful",
                "SMTP configuration validation failed"));
        }, new BaseControllerUtil.ExceptionHandler() {
            @Override
            public ResponseEntity<Map<String, Object>> handleValidationError(IllegalArgumentException e) {
                return ResponseEntity.badRequest()
                    .body(BaseControllerUtil.buildErrorResponse(e.getMessage()));
            }
            
            @Override
            public ResponseEntity<Map<String, Object>> handleRuntimeException(RuntimeException e) {
                return ResponseEntity.badRequest()
                    .body(BaseControllerUtil.buildErrorResponse(e.getMessage()));
            }
        });
    }
    
    /**
     * Send test email
     * POST /api/notification/smtp/send-test
     */
    @PostMapping("/send-test")
        public ResponseEntity<Map<String, Object>> sendTestEmail(
            @RequestParam(required = false) String provider,
            @RequestParam String toEmail,
            @RequestBody(required = false) @Valid com.iqg.enplan.settings.configuration.dto.SendEmailRequest sendEmailRequest) {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            String subject = "Enplan Verification Code";

            // generate a 6-digit numeric OTP using SecureRandom
            // range: 100000 - 999999 inclusive
            int otpInt = SECURE_RANDOM.nextInt(900_000) + 100_000;
            String otp = String.format("%06d", otpInt);
            // save OTP with TTL (5 minutes)
            try {
                emailOtpService.saveOtp(toEmail, otp, 5 * 60);
            } catch (Exception e) {
                log.warn("Unable to save OTP for {}: {}", toEmail, e.getMessage());
            }

            // simple email body carrying the verification code
            String body = "<html><body>" +
                    "<p>Hello,</p>" +
                    "<p>Your verification code is: <strong>" + otp + "</strong></p>" +
                    "<p>This code will expire in 5 minutes.</p>" +
                    "<p>Best regards,<br/>The Enplan Team</p>" +
                    "</body></html>";

            String fromEmail = sendEmailRequest != null ? sendEmailRequest.getFromEmail() : null;
            String password = sendEmailRequest != null ? sendEmailRequest.getPassword() : null;

            boolean sent = smtpEmailService.sendEmail(toEmail, subject, body, provider, fromEmail, password);
            
            Map<String, Object> response = new HashMap<>();
            response.put(ControllerConstants.KEY_SUCCESS, sent);
            response.put(ControllerConstants.KEY_MESSAGE, sent ? 
                "Test email sent successfully to: " + toEmail : 
                "Failed to send test email. Please check SMTP configuration and application logs.");
            
            return ResponseEntity.ok(response);
        }, "sending test email");
    }

    /**
     * Send invitation email with link
     * POST /api/notification/smtp/send-invitation
     */
    @PostMapping(value = "/send-invitation", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
        public ResponseEntity<Map<String, Object>> sendInvitationEmail(
            @RequestParam(required = false) String provider,
            @RequestParam(required = false) Boolean sending,
            @RequestPart(value = "sendEmailRequest", required = false) @Valid com.iqg.enplan.settings.configuration.dto.SendEmailRequest sendEmailRequest,
            @RequestPart(value = "files", required = false) MultipartFile[] files, // allow attachments to be passed through to email service
            HttpServletRequest request) { // receive servlet request to extract origin/forwarded headers for base URL
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            boolean sendFlag = Boolean.TRUE.equals(sending);

            String base = determineBaseFromRequest(request);

            return sendInvitationWithBase(provider, sendFlag, sendEmailRequest, files, base); // delegate to new helper that accepts base
        }, "sending invitation email");
    }

    private ResponseEntity<Map<String, Object>> sendInvitationWithBase(
            String provider, // provider forwarded for smtp selection
            boolean sendFlag, // indicates whether to actually send or only generate URL
            com.iqg.enplan.settings.configuration.dto.SendEmailRequest sendEmailRequest, // request DTO containing recipients and optional body
            MultipartFile[] files, // attachments to include in outgoing emails
            String base) { // frontend base URL to embed in invitation links
        List<String> toEmails = validateToEmails(sendEmailRequest); // reuse validation to extract recipient list
        EmailContent contentTemplate = prepareEmailContent(sendEmailRequest, provider, sendFlag); // resolve subject/body using templates or DTO

        List<String> failed = sendEmailsToRecipients(toEmails, contentTemplate, provider, sendEmailRequest, sendFlag, files, base); // pass base to recipients sender

        return ResponseEntity.ok(buildInvitationResponse(toEmails, failed)); // unchanged response shape, annotated for history
    }

    private List<String> validateToEmails(com.iqg.enplan.settings.configuration.dto.SendEmailRequest sendEmailRequest) {
        List<String> toEmails = sendEmailRequest != null ? sendEmailRequest.getToEmail() : null;
        if (toEmails == null || toEmails.isEmpty()) {
            throw new IllegalArgumentException("toEmail is required in the request body and must contain at least one email address.");
        }
        return toEmails;
    }

    private EmailContent prepareEmailContent(com.iqg.enplan.settings.configuration.dto.SendEmailRequest sendEmailRequest,
                                             String provider, boolean sendFlag) {
        String defaultSubject = "Enplan Invitation";
        com.iqg.enplan.settings.configuration.dto.InvitationDto invitation = sendEmailRequest != null ? sendEmailRequest.getBody() : null;
        return resolveSubjectAndBody(invitation, provider, sendFlag, defaultSubject);
    }

    private List<String> sendEmailsToRecipients(List<String> toEmails, EmailContent contentTemplate,
                                                String provider, com.iqg.enplan.settings.configuration.dto.SendEmailRequest sendEmailRequest,
                                                boolean sendFlag, org.springframework.web.multipart.MultipartFile[] files, // accept attachments for forwarding
                                                String base) { // accept computed base URL for building invitation links
        String fromEmail = sendEmailRequest != null ? sendEmailRequest.getFromEmail() : null;
        String password = sendEmailRequest != null ? sendEmailRequest.getPassword() : null;

        List<String> failed = new java.util.ArrayList<>();
        InvitationContext ctx = new InvitationContext(provider, fromEmail, password, base, sendFlag, files);
        for (String toEmail : toEmails) {
            boolean sent = sendInvitationToEmail(toEmail, contentTemplate, ctx);
            if (!sent) {
                failed.add(toEmail);
            }
        }
        return failed;
    }

    private Map<String, Object> buildInvitationResponse(List<String> toEmails, List<String> failed) {
        boolean allSent = failed.isEmpty();
        Map<String, Object> response = new HashMap<>();
        response.put(ControllerConstants.KEY_SUCCESS, allSent);
        response.put(ControllerConstants.KEY_MESSAGE, allSent ?
                "Invitation email(s) sent successfully to: " + String.join(", ", toEmails) :
                "Failed to send invitation email(s) to: " + String.join(", ", failed) + ". Please check SMTP configuration and application logs.");
        return response;
    }

    /**
     * Backwards-compatible overload used by unit tests and direct callers.
     * Accepts a single `toEmail` string (legacy) and delegates to the primary method.
     */
    public ResponseEntity<Map<String, Object>> sendInvitationEmail(
            String provider,
            String toEmail,
            Boolean sending,
            com.iqg.enplan.settings.configuration.dto.SendEmailRequest sendEmailRequest) {
        if (sendEmailRequest == null) {
            sendEmailRequest = new com.iqg.enplan.settings.configuration.dto.SendEmailRequest();
        }

        List<String> existing = sendEmailRequest.getToEmail();
        List<String> merged = new java.util.ArrayList<>();
        if (existing != null) merged.addAll(existing);
        if (toEmail != null) merged.add(toEmail);
        sendEmailRequest.setToEmail(merged);

        String base = normalizeBaseUrl(); // compute default base when request isn't available (backwards-compatible path)
        boolean sendFlag = Boolean.TRUE.equals(sending); // normalize boxed Boolean to primitive
        return sendInvitationWithBase(provider, sendFlag, sendEmailRequest, null, base); // delegate to new helper for consistency
    }

    private boolean sendInvitationToEmail(String toEmail,
                                          EmailContent contentTemplate,
                                          InvitationContext ctx) {
        log.info("sendInvitationEmail called for {} with provider={} sending={}", toEmail, ctx.provider, ctx.sendFlag);
        String encodedEmail = encodeEmailSafe(toEmail);
        String invitationUrl = buildInvitationUrl(ctx.base, ctx.sendFlag, encodedEmail);
        String bodyToSend = contentTemplate.body.replace("{{invitationUrl}}", invitationUrl);
        return smtpEmailService.sendEmail(toEmail, contentTemplate.subject, bodyToSend, ctx.provider, ctx.fromEmail, ctx.password, ctx.files);
    }

    private String encodeEmailSafe(String email) {
        try {
            return URLEncoder.encode(email, StandardCharsets.UTF_8.name());
        } catch (UnsupportedEncodingException e) {
            log.warn("Unable to encode email {}: {}. Using unencoded email.", email, e.getMessage());
            return email;
        }
    }

    private String determineBaseFromRequest(HttpServletRequest request) { // new helper to derive frontend base from request
        if (request == null) return normalizeBaseUrl(); // fallback to configured frontend URL when request is absent

        String origin = extractOrigin(request); // prefer explicit Origin header
        if (origin != null) return origin; // if Origin present, use it directly

        String scheme = pickScheme(request); // respect X-Forwarded-Proto or request scheme
        String host = pickHost(request); // resolve host via X-Forwarded-Host, Host header, or serverName/port

        return trimTrailingSlash(scheme + "://" + host); // assemble and normalize URL
    }

    private String extractOrigin(HttpServletRequest request) { // helper to safely extract Origin header
        String origin = request.getHeader("Origin"); // read Origin header
        if (origin == null || origin.isBlank()) return null; // treat blank as absent
        return trimTrailingSlash(origin); // normalize by trimming trailing slash
    }

    private String pickScheme(HttpServletRequest request) { // choose scheme from forwarded header or request
        String forwardedProto = request.getHeader("X-Forwarded-Proto"); // prefer reverse-proxy header
        if (forwardedProto != null && !forwardedProto.isBlank()) {
            return forwardedProto; // use header when present
        }
        return request.getScheme(); // fallback to servlet request scheme
    }

    private String pickHost(HttpServletRequest request) { // derive host from forwarded headers, Host, or serverName/port
        String forwardedHost = request.getHeader("X-Forwarded-Host"); // prefer reverse-proxy forwarded host
        if (forwardedHost != null && !forwardedHost.isBlank()) {
            return forwardedHost; // when present use it
        }
        String hostHeader = request.getHeader("Host"); // fallback to Host header
        if (hostHeader != null && !hostHeader.isBlank()) {
            return hostHeader; // use Host header when present
        }

        String host = request.getServerName(); // use serverName when headers absent
        int port = request.getServerPort(); // include non-standard ports
        if (port > 0 && port != 80 && port != 443) {
            host = host + ":" + port; // append port if non-default
        }
        return host; // return computed host
    }

    private String trimTrailingSlash(String s) { // normalize URLs by removing trailing slash
        if (s == null) return null; // preserve null
        if (s.endsWith("/")) return s.substring(0, s.length() - 1); // remove single trailing slash
        return s; // unchanged otherwise
    }

    private String normalizeBaseUrl() {
        String base = frontendBaseUrl != null ? frontendBaseUrl : "http://localhost:3000";
        if (base.endsWith("/")) {
            base = base.substring(0, base.length() - 1);
        }
        return base;
    }

    private String buildInvitationUrl(String base, boolean sendFlag, String encodedEmail) {
        if (sendFlag) {
            // Changed the path for the login from "/login" to "/"
            return String.format("%s/", base);
        }
        return String.format("%s/login/invitation?email=%s", base, encodedEmail);
    }

    private EmailContent resolveSubjectAndBody(com.iqg.enplan.settings.configuration.dto.InvitationDto invitation,
                                               String provider, boolean sendFlag, String defaultSubject) {
        String finalSubject = null;
        String finalBody = null;

        if (invitation != null) {
            finalSubject = nonBlankOrNull(invitation.getSubject());
            finalBody = nonBlankOrNull(invitation.getBody());
        }

        if (finalSubject == null || finalBody == null) {
            SmtpEmailService.EmailTemplate template = smtpEmailService.getEmailTemplate(provider, sendFlag);
            if (template != null) {
                if (finalSubject == null) finalSubject = nonBlankOrNull(template.getSubject());
                if (finalBody == null) finalBody = nonBlankOrNull(template.getBody());
            }
        }

        if (finalSubject == null) finalSubject = defaultSubject;

        if (finalBody == null) {
            finalBody = "Body template not found. Please provide email body in the request or ensure SMTP template is configured.{{invitationUrl}}";
        }

        return new EmailContent(finalSubject, finalBody);
    }

    private String nonBlankOrNull(String s) {
        return (s != null && !s.isBlank()) ? s : null;
    }

    private static class EmailContent {
        final String subject;
        final String body;

        EmailContent(String subject, String body) {
            this.subject = subject;
            this.body = body;
        }
    }

    /**
     * Context holder to group invitation-related parameters.
     * This reduces the method parameter count while preserving behavior.
     */
    private static class InvitationContext {
        final String provider;
        final String fromEmail;
        final String password;
        final String base;
        final boolean sendFlag;
        final org.springframework.web.multipart.MultipartFile[] files;

        InvitationContext(String provider, String fromEmail, String password, String base, boolean sendFlag, org.springframework.web.multipart.MultipartFile[] files) {
            this.provider = provider;
            this.fromEmail = fromEmail;
            this.password = password;
            this.base = base;
            this.sendFlag = sendFlag;
            this.files = files;
        }
    }

    /**
     * Validate OTP
     * POST /api/notification/smtp/validate-otp
     */
    @PostMapping("/validate-otp")
    public ResponseEntity<Map<String, Object>> validateOtp(@RequestParam String email, @RequestParam String otp) {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            boolean valid = emailOtpService.validateOtp(email, otp);
            if (valid) {
                return ResponseEntity.ok(BaseControllerUtil.buildSuccessResponse("OTP validated successfully"));
            } else {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(BaseControllerUtil.buildErrorResponse("OTP is invalid or expired"));
            }
        }, "validating OTP");
    }
    
    /**
     * Sets SMTP config fields from DTO.
     */
    private void setSmtpConfigFields(SmtpConfig config, SmtpConfigDto dto) {
        config.setSmtpServer(BaseControllerUtil.trimIfNotNull(dto.getSmtpServer()));
        config.setPort(dto.getPort());
        config.setEncryption(dto.getEncryption());
        config.setUsername(BaseControllerUtil.trimIfNotNull(dto.getUsername()));
        config.setPassword(BaseControllerUtil.trimIfNotNull(dto.getPassword()));
        config.setFromEmail(BaseControllerUtil.trimIfNotNull(dto.getFromEmail()));
        config.setBody(dto.getBody());
    }
    
    /**
     * Builds SMTP config map for response.
     */
    private Map<String, Object> buildSmtpConfigMap(SmtpConfig config) {
        Map<String, Object> configMap = new HashMap<>();
        configMap.put("id", config.getId());
        configMap.put("provider", config.getProvider());
        configMap.put("smtpServer", config.getSmtpServer());
        configMap.put("port", config.getPort());
        configMap.put("encryption", config.getEncryption());
        configMap.put("username", config.getUsername());
        configMap.put("fromEmail", config.getFromEmail());
        configMap.put("body", config.getBody());
        configMap.put("isActive", config.getIsActive());
        configMap.put("createdAt", config.getCreatedAt());
        configMap.put("updatedAt", config.getUpdatedAt());
        return configMap;
    }
}


