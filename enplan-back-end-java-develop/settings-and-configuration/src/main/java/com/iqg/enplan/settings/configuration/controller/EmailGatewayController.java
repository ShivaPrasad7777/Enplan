package com.iqg.enplan.settings.configuration.controller;

import com.iqg.enplan.settings.configuration.dto.MojoAuthCredentialsDto;
import com.iqg.enplan.settings.configuration.dto.MailersendCredentialsDto;
import com.iqg.enplan.settings.configuration.model.EmailGatewayCredentials;
import com.iqg.enplan.settings.configuration.model.TwoFactorAuthConfig;
import com.iqg.enplan.settings.configuration.model.TwoFactorAuthEmailDetails;
import com.iqg.enplan.settings.configuration.repository.EmailGatewayCredentialsRepository;
import com.iqg.enplan.settings.configuration.repository.TwoFactorAuthConfigRepository;
import com.iqg.enplan.settings.configuration.service.MojoAuthEmailService;
import com.iqg.enplan.settings.configuration.service.MailersendEmailService;
import jakarta.validation.Valid;
import lombok.extern.slf4j.Slf4j;
import com.iqg.enplan.settings.configuration.controller.ControllerConstants;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@Slf4j
@RestController
@RequestMapping("/api/email-gateway")
public class EmailGatewayController {

    private final EmailGatewayCredentialsRepository credentialsRepository;
    private final MojoAuthEmailService mojoAuthEmailService;
    private final MailersendEmailService mailersendEmailService;
    private final TwoFactorAuthConfigRepository twoFactorAuthConfigRepository;
    
    public EmailGatewayController(
            EmailGatewayCredentialsRepository credentialsRepository,
            MojoAuthEmailService mojoAuthEmailService,
            MailersendEmailService mailersendEmailService,
            TwoFactorAuthConfigRepository twoFactorAuthConfigRepository) {
        this.credentialsRepository = credentialsRepository;
        this.mojoAuthEmailService = mojoAuthEmailService;
        this.mailersendEmailService = mailersendEmailService;
        this.twoFactorAuthConfigRepository = twoFactorAuthConfigRepository;
    }

