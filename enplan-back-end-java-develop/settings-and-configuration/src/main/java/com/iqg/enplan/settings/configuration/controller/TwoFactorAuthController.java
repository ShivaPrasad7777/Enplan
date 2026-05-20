package com.iqg.enplan.settings.configuration.controller;

import com.iqg.enplan.settings.configuration.dto.*;
import com.iqg.enplan.settings.configuration.exception.OtpException;
import com.iqg.enplan.settings.configuration.exception.SsoConfigurationException;
import com.iqg.enplan.settings.configuration.model.OtpVerification;
import com.iqg.enplan.settings.configuration.model.TwoFactorAuthAuthenticatorDetails;
import com.iqg.enplan.settings.configuration.model.TwoFactorAuthConfig;
import com.iqg.enplan.settings.configuration.model.TwoFactorAuthEmailDetails;
import com.iqg.enplan.settings.configuration.model.TwoFactorAuthSmsDetails;
import com.iqg.enplan.settings.configuration.repository.OtpVerificationRepository;
import com.iqg.enplan.settings.configuration.service.MicrosoftAuthenticatorMfaService;
import com.iqg.enplan.settings.configuration.service.OtpService;
import com.iqg.enplan.settings.configuration.service.TotpService;
import com.iqg.enplan.settings.configuration.service.TwilioSmsService;
import com.iqg.enplan.settings.configuration.service.TwoFactorAuthConfigService;
import jakarta.validation.Valid;
import com.iqg.enplan.settings.configuration.controller.ControllerConstants;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import jakarta.servlet.http.HttpServletRequest;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@RestController
@RequestMapping("/api/2fa")
public class TwoFactorAuthController {

    private final TwoFactorAuthConfigService service;
    private final OtpService otpService;
    private final TwilioSmsService twilioSmsService;
    private final OtpVerificationRepository otpRepository;
    private final MicrosoftAuthenticatorMfaService microsoftAuthenticatorMfaService;
    private final TotpService totpService;

    public TwoFactorAuthController(
            TwoFactorAuthConfigService service,
            OtpService otpService,
            TwilioSmsService twilioSmsService,
            OtpVerificationRepository otpRepository,
            MicrosoftAuthenticatorMfaService microsoftAuthenticatorMfaService,
            TotpService totpService) {
        this.service = service;
        this.otpService = otpService;
        this.twilioSmsService = twilioSmsService;
        this.otpRepository = otpRepository;
        this.microsoftAuthenticatorMfaService = microsoftAuthenticatorMfaService;
        this.totpService = totpService;
    }


    @PostMapping
    public ResponseEntity<TwoFactorAuthConfig> createConfig(@Valid @RequestBody TwoFactorAuthConfigDto dto) {
        TwoFactorAuthConfig entity = convertDtoToEntity(dto);
        TwoFactorAuthConfig saved = service.saveConfig(entity);
        return ResponseEntity.ok(saved);
    }