    /**
     * Save or update MojoAuth credentials
     * POST /api/email-gateway/mojoauth/credentials
     */
    @PostMapping("/mojoauth/credentials")
    public ResponseEntity<Map<String, Object>> saveMojoAuthCredentials(
            @Valid @RequestBody MojoAuthCredentialsDto dto) {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            log.info("Saving MojoAuth credentials. Client ID: {}", 
                BaseControllerUtil.maskApiKey(dto.getClientId()));
            
            // Check if credentials already exist
            Optional<EmailGatewayCredentials> existingOpt = 
                credentialsRepository.findByGatewayName(ControllerConstants.GATEWAY_MOJO_AUTH);
            
            EmailGatewayCredentials credentials;
            if (existingOpt.isPresent()) {
                credentials = existingOpt.get();
                credentials.setClientId(BaseControllerUtil.trimIfNotNull(dto.getClientId()));
                credentials.setIdpUrl(BaseControllerUtil.trimIfNotNull(dto.getIdpUrl()));
                credentials.setUpdatedAt(LocalDateTime.now());
                credentials.setIsActive(true);
            } else {
                credentials = new EmailGatewayCredentials();
                credentials.setGatewayName(ControllerConstants.GATEWAY_MOJO_AUTH);
                credentials.setClientId(BaseControllerUtil.trimIfNotNull(dto.getClientId()));
                credentials.setIdpUrl(BaseControllerUtil.trimIfNotNull(dto.getIdpUrl()));
                credentials.setIsActive(true);
            }
            
            credentialsRepository.save(credentials);
            
            return ResponseEntity.ok(BaseControllerUtil.buildSuccessResponse(
                "MojoAuth credentials saved successfully"));
        }, "saving MojoAuth credentials");
    }

    /**
     * Validate MojoAuth credentials
     * POST /api/email-gateway/mojoauth/validate
     */
    @PostMapping("/mojoauth/validate")
    public ResponseEntity<Map<String, Object>> validateMojoAuthCredentials(
            @Valid @RequestBody MojoAuthCredentialsDto dto) {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            log.info("Validating MojoAuth credentials. Client ID: {}..., IdP URL: {}", 
                BaseControllerUtil.maskApiKey(dto.getClientId()),
                dto.getIdpUrl());
            
            boolean isValid = mojoAuthEmailService.validateCredentials(
                dto.getClientId(), 
                dto.getIdpUrl()
            );
            
            Map<String, Object> response = new HashMap<>();
            response.put(ControllerConstants.KEY_SUCCESS, isValid);
            response.put(ControllerConstants.KEY_MESSAGE, isValid ? 
                "MojoAuth credentials are valid" : 
                "MojoAuth credentials are invalid. Please check: " +
                    "1) Client ID (API Key) is correct, 2) IdP URL is accessible. " +
                    "Check application logs for detailed error information.");
            
            return ResponseEntity.ok(response);
        }, "validating MojoAuth credentials");
    }

    /**
     * Get MojoAuth credentials (without sensitive data)
     * GET /api/email-gateway/mojoauth/credentials
     */
    @GetMapping("/mojoauth/credentials")
    public ResponseEntity<Map<String, Object>> getMojoAuthCredentials() {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            Optional<EmailGatewayCredentials> credentialsOpt = 
                credentialsRepository.findByGatewayName(ControllerConstants.GATEWAY_MOJO_AUTH);
            
            if (credentialsOpt.isPresent()) {
                EmailGatewayCredentials credentials = credentialsOpt.get();
                Map<String, Object> data = new HashMap<>();
                data.put("id", credentials.getId());
                data.put(ControllerConstants.FIELD_GATEWAY_NAME, credentials.getGatewayName());
                data.put(ControllerConstants.FIELD_IDP_URL, credentials.getIdpUrl());
                data.put(ControllerConstants.FIELD_IS_ACTIVE, credentials.getIsActive());
                
                return ResponseEntity.ok(BaseControllerUtil.buildSuccessResponse(
                    "MojoAuth credentials retrieved successfully", data));
            } else {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(BaseControllerUtil.buildNotFoundResponse(ControllerConstants.MSG_MOJO_AUTH_NOT_FOUND));
            }
        }, "retrieving MojoAuth credentials");
    }

    /**
     * Get complete MojoAuth email OTP configuration
     * Includes: credentials, email details (subject, body, domain), and 2FA config (retry limit, expiry time)
     * GET /api/email-gateway/mojoauth/configuration
     */
    @GetMapping("/mojoauth/configuration")
    public ResponseEntity<Map<String, Object>> getMojoAuthConfiguration() {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            // Get MojoAuth credentials
            Optional<EmailGatewayCredentials> credentialsOpt = 
                credentialsRepository.findByGatewayName(ControllerConstants.GATEWAY_MOJO_AUTH);
            
            if (credentialsOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(BaseControllerUtil.buildNotFoundResponse(ControllerConstants.MSG_MOJO_AUTH_NOT_FOUND));
            }
            
            EmailGatewayCredentials credentials = credentialsOpt.get();
            
            // Get 2FA Email configuration with email details (get most recent if multiple exist)
            java.util.List<TwoFactorAuthConfig> configs = 
                twoFactorAuthConfigRepository.findByAuthenticationMethodWithEmailDetails("Email");
            Optional<TwoFactorAuthConfig> configOpt = configs != null && !configs.isEmpty() 
                ? Optional.of(configs.get(0)) 
                : Optional.empty();
            
            Map<String, Object> data = new HashMap<>();
            
            // MojoAuth Credentials (without sensitive Client ID)
            Map<String, Object> mojoAuthCredentials = new HashMap<>();
            mojoAuthCredentials.put("id", credentials.getId());
            mojoAuthCredentials.put("gatewayName", credentials.getGatewayName());
            mojoAuthCredentials.put("idpUrl", credentials.getIdpUrl());
            mojoAuthCredentials.put("isActive", credentials.getIsActive());
            data.put("mojoAuthCredentials", mojoAuthCredentials);
            
            // Email Details (subject, body)
            if (configOpt.isPresent() && configOpt.get().getEmailDetails() != null) {
                TwoFactorAuthEmailDetails emailDetails = configOpt.get().getEmailDetails();
                Map<String, Object> emailConfig = new HashMap<>();
                emailConfig.put("emailSubject", emailDetails.getEmailSubject());
                emailConfig.put("emailBody", emailDetails.getEmailBody());
                data.put("emailDetails", emailConfig);
            } else {
                Map<String, Object> emailConfig = new HashMap<>();
                emailConfig.put("emailSubject", null);
                emailConfig.put("emailBody", null);
                data.put("emailDetails", emailConfig);
                log.warn("Email 2FA config or emailDetails not found");
            }
            
            // 2FA Config (retry limit, otp expiry time)
            if (configOpt.isPresent()) {
                TwoFactorAuthConfig config = configOpt.get();
                Map<String, Object> twoFactorConfig = new HashMap<>();
                twoFactorConfig.put("configId", config.getId());
                twoFactorConfig.put("authenticationMethod", config.getAuthenticationMethod());
                // Fields removed from model; provide defaults for API consumers
                twoFactorConfig.put("retryLimit", 3);
                twoFactorConfig.put("otpExpiryTime", 300);
                data.put("twoFactorAuthConfig", twoFactorConfig);
            } else {
                Map<String, Object> twoFactorConfig = new HashMap<>();
                twoFactorConfig.put("configId", null);
                twoFactorConfig.put("authenticationMethod", "Email");
                twoFactorConfig.put("retryLimit", 3);
                twoFactorConfig.put("otpExpiryTime", 300);
                data.put("twoFactorAuthConfig", twoFactorConfig);
            }
            
            return ResponseEntity.ok(BaseControllerUtil.buildSuccessResponse(
                "MojoAuth configuration retrieved successfully", data));
        }, "retrieving MojoAuth configuration");
    }

    /**
     * Save or update Mailersend credentials
     * POST /api/email-gateway/mailersend/credentials
     */
    @PostMapping("/mailersend/credentials")
    public ResponseEntity<Map<String, Object>> saveMailersendCredentials(
            @Valid @RequestBody MailersendCredentialsDto dto) {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            log.info("Saving Mailersend credentials. API Token: {}..., From Email: {}", 
                BaseControllerUtil.maskApiKey(dto.getApiToken()),
                dto.getFromEmail());
            
            // Check if credentials already exist
            Optional<EmailGatewayCredentials> existingOpt = 
                credentialsRepository.findByGatewayName(ControllerConstants.GATEWAY_MAILERSEND);
            
            String fromEmail = dto.getFromEmail() != null && !dto.getFromEmail().trim().isEmpty() 
                ? dto.getFromEmail().trim() 
                : ControllerConstants.DEFAULT_MAILERSEND_EMAIL;
            
            EmailGatewayCredentials credentials;
            if (existingOpt.isPresent()) {
                credentials = existingOpt.get();
                credentials.setApiToken(BaseControllerUtil.trimIfNotNull(dto.getApiToken()));
                credentials.setFromEmail(fromEmail);
                credentials.setUpdatedAt(LocalDateTime.now());
                credentials.setIsActive(true);
            } else {
                credentials = new EmailGatewayCredentials();
                credentials.setGatewayName(ControllerConstants.GATEWAY_MAILERSEND);
                credentials.setApiToken(BaseControllerUtil.trimIfNotNull(dto.getApiToken()));
                credentials.setFromEmail(fromEmail);
                credentials.setIsActive(true);
            }
            
            credentialsRepository.save(credentials);
            
            return ResponseEntity.ok(BaseControllerUtil.buildSuccessResponse(
                "Mailersend credentials saved successfully"));
        }, "saving Mailersend credentials");
    }

    /**
     * Validate Mailersend credentials
     * POST /api/email-gateway/mailersend/validate
     */
    @PostMapping("/mailersend/validate")
    public ResponseEntity<Map<String, Object>> validateMailersendCredentials(
            @Valid @RequestBody MailersendCredentialsDto dto) {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            log.info("Validating Mailersend credentials. API Token: {}..., From Email: {}", 
                BaseControllerUtil.maskApiKey(dto.getApiToken()),
                dto.getFromEmail());
            
            ResponseEntity<Map<String, Object>> validationError = validateMailersendInput(dto);
            if (validationError != null) {
                return validationError;
            }
            
            boolean isValid = mailersendEmailService.validateCredentials(
                dto.getApiToken(), 
                dto.getFromEmail(),
                dto.getTestEmail()
            );
            
            return buildValidationResponse(new HashMap<>(), isValid);
        }, "validating Mailersend credentials");
    }
    
    private ResponseEntity<Map<String, Object>> validateMailersendInput(MailersendCredentialsDto dto) {
        if (dto.getFromEmail() == null || dto.getFromEmail().trim().isEmpty()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(BaseControllerUtil.buildErrorResponse(
                    ControllerConstants.ERROR_VALIDATION,
                    "From email is required. Please provide your specific trial domain email (e.g., noreply@test-xxxxx.mlsender.net). Find your trial domain in Mailersend Dashboard → Domains."));
        }
        
        String fromEmail = dto.getFromEmail().trim();
        if (!fromEmail.contains("@") || fromEmail.split("@").length != 2) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(BaseControllerUtil.buildErrorResponse(
                    ControllerConstants.ERROR_VALIDATION,
                    "From email format is invalid. Expected format: email@domain.com (e.g., noreply@test-xxxxx.mlsender.net)"));
        }
        
        if (dto.getApiToken() == null || dto.getApiToken().trim().isEmpty()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(BaseControllerUtil.buildErrorResponse(
                    ControllerConstants.ERROR_VALIDATION,
                    "API token is required"));
        }
        
        String apiToken = dto.getApiToken().trim();
        if (!apiToken.startsWith("mlsn.") || apiToken.length() < 64) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(BaseControllerUtil.buildErrorResponse(
                    ControllerConstants.ERROR_VALIDATION,
                    "API token format is invalid. Must start with 'mlsn.' and be at least 64 characters long."));
        }
        
        return null;
    }
    
    private ResponseEntity<Map<String, Object>> buildValidationResponse(Map<String, Object> response, boolean isValid) {
        response.put(ControllerConstants.KEY_SUCCESS, isValid);
        if (isValid) {
            response.put(ControllerConstants.KEY_MESSAGE, "Mailersend credentials are valid. API token and fromEmail are correct.");
        } else {
            String detailedError = mailersendEmailService.getLastValidationError();
            if (detailedError != null && !detailedError.isEmpty()) {
                response.put(ControllerConstants.KEY_MESSAGE, "Mailersend credentials validation failed: " + detailedError);
            } else {
                response.put(ControllerConstants.KEY_MESSAGE, "Mailersend credentials validation failed. Please check: " +
                    "1) API Token is correct and starts with 'mlsn.', " +
                    "2) From email uses your specific trial domain (e.g., noreply@test-xxxxx.mlsender.net), " +
                    "3) From email domain is verified in your Mailersend account. " +
                    "Check application logs for detailed error information.");
            }
        }
        return ResponseEntity.ok(response);
    }

    /**
     * Get Mailersend credentials (without sensitive data)
     * GET /api/email-gateway/mailersend/credentials
     */
    @GetMapping("/mailersend/credentials")
    public ResponseEntity<Map<String, Object>> getMailersendCredentials() {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            Optional<EmailGatewayCredentials> credentialsOpt = 
                credentialsRepository.findByGatewayName(ControllerConstants.GATEWAY_MAILERSEND);
            
            if (credentialsOpt.isPresent()) {
                EmailGatewayCredentials credentials = credentialsOpt.get();
                Map<String, Object> data = new HashMap<>();
                data.put("id", credentials.getId());
                data.put("gatewayName", credentials.getGatewayName());
                data.put("fromEmail", credentials.getFromEmail());
                data.put("isActive", credentials.getIsActive());
                
                return ResponseEntity.ok(BaseControllerUtil.buildSuccessResponse(
                    "Mailersend credentials retrieved successfully", data));
            } else {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(BaseControllerUtil.buildNotFoundResponse("Mailersend credentials not found"));
            }
        }, "retrieving Mailersend credentials");
    }

    /**
     * Update Mailersend credentials
     * PUT /api/email-gateway/mailersend/credentials
     * Use this endpoint to edit/update existing Mailersend credentials
     */
    @PutMapping("/mailersend/credentials")
    public ResponseEntity<Map<String, Object>> updateMailersendCredentials(
            @Valid @RequestBody MailersendCredentialsDto dto) {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            log.info("Updating Mailersend credentials. API Token: {}..., From Email: {}", 
                BaseControllerUtil.maskApiKey(dto.getApiToken()),
                dto.getFromEmail());
            
            // Check if credentials exist
            Optional<EmailGatewayCredentials> existingOpt = 
                credentialsRepository.findByGatewayName(ControllerConstants.GATEWAY_MAILERSEND);
            
            if (existingOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(BaseControllerUtil.buildNotFoundResponse(
                        "Mailersend credentials not found. Use POST /api/email-gateway/mailersend/credentials to create new credentials."));
            }
            
            EmailGatewayCredentials credentials = existingOpt.get();
            credentials.setApiToken(BaseControllerUtil.trimIfNotNull(dto.getApiToken()));
            String fromEmail = dto.getFromEmail() != null && !dto.getFromEmail().trim().isEmpty() 
                ? dto.getFromEmail().trim() 
                : ControllerConstants.DEFAULT_MAILERSEND_EMAIL;
            credentials.setFromEmail(fromEmail);
            credentials.setUpdatedAt(LocalDateTime.now());
            credentials.setIsActive(true);
            
            credentialsRepository.save(credentials);
            
            return ResponseEntity.ok(BaseControllerUtil.buildSuccessResponse(
                "Mailersend credentials updated successfully"));
        }, "updating Mailersend credentials");
    }

    /**
     * Update MojoAuth credentials
     * PUT /api/email-gateway/mojoauth/credentials
     * Use this endpoint to edit/update existing MojoAuth credentials
     */
    @PutMapping("/mojoauth/credentials")
    public ResponseEntity<Map<String, Object>> updateMojoAuthCredentials(
            @Valid @RequestBody MojoAuthCredentialsDto dto) {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            log.info("Updating MojoAuth credentials. Client ID: {}", 
                BaseControllerUtil.maskApiKey(dto.getClientId()));
            
            // Check if credentials exist
            Optional<EmailGatewayCredentials> existingOpt = 
                credentialsRepository.findByGatewayName(ControllerConstants.GATEWAY_MOJO_AUTH);
            
            if (existingOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(BaseControllerUtil.buildNotFoundResponse(
                        "MojoAuth credentials not found. Use POST /api/email-gateway/mojoauth/credentials to create new credentials."));
            }
            
            EmailGatewayCredentials credentials = existingOpt.get();
            credentials.setClientId(BaseControllerUtil.trimIfNotNull(dto.getClientId()));
            credentials.setIdpUrl(BaseControllerUtil.trimIfNotNull(dto.getIdpUrl()));
            credentials.setUpdatedAt(LocalDateTime.now());
            credentials.setIsActive(true);
            
            credentialsRepository.save(credentials);
            
            return ResponseEntity.ok(BaseControllerUtil.buildSuccessResponse(
                "MojoAuth credentials updated successfully"));
        }, "updating MojoAuth credentials");
    }

    /**
     * Delete Mailersend credentials
     * DELETE /api/email-gateway/mailersend/credentials
     * Use this endpoint to delete/remove Mailersend credentials
     */
    @DeleteMapping("/mailersend/credentials")
    public ResponseEntity<Map<String, Object>> deleteMailersendCredentials() {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            Optional<EmailGatewayCredentials> existingOpt = 
                credentialsRepository.findByGatewayName(ControllerConstants.GATEWAY_MAILERSEND);
            
            if (existingOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(BaseControllerUtil.buildNotFoundResponse("Mailersend credentials not found"));
            }
            
            credentialsRepository.delete(existingOpt.get());
            
            log.info("Mailersend credentials deleted successfully");
            return ResponseEntity.ok(BaseControllerUtil.buildSuccessResponse(
                "Mailersend credentials deleted successfully"));
        }, "deleting Mailersend credentials");
    }

    /**
     * Delete MojoAuth credentials
     * DELETE /api/email-gateway/mojoauth/credentials
     * Use this endpoint to delete/remove MojoAuth credentials
     */
    @DeleteMapping("/mojoauth/credentials")
    public ResponseEntity<Map<String, Object>> deleteMojoAuthCredentials() {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            Optional<EmailGatewayCredentials> existingOpt = 
                credentialsRepository.findByGatewayName(ControllerConstants.GATEWAY_MOJO_AUTH);
            
            if (existingOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(BaseControllerUtil.buildNotFoundResponse(ControllerConstants.MSG_MOJO_AUTH_NOT_FOUND));
            }
            
            credentialsRepository.delete(existingOpt.get());
            
            log.info("MojoAuth credentials deleted successfully");
            return ResponseEntity.ok(BaseControllerUtil.buildSuccessResponse(
                "MojoAuth credentials deleted successfully"));
        }, "deleting MojoAuth credentials");
    }
}