    @GetMapping("/{id}")
    public ResponseEntity<TwoFactorAuthConfig> getConfig(@PathVariable Long id) {
        Optional<TwoFactorAuthConfig> optionalConfig = service.getConfig(id);
        return optionalConfig.map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @GetMapping
    public List<TwoFactorAuthConfig> getAll() {
        return service.getAllConfigs();
    }

    @PutMapping("/{id}")
    public ResponseEntity<TwoFactorAuthConfig> updateConfig(@PathVariable Long id, @Valid @RequestBody TwoFactorAuthConfigDto dto) {
        try {
            TwoFactorAuthConfig updated = service.updateConfig(id, dto);
            return ResponseEntity.ok(updated);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    /**
     * Update 2FA configuration using POST method (alternative to PUT)
     * POST /api/2fa/{id}/update
     * This endpoint provides the same functionality as PUT /api/2fa/{id}
     * but uses POST method for clients that prefer POST for updates
     * 
     * @param id Configuration ID (must be a numeric value, e.g., 1, 2, 10)
     * @param dto Configuration data to update
     * @return Updated configuration
     */
    @PostMapping("/{id}/update")
    public ResponseEntity<TwoFactorAuthConfig> updateConfigPost(@PathVariable Long id, @Valid @RequestBody TwoFactorAuthConfigDto dto) {
        try {
            TwoFactorAuthConfig updated = service.updateConfig(id, dto);
            log.info("2FA configuration updated successfully with ID: {}", id);
            return ResponseEntity.ok(updated);
        } catch (RuntimeException e) {
            log.error("Error updating 2FA config with ID {}: {}. Please verify the ID is correct and is a numeric value (e.g., 1, 2, 10). Do not use {{id}} or {10} - use just the number.", id, e.getMessage());
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            log.error("Unexpected error updating 2FA config with ID {}: {}", id, e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteConfig(@PathVariable Long id) {
        Optional<TwoFactorAuthConfig> optionalConfig = service.getConfig(id);
        if (optionalConfig.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        service.deleteConfig(id);
        return ResponseEntity.noContent().build();
    }

    // Convert DTO to Entity -- used by POST
    private TwoFactorAuthConfig convertDtoToEntity(TwoFactorAuthConfigDto dto) {
        TwoFactorAuthConfig entity = new TwoFactorAuthConfig();
        entity.setAuthenticationMethod(dto.getAuthenticationMethod());
        
        // retryLimit and otpExpiryTime removed from model; OTP services use
        // defaults or dedicated configuration to determine retry/expiry.

        if ("SMS".equalsIgnoreCase(dto.getAuthenticationMethod()) && dto.getSmsDetails() != null) {
            TwoFactorAuthSmsDetails smsDetails = new TwoFactorAuthSmsDetails();
            smsDetails.setSmsGateway(dto.getSmsDetails().getSmsGateway());
            smsDetails.setTwoFactorAuthConfig(entity);
            entity.setSmsDetails(smsDetails);
        } else if ("Email".equalsIgnoreCase(dto.getAuthenticationMethod()) && dto.getEmailDetails() != null) {
            TwoFactorAuthEmailDetails emailDetails = new TwoFactorAuthEmailDetails();
            emailDetails.setEmailSubject(dto.getEmailDetails().getEmailSubject());
            emailDetails.setEmailBody(dto.getEmailDetails().getEmailBody());
            emailDetails.setTwoFactorAuthConfig(entity);
            entity.setEmailDetails(emailDetails);
        } else if ("Authenticator App".equalsIgnoreCase(dto.getAuthenticationMethod()) && dto.getAuthenticatorDetails() != null) {
            TwoFactorAuthAuthenticatorDetails authDetails = new TwoFactorAuthAuthenticatorDetails();
            authDetails.setAuthenticatorType(dto.getAuthenticatorDetails().getAuthenticatorType());
            
            // For Authenticator App (MFA), timeSyncTolerance and minimumDigitsRequired are not used
            // These fields are not applicable for Authenticator App authentication
            authDetails.setTimeSyncTolerance(null);
            authDetails.setMinimumDigitsRequired(null);
            log.debug("Authenticator App configured - timeSyncTolerance and minimumDigitsRequired are not used for MFA");
            
            authDetails.setTwoFactorAuthConfig(entity);
            entity.setAuthenticatorDetails(authDetails);
        }

        return entity;
    }

    /**
     * Normalizes phone number to E.164 format
     * @return Normalized phone number or null if validation fails
     */
    private String normalizePhoneNumber(String phoneNumber) {
        if (phoneNumber == null) {
            return null;
        }
        phoneNumber = phoneNumber.replaceAll("\\s+", "").trim();
        if (!phoneNumber.startsWith("+")) {
            if (phoneNumber.startsWith("91") || phoneNumber.startsWith("1")) {
                phoneNumber = "+" + phoneNumber;
            } else {
                return null; // Invalid format
            }
        }
        return phoneNumber;
    }
    
    /**
     * Validates and normalizes phone number, returns error response if invalid
     */
    private ResponseEntity<Map<String, Object>> validateAndNormalizePhoneNumber(String phoneNumber) {
        String normalized = normalizePhoneNumber(phoneNumber);
        if (normalized == null) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(BaseControllerUtil.buildErrorResponse(
                    ControllerConstants.ERROR_VALIDATION,
                    "Phone number must be in E.164 format (e.g., +919703790514). Provided: " + phoneNumber));
        }
        return null; // Valid
    }

    /**
     * Send OTP to phone number for 2FA authentication
     * POST /api/2fa/send-otp
     */
    @PostMapping("/send-otp")
    public ResponseEntity<Map<String, Object>> sendOtp(@Valid @RequestBody SendOtpRequest request) {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            ResponseEntity<Map<String, Object>> validationError = validateAndNormalizePhoneNumber(request.getPhoneNumber());
            if (validationError != null) {
                return validationError;
            }
            
            String phoneNumber = normalizePhoneNumber(request.getPhoneNumber());
            String otpCode = otpService.generateAndSendOtp(phoneNumber, request.getSessionId());
            
            if (otpCode != null) {
                Map<String, Object> response = BaseControllerUtil.buildSuccessResponse(
                    ControllerConstants.MSG_OTP_SENT_SUCCESS + phoneNumber);
                response.put(ControllerConstants.KEY_OTP_CODE, otpCode);
                return ResponseEntity.ok(response);
            } else {
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(BaseControllerUtil.buildErrorResponse(
                        "Failed to send OTP. Please check: 1) Phone number is verified in Vonage dashboard (for trial accounts), 2) Nexmo credentials are configured, 3) Brand name is approved, 4) Check application logs for detailed error."));
            }
        }, "sending OTP");
    }

    /**
     * Validate OTP code for 2FA authentication
     * POST /api/2fa/validate-otp
     */
    @PostMapping("/validate-otp")
    public ResponseEntity<Map<String, Object>> validateOtp(@Valid @RequestBody ValidateOtpRequest request) {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            OtpService.OtpValidationResult result = otpService.validateOtp(
                request.getPhoneNumber(), 
                request.getOtpCode()
            );
            
            return buildOtpValidationResponse(result, request.getPhoneNumber(), null, true);
        }, "validating OTP");
    }

    /**
     * Send OTP using Nexmo (Vonage) SMS gateway directly
     * POST /api/2fa/nexmo/send-otp
     * This endpoint always uses Nexmo, bypassing gateway selection logic
     */
    @PostMapping("/nexmo/send-otp")
    public ResponseEntity<Map<String, Object>> sendOtpViaNexmo(@RequestBody SendOtpRequest request) {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            if (request == null || request.getPhoneNumber() == null || request.getPhoneNumber().trim().isEmpty()) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(BaseControllerUtil.buildErrorResponse("Phone number is required"));
            }
            
            log.info("Nexmo OTP request received for phone: {}", request.getPhoneNumber());
            
            ResponseEntity<Map<String, Object>> validationError = validateAndNormalizePhoneNumber(request.getPhoneNumber());
            if (validationError != null) {
                return validationError;
            }
            
            String phoneNumber = normalizePhoneNumber(request.getPhoneNumber());
            log.info("Normalized phone number: {} -> {}", request.getPhoneNumber(), phoneNumber);
            
            String otpCode = otpService.generateAndSendOtpViaNexmo(phoneNumber, request.getSessionId());
            
            if (otpCode != null) {
                Map<String, Object> response = BaseControllerUtil.buildSuccessResponse(
                    "OTP sent successfully via Nexmo to " + phoneNumber);
                response.put(ControllerConstants.KEY_GATEWAY, ControllerConstants.GATEWAY_NEXMO);
                response.put(ControllerConstants.KEY_OTP_CODE, otpCode);
                return ResponseEntity.ok(response);
            } else {
                Map<String, Object> response = BaseControllerUtil.buildErrorResponse(
                    "Failed to send OTP via Nexmo. Common issues: 1) Invalid API Key or Secret - verify credentials using /api/sms-gateway/nexmo/validate, 2) Phone number not verified in Vonage dashboard (for trial accounts), 3) Brand name not approved, 4) Check application logs for detailed error. IMPORTANT: Use actual API Key (e.g., 'c7fc9b4e'), not display name like 'Master (c7fc9b4e)'.");
                response.put(ControllerConstants.KEY_GATEWAY, ControllerConstants.GATEWAY_NEXMO);
                response.put("troubleshooting", "1. Validate credentials: POST /api/sms-gateway/nexmo/validate, 2. Check Vonage dashboard for verified numbers, 3. Ensure brand name is approved");
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
            }
        }, "sending OTP via Nexmo");
    }

    /**
     * Send OTP to email address for 2FA authentication
     * POST /api/2fa/send-email-otp
     */
    @PostMapping("/send-email-otp")
    public ResponseEntity<Map<String, Object>> sendEmailOtp(@Valid @RequestBody SendEmailOtpRequest request) {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            String otpCode = otpService.generateAndSendOtpEmail(request.getEmailAddress(), request.getSessionId());
            
            if (otpCode != null) {
                Map<String, Object> response = BaseControllerUtil.buildSuccessResponse(
                    ControllerConstants.MSG_OTP_SENT_SUCCESS + request.getEmailAddress());
                response.put(ControllerConstants.KEY_GATEWAY, ControllerConstants.GATEWAY_MOJO_AUTH);
                response.put(ControllerConstants.KEY_OTP_CODE, otpCode);
                return ResponseEntity.ok(response);
            } else {
                Map<String, Object> response = BaseControllerUtil.buildErrorResponse(
                    "Failed to send OTP email. Please check: 1) MojoAuth credentials are configured, 2) Email address is valid, 3) Check application logs for detailed error.");
                response.put(ControllerConstants.KEY_GATEWAY, ControllerConstants.GATEWAY_MOJO_AUTH);
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
            }
        }, "sending OTP email");
    }

    /**
     * Send OTP via MojoAuth (MojoAuth generates its own OTP)
     * POST /api/2fa/mojoauth/send-otp
     */
    @PostMapping("/mojoauth/send-otp")
    public ResponseEntity<Map<String, Object>> sendMojoAuthOtp(@Valid @RequestBody SendEmailOtpRequest request) {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            String stateId = otpService.generateAndSendMojoAuthOtp(request.getEmailAddress(), request.getSessionId());
            
            if (stateId != null) {
                Map<String, Object> response = BaseControllerUtil.buildSuccessResponse(
                    ControllerConstants.MSG_OTP_SENT_SUCCESS + request.getEmailAddress());
                response.put(ControllerConstants.KEY_GATEWAY, ControllerConstants.GATEWAY_MOJO_AUTH);
                response.put("stateId", stateId);
                return ResponseEntity.ok(response);
            } else {
                Map<String, Object> response = BaseControllerUtil.buildErrorResponse(
                    "Failed to send OTP email. Please check: 1) MojoAuth credentials are configured, 2) Email address is valid, 3) Check application logs for detailed error.");
                response.put(ControllerConstants.KEY_GATEWAY, ControllerConstants.GATEWAY_MOJO_AUTH);
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
            }
        }, "sending MojoAuth OTP");
    }

    /**
     * Validate MojoAuth OTP (uses MojoAuth's OTP verification)
     * POST /api/2fa/mojoauth/validate-otp
     */
    @PostMapping("/mojoauth/validate-otp")
    public ResponseEntity<Map<String, Object>> validateMojoAuthOtp(@Valid @RequestBody ValidateEmailOtpRequest request) {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            OtpService.OtpValidationResult result = otpService.validateMojoAuthOtp(
                request.getEmailAddress(), 
                request.getOtpCode()
            );
            
            ResponseEntity<Map<String, Object>> responseEntity = buildOtpValidationResponse(result, null, request.getEmailAddress(), false);
            responseEntity.getBody().put(ControllerConstants.KEY_GATEWAY, ControllerConstants.GATEWAY_MOJO_AUTH);
            return responseEntity;
        }, "validating MojoAuth OTP");
    }

    /**
     * Validate OTP code for email address (legacy method)
     * POST /api/2fa/validate-email-otp
     */
    @PostMapping("/validate-email-otp")
    public ResponseEntity<Map<String, Object>> validateEmailOtp(@Valid @RequestBody ValidateEmailOtpRequest request) {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            OtpService.OtpValidationResult result = otpService.validateOtpEmail(
                request.getEmailAddress(), 
                request.getOtpCode()
            );
            
            return buildOtpValidationResponse(result, null, request.getEmailAddress(), true);
        }, "validating email OTP");
    }

    /**
     * Validate SMS Gateway configuration
     * POST /api/2fa/validate-sms-gateway
     */
    @PostMapping("/validate-sms-gateway")
    public ResponseEntity<Map<String, Object>> validateSmsGateway(@Valid @RequestBody TwilioCredentialsDto dto) {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            boolean isValid = twilioSmsService.validateCredentials(
                dto.getAccountSid(), 
                dto.getAuthToken(), 
                dto.getPhoneNumber()
            );
            
            return ResponseEntity.ok(BaseControllerUtil.buildValidationResponse(
                isValid,
                "SMS Gateway (Twilio) credentials are valid",
                "SMS Gateway (Twilio) credentials are invalid. Please check your Account SID, Auth Token, and Phone Number."));
        }, "validating SMS Gateway");
    }

    /**
     * Send OTP via Mailersend email service (with custom subject and body)
     * POST /api/2fa/mailersend/send-otp
     */
    @PostMapping("/mailersend/send-otp")
    public ResponseEntity<Map<String, Object>> sendMailersendOtp(@Valid @RequestBody SendEmailOtpRequest request) {
        try {
            String otpCode = otpService.generateAndSendMailersendOtp(request.getEmailAddress(), request.getSessionId());
            
            Map<String, Object> response = BaseControllerUtil.buildSuccessResponse(
                "OTP sent successfully to " + request.getEmailAddress());
            response.put(ControllerConstants.KEY_GATEWAY, ControllerConstants.GATEWAY_MAILERSEND);
            response.put("otpCode", otpCode);
            return ResponseEntity.ok(response);
            
        } catch (OtpException e) {
            log.error("OTP error in mailersend/send-otp endpoint: {} (Error Code: {})", e.getMessage(), e.getErrorCode());
            Map<String, Object> response = BaseControllerUtil.buildErrorResponse(e.getMessage());
            response.put("errorCode", e.getErrorCode());
            response.put(ControllerConstants.KEY_GATEWAY, ControllerConstants.GATEWAY_MAILERSEND);
            
            HttpStatus status = HttpStatus.INTERNAL_SERVER_ERROR;
            if ("INVALID_EMAIL".equals(e.getErrorCode()) 
                    || "CREDENTIALS_NOT_FOUND".equals(e.getErrorCode()) || "API_TOKEN_MISSING".equals(e.getErrorCode()) 
                    || "CONFIG_NOT_FOUND".equals(e.getErrorCode())) {
                status = HttpStatus.BAD_REQUEST;
            }
            
            return ResponseEntity.status(status).body(response);
            
        } catch (Exception e) {
            log.error("Unexpected error in mailersend/send-otp endpoint: {}", e.getMessage(), e);
            Map<String, Object> response = BaseControllerUtil.buildErrorResponse(
                "Unexpected error sending OTP email: " + e.getMessage());
            response.put(ControllerConstants.KEY_ERROR, e.getClass().getSimpleName());
            response.put(ControllerConstants.KEY_GATEWAY, ControllerConstants.GATEWAY_MAILERSEND);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    /**
     * Validate Mailersend OTP code
     * POST /api/2fa/mailersend/validate-otp
     */
    @PostMapping("/mailersend/validate-otp")
    public ResponseEntity<Map<String, Object>> validateMailersendOtp(@Valid @RequestBody ValidateEmailOtpRequest request) {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            OtpService.OtpValidationResult result = otpService.validateMailersendOtp(
                request.getEmailAddress(), 
                request.getOtpCode()
            );
            
            ResponseEntity<Map<String, Object>> responseEntity = buildOtpValidationResponse(result, null, request.getEmailAddress(), false);
            responseEntity.getBody().put(ControllerConstants.KEY_GATEWAY, ControllerConstants.GATEWAY_MAILERSEND);
            return responseEntity;
        }, "validating Mailersend OTP");
    }

    /**
     * Check if user has Microsoft Authenticator registered
     * POST /api/2fa/microsoft-authenticator/check-registration
     * 
     * This endpoint checks if a user has Microsoft Authenticator registered as an authentication method.
     * Note: Requires a valid Microsoft Graph API access token (obtained via OAuth flow).
     */
    @PostMapping("/microsoft-authenticator/check-registration")
    public ResponseEntity<Map<String, Object>> checkMicrosoftAuthenticatorRegistration(
            @Valid @RequestBody MicrosoftAuthenticatorMfaRequest request) {
        try {
            String accessToken = microsoftAuthenticatorMfaService.getGraphApiAccessToken();
            
            boolean hasRegistered = microsoftAuthenticatorMfaService.hasMicrosoftAuthenticatorRegistered(
                request.getUserEmail(), 
                accessToken
            );
            
            Map<String, Object> response = BaseControllerUtil.buildSuccessResponse(
                hasRegistered ? 
                    "User has Microsoft Authenticator registered" : 
                    "User does not have Microsoft Authenticator registered. Please register it via https://aka.ms/mysecurityinfo");
            response.put("userEmail", request.getUserEmail());
            response.put("hasAuthenticatorRegistered", hasRegistered);
            
            return ResponseEntity.ok(response);
            
        } catch (SsoConfigurationException e) {
            log.error("Authenticator App configuration error: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(BaseControllerUtil.buildErrorResponse(
                    "AUTHENTICATOR_APP_CONFIG_NOT_FOUND",
                    "Authenticator App configuration not found. Please configure Authenticator App first using POST /api/authenticator-app"));
        } catch (Exception e) {
            log.error("Error checking Microsoft Authenticator registration: {}", e.getMessage(), e);
            Map<String, Object> response = BaseControllerUtil.buildErrorResponse(
                "Error checking Microsoft Authenticator registration: " + e.getMessage());
            response.put(ControllerConstants.KEY_ERROR, e.getClass().getSimpleName());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    /**
     * Validate Microsoft Authenticator MFA configuration
     * GET /api/2fa/microsoft-authenticator/validate-config
     * 
     * This endpoint validates that Microsoft Authenticator MFA is properly configured
     * with all required credentials and permissions.
     */
    @GetMapping("/microsoft-authenticator/validate-config")
    public ResponseEntity<Map<String, Object>> validateMicrosoftAuthenticatorConfig() {
        Map<String, Object> response = microsoftAuthenticatorMfaService.validateConfiguration();
        
        boolean isValid = (Boolean) response.get("valid");
        HttpStatus status = isValid ? HttpStatus.OK : HttpStatus.BAD_REQUEST;
        
        return ResponseEntity.status(status).body(response);
    }

    /**
     * Get Microsoft Authenticator MFA setup instructions
     * GET /api/2fa/microsoft-authenticator/setup-instructions
     * 
     * Returns setup instructions and requirements for Microsoft Authenticator MFA
     */
    @GetMapping("/microsoft-authenticator/setup-instructions")
    public ResponseEntity<Map<String, Object>> getSetupInstructions() {
        Map<String, Object> response = new HashMap<>();
        
        Map<String, Object> azureSetup = new HashMap<>();
        azureSetup.put("step1", "Enable Microsoft Authenticator in Azure AD");
        azureSetup.put("step1Details", "Azure Portal → Identity → Protection → Authentication Methods → Microsoft Authenticator → Enable");
        azureSetup.put("step2", "Enable Push Notifications");
        azureSetup.put("step2Details", "In Microsoft Authenticator settings, enable 'Push Notifications'");
        azureSetup.put("step3", "Enable Number Matching (Recommended)");
        azureSetup.put("step3Details", "In Microsoft Authenticator settings, enable 'Require number matching for push notifications'");
        azureSetup.put("step4", "Create Conditional Access Policy");
        azureSetup.put("step4Details", "Azure Portal → Identity → Protection → Conditional Access → New Policy → Require MFA");
        
        Map<String, Object> appRegistration = new HashMap<>();
        appRegistration.put("requiredPermissions", new String[]{
            "UserAuthenticationMethod.Read.All",
            "UserAuthenticationMethod.ReadWrite.All"
        });
        appRegistration.put("note", "These permissions require admin consent");
        
        Map<String, Object> userRegistration = new HashMap<>();
        userRegistration.put("url", "https://aka.ms/mysecurityinfo");
        userRegistration.put("instructions", "Users must register Microsoft Authenticator app via My Security Info page");
        
        response.put("azureSetup", azureSetup);
        response.put("appRegistration", appRegistration);
        response.put("userRegistration", userRegistration);
        response.put("documentation", "See MICROSOFT_AUTHENTICATOR_MFA_SETUP.md for detailed instructions");
        
        return ResponseEntity.ok(response);
    }
    
    /**
     * Builds OTP validation response with retry information.
     * @param returnBadRequestForInvalid if true, returns BAD_REQUEST for invalid OTPs; if false, always returns OK
     */
    private ResponseEntity<Map<String, Object>> buildOtpValidationResponse(
            OtpService.OtpValidationResult result, String phoneNumber, String emailAddress, boolean returnBadRequestForInvalid) {
        Map<String, Object> response = new HashMap<>();
        response.put(ControllerConstants.KEY_SUCCESS, result.isValid());
        response.put(ControllerConstants.KEY_MESSAGE, result.getMessage());
        
        if (!result.isValid()) {
            Optional<OtpVerification> otpOpt = phoneNumber != null ?
                otpRepository.findTopByPhoneNumberAndIsVerifiedFalseOrderByCreatedAtDesc(phoneNumber) :
                otpRepository.findTopByEmailAddressAndIsVerifiedFalseOrderByCreatedAtDesc(emailAddress);
            
            if (otpOpt.isPresent()) {
                OtpVerification otp = otpOpt.get();
                int remainingRetries = otp.getMaxRetries() - otp.getRetryCount();
                if (remainingRetries > 0) {
                    response.put(ControllerConstants.KEY_RETRIES_REMAINING, remainingRetries);
                }
            }
            if (returnBadRequestForInvalid) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
            }
        }
        return ResponseEntity.ok(response);
    }

    /**
     * Setup TOTP authenticator for a user
     * POST /api/2fa/authenticator/setup
     * 
     * Generates a TOTP secret and QR code for the user to scan with an authenticator app
     */
    @PostMapping("/authenticator/setup")
    public ResponseEntity<Map<String, Object>> setupAuthenticator(
            @Valid @RequestBody TotpSetupRequest request,
            HttpServletRequest httpRequest) {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            log.info("Setting up TOTP authenticator for user: {}", request.getUserId());
            
            // Get base URL from request
            String baseUrl = getBaseUrl(httpRequest);
            TotpSetupResponse response = totpService.setupTotp(request.getUserId(), request.getUserEmail(), baseUrl);
            
            boolean success = response.getSuccess() != null && response.getSuccess();
            if (success) {
                Map<String, Object> responseMap = new HashMap<>();
                responseMap.put(ControllerConstants.KEY_SUCCESS, true);
                responseMap.put(ControllerConstants.KEY_MESSAGE, response.getMessage());
                responseMap.put("secret", response.getSecret());
                responseMap.put("qrCodeUrl", response.getQrCodeUrl());
                responseMap.put("qrCodeImageUrl", response.getQrCodeImageUrl()); // URL to view QR code image
                if (response.getQrCodeBase64() != null) {
                    responseMap.put("qrCodeBase64", response.getQrCodeBase64());
                }
                return ResponseEntity.ok(responseMap);
            } else {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(BaseControllerUtil.buildErrorResponse(response.getMessage()));
            }
        }, "setting up TOTP authenticator");
    }

    /**
     * Get current expected TOTP code for verification
     * GET /api/2fa/authenticator/verify/{userId}
     * 
     * Returns the current expected TOTP code and secret for debugging/verification
     */
    @GetMapping("/authenticator/verify/{userId}")
    public ResponseEntity<Map<String, Object>> verifyTotpSetup(@PathVariable String userId) {
        try {
            Map<String, Object> response = totpService.getTotpVerificationInfo(userId);
            
                boolean totpSuccess = response != null && Boolean.TRUE.equals(response.get(ControllerConstants.KEY_SUCCESS));
                if (!totpSuccess) {
                Map<String, Object> errorResponse = new HashMap<>();
                errorResponse.put(ControllerConstants.KEY_SUCCESS, false);
                errorResponse.put(ControllerConstants.KEY_MESSAGE, response != null ? response.get(ControllerConstants.KEY_MESSAGE) : "TOTP not configured for this user");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(errorResponse);
            }
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("Error verifying TOTP setup for user {}: {}", userId, e.getMessage(), e);
                Map<String, Object> response = new HashMap<>();
            response.put(ControllerConstants.KEY_SUCCESS, false);
            response.put(ControllerConstants.KEY_MESSAGE, "Error: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    /**
     * DEV / Debug endpoint - return current expected code and timestamps for debugging only.
     * GET /api/2fa/authenticator/debug/current-code/{userId}
     * NOTE: This endpoint should only be enabled in non-production environments.
     */
    @GetMapping("/authenticator/debug/current-code/{userId}")
    public ResponseEntity<Map<String, Object>> debugCurrentCode(@PathVariable String userId) {
        try {
            Map<String, Object> response = totpService.getTotpVerificationInfo(userId);
            boolean debugSuccess = response != null && Boolean.TRUE.equals(response.get(ControllerConstants.KEY_SUCCESS));
            if (!debugSuccess) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of(ControllerConstants.KEY_SUCCESS, false, ControllerConstants.KEY_MESSAGE, "TOTP not configured or not enabled for user"));
            }

            // Add server timestamp for easier correlation with client
            response.put("serverTime", java.time.Instant.now().toString());
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("Error in debugCurrentCode for user {}: {}", userId, e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of(ControllerConstants.KEY_SUCCESS, false, ControllerConstants.KEY_MESSAGE, "Internal error"));
        }
    }

    /**
     * Get QR code image for TOTP setup
     * GET /api/2fa/authenticator/qrcode/{userId}
     * 
     * Returns a QR code image that can be scanned with an authenticator app
     */
    @GetMapping("/authenticator/qrcode/{userId}")
    public ResponseEntity<byte[]> getQrCodeImage(@PathVariable String userId) {
        try {
            byte[] qrCodeImage = totpService.getQrCodeImage(userId);
            
            if (qrCodeImage == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
            }
            
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.IMAGE_PNG);
            headers.setContentLength(qrCodeImage.length);
            headers.setCacheControl("no-cache, no-store, must-revalidate");
            headers.setPragma("no-cache");
            headers.setExpires(0);
            
            return ResponseEntity.ok()
                    .headers(headers)
                    .body(qrCodeImage);
        } catch (Exception e) {
            log.error("Error generating QR code image for user {}: {}", userId, e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    /**
     * Helper method to get base URL from request
     */
    private String getBaseUrl(HttpServletRequest request) {
        String scheme = request.getScheme();
        String serverName = request.getServerName();
        int serverPort = request.getServerPort();
        String contextPath = request.getContextPath();
        
        StringBuilder url = new StringBuilder();
        url.append(scheme).append("://").append(serverName);
        
        if ((scheme.equals("http") && serverPort != 80) || 
            (scheme.equals("https") && serverPort != 443)) {
            url.append(":").append(serverPort);
        }
        
        url.append(contextPath);
        return url.toString();
    }

    /**
     * Validate TOTP code from authenticator app
     * POST /api/2fa/authenticator/validate
     * 
     * Validates a TOTP code provided by the user's authenticator app
     */
    @PostMapping("/authenticator/validate")
    public ResponseEntity<Map<String, Object>> validateAuthenticator(@Valid @RequestBody TotpValidateRequest request) {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            log.info("Validating TOTP code for user: {}", request.getUserId());
            
            TotpValidateResponse response = totpService.validateTotp(request.getUserId(), request.getTotpCode());
            
            Map<String, Object> responseMap = new HashMap<>();
            boolean success = response.getSuccess() != null && response.getSuccess();
            responseMap.put(ControllerConstants.KEY_SUCCESS, success);
            responseMap.put(ControllerConstants.KEY_MESSAGE, response.getMessage());

            if (success) {
                return ResponseEntity.ok(responseMap);
            } else {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(responseMap);
            }
        }, "validating TOTP code");
    }

}
