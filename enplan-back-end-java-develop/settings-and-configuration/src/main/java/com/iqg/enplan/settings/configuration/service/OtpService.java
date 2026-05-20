package com.iqg.enplan.settings.configuration.service;

import com.iqg.enplan.settings.configuration.exception.OtpException;
import com.iqg.enplan.settings.configuration.model.EmailGatewayCredentials;
import com.iqg.enplan.settings.configuration.model.OtpVerification;
import com.iqg.enplan.settings.configuration.model.TwoFactorAuthConfig;
import com.iqg.enplan.settings.configuration.repository.EmailGatewayCredentialsRepository;
import com.iqg.enplan.settings.configuration.repository.OtpVerificationRepository;
import com.iqg.enplan.settings.configuration.repository.TwoFactorAuthConfigRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.iqg.enplan.settings.configuration.controller.ControllerConstants;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Slf4j
@Service
@RequiredArgsConstructor
public class OtpService {

    private final OtpVerificationRepository otpRepository;
    private final TwoFactorAuthConfigRepository configRepository;
    private final EmailGatewayCredentialsRepository credentialsRepository;
    private final TwilioSmsService twilioSmsService;
    private final NexmoSmsService nexmoSmsService;
    private final MojoAuthEmailService mojoAuthEmailService;
    private final MailersendEmailService mailersendEmailService;

    private static final SecureRandom secureRandom = new SecureRandom();
    private static final int DEFAULT_OTP_EXPIRY_SECONDS = 300; // 5 minutes
    private static final int DEFAULT_OTP_RETRY_LIMIT = 3;
    
    // Error messages
    private static final String MSG_OTP_EXPIRED = "OTP has expired. Please request a new one.";
    private static final String MSG_MAX_RETRY_LIMIT_EXCEEDED = "Maximum retry limit (%d) exceeded. Please request a new OTP.";
    private static final String MSG_INVALID_OTP_REMAINING = "Invalid OTP. %d attempts remaining.";
    private static final String MSG_OTP_VALIDATED_SUCCESS = "OTP validated successfully.";
    private static final String MSG_ERROR_VALIDATING_OTP = "Error validating OTP. Please try again.";
    
    // Log messages
    private static final String LOG_MSG_EMAIL = "Email";
    private static final String LOG_MSG_NO_EMAIL_2FA_CONFIG = "No active Email 2FA configuration found";
    private static final String LOG_MSG_MULTIPLE_EMAIL_2FA_CONFIGS = "Multiple Email 2FA configurations found ({}). Using the most recent one (ID: {})";
    private static final String LOG_MSG_EMAIL_2FA_CONFIG_NULL = "Email 2FA config found but emailDetails is null. Using defaults.";
    private static final String LOG_MSG_USING_EMAIL_DETAILS = "Using email details from database - Subject: {}, Body: {}";
    private static final String LOG_MSG_DEFAULT = "Default";
    private static final String LOG_MSG_CUSTOM = "Custom";
    private static final String LOG_MSG_OTP_EXPIRY_NOT_CONFIGURED = "OTP expiry time not configured, using default: 300 seconds";
    private static final String LOG_MSG_RETRY_LIMIT_NOT_CONFIGURED = "Retry limit not configured, using default: 3";
    private static final String LOG_MSG_OTP_CONFIGURATION = "OTP configuration - Expiry: {} seconds, Retry Limit: {}";
    private static final String MSG_MAX_RETRY_LIMIT_EXCEEDED_SIMPLE = "Maximum retry limit exceeded. Please request a new OTP.";

    /**
     * Generates and sends OTP to the given phone number
     * @param phoneNumber Phone number in E.164 format
     * @param sessionId Optional session ID for tracking
     * @return OTP code if sent successfully, null otherwise
     */
    @Transactional
    public String generateAndSendOtp(String phoneNumber, String sessionId) {
        try {
            // Get active 2FA config
            Optional<TwoFactorAuthConfig> configOpt = configRepository.findAll().stream()
                .filter(config -> "SMS".equalsIgnoreCase(config.getAuthenticationMethod()))
                .findFirst();

            if (configOpt.isEmpty()) {
                log.error("No active SMS 2FA configuration found");
                return null;
            }

            TwoFactorAuthConfig config = configOpt.get();
            
            // Get SMS gateway from config
            String smsGateway = config.getSmsDetails() != null ? 
                config.getSmsDetails().getSmsGateway() : "Twilio"; // Default to Twilio
            
            // Get expiry and retry limit from config (defaults used; model no longer contains fields)
            Integer otpExpirySeconds = DEFAULT_OTP_EXPIRY_SECONDS;
            Integer retryLimit = DEFAULT_OTP_RETRY_LIMIT;

            // Prepare OTP (generate, calculate expiry, invalidate previous, create record)
            OtpPreparationResult preparation = preparePhoneOtp(phoneNumber, otpExpirySeconds, retryLimit, sessionId);
            if (preparation == null) {
                return null;
            }
            
            // Send OTP via SMS based on gateway (Twilio or Nexmo)
            boolean sent = false;
            if ("Nexmo".equalsIgnoreCase(smsGateway)) {
                sent = nexmoSmsService.sendOtpSms(phoneNumber, preparation.otpCode);
                log.info("Using Nexmo gateway for OTP delivery");
            } else {
                // Default to Twilio
                sent = twilioSmsService.sendOtpSms(phoneNumber, preparation.otpCode);
                log.info("Using Twilio gateway for OTP delivery");
            }
            
            if (!sent) {
                log.error("Failed to send OTP SMS to {} via {}", phoneNumber, smsGateway);
                return null;
            }
            
            log.info("OTP generated and sent successfully to {} via {}", phoneNumber, smsGateway);
            return preparation.otpCode;
            
        } catch (Exception e) {
            log.error("Error generating and sending OTP: {}", e.getMessage(), e);
            return null;
        }
    }

    /**
     * Validates the OTP code for the given phone number
     * @param phoneNumber Phone number in E.164 format
     * @param otpCode OTP code to validate
     * @return Validation result with message
     */
    @Transactional
    public OtpValidationResult validateOtp(String phoneNumber, String otpCode) {
        try {
            // Find the OTP record
            Optional<OtpVerification> otpOpt = 
                otpRepository.findByPhoneNumberAndOtpCodeAndIsVerifiedFalseAndIsExpiredFalse(
                    phoneNumber, otpCode);
            
            if (otpOpt.isEmpty()) {
                // Check if there's an existing OTP that might be expired or exceeded retries
                Optional<OtpVerification> existingOpt = 
                    otpRepository.findTopByPhoneNumberAndIsVerifiedFalseOrderByCreatedAtDesc(phoneNumber);
                
                if (existingOpt.isPresent()) {
                    OtpVerification existing = existingOpt.get();
                    
                    // Check if expired
                    if (existing.getExpiresAt().isBefore(LocalDateTime.now())) {
                        existing.setIsExpired(true);
                        otpRepository.save(existing);
                        return new OtpValidationResult(false, MSG_OTP_EXPIRED);
                    }
                    
                    // Check retry limit
                    if (existing.getRetryCount() >= existing.getMaxRetries()) {
                        return new OtpValidationResult(false, 
                            String.format(MSG_MAX_RETRY_LIMIT_EXCEEDED, 
                                existing.getMaxRetries()));
                    }
                    
                    // Increment retry count
                    existing.setRetryCount(existing.getRetryCount() + 1);
                    otpRepository.save(existing);
                    
                    return new OtpValidationResult(false, 
                        String.format(MSG_INVALID_OTP_REMAINING, 
                            existing.getMaxRetries() - existing.getRetryCount()));
                }
                
                return new OtpValidationResult(false, "Invalid OTP code.");
            }
            
            OtpVerification otp = otpOpt.get();
            
            // Check if expired
            if (otp.getExpiresAt().isBefore(LocalDateTime.now())) {
                otp.setIsExpired(true);
                otpRepository.save(otp);
                return new OtpValidationResult(false, MSG_OTP_EXPIRED);
            }
            
            // Check retry limit
            if (otp.getRetryCount() >= otp.getMaxRetries()) {
                return new OtpValidationResult(false, 
                    String.format(MSG_MAX_RETRY_LIMIT_EXCEEDED, 
                        otp.getMaxRetries()));
            }
            
            // Mark as verified
            otp.setIsVerified(true);
            otpRepository.save(otp);
            
            log.info("OTP validated successfully for {}", phoneNumber);
            return new OtpValidationResult(true, MSG_OTP_VALIDATED_SUCCESS);
            
        } catch (Exception e) {
            log.error("Error validating OTP: {}", e.getMessage(), e);
            return new OtpValidationResult(false, MSG_ERROR_VALIDATING_OTP);
        }
    }

    /**
     * Generates and sends OTP using Nexmo (Vonage) SMS gateway directly.
     * This method bypasses the gateway selection logic and always uses Nexmo.
     * 
     * @param phoneNumber Phone number in E.164 format
     * @param sessionId Optional session ID for tracking
     * @return OTP code if sent successfully, null otherwise
     */
    @Transactional
    public String generateAndSendOtpViaNexmo(String phoneNumber, String sessionId) {
        try {
            // Get active 2FA config for expiry and retry limit
            Optional<TwoFactorAuthConfig> configOpt = configRepository.findAll().stream()
                .filter(config -> "SMS".equalsIgnoreCase(config.getAuthenticationMethod()))
                .findFirst();

                // Get expiry and retry limit from config (or use defaults)
            Integer otpExpirySeconds = DEFAULT_OTP_EXPIRY_SECONDS; // Default 5 minutes
            Integer retryLimit = DEFAULT_OTP_RETRY_LIMIT; // Default 3 retries
            
            if (configOpt.isPresent()) {
                TwoFactorAuthConfig config = configOpt.get();
                // Config model no longer contains explicit expiry/retry fields; keep defaults
            }

            // Prepare OTP (generate, calculate expiry, invalidate previous, create record)
            OtpPreparationResult preparation = preparePhoneOtp(phoneNumber, otpExpirySeconds, retryLimit, sessionId);
            if (preparation == null) {
                return null;
            }
            
            // Send OTP via Nexmo SMS (always use Nexmo)
            log.info("Sending OTP via Nexmo (forced) to: {}", phoneNumber);
            boolean sent = nexmoSmsService.sendOtpSms(phoneNumber, preparation.otpCode);
            
            if (!sent) {
                log.error("Failed to send OTP SMS to {} via Nexmo", phoneNumber);
                return null;
            }
            
            log.info("OTP generated and sent successfully to {} via Nexmo", phoneNumber);
            return preparation.otpCode;
            
        } catch (Exception e) {
            log.error("Error generating and sending OTP via Nexmo: {}", e.getMessage(), e);
            return null;
        }
    }

    /**
     * Generates and sends OTP to the given email address
     * @param emailAddress Recipient email address
     * @param sessionId Optional session ID for tracking
     * @return OTP code if sent successfully, null otherwise
     */
    @Transactional
    public String generateAndSendOtpEmail(String emailAddress, String sessionId) {
        try {
            // Get active 2FA config for Email with email details
            TwoFactorAuthConfig config = getEmail2FaConfig();
            if (config == null) {
                return null;
            }
            
            // Get expiry and retry limit from config
            Integer otpExpirySeconds = validateOtpExpiry(DEFAULT_OTP_EXPIRY_SECONDS);
            Integer retryLimit = validateRetryLimit(DEFAULT_OTP_RETRY_LIMIT);

            // Get email details (subject, body, domain) from config (MANDATORY validation)
            EmailDetails emailDetails = extractEmailDetails(config);
            
            log.info(LOG_MSG_OTP_CONFIGURATION, otpExpirySeconds, retryLimit);

            // Prepare OTP (generate, calculate expiry, invalidate previous, create record)
            OtpPreparationResult preparation = prepareEmailOtp(emailAddress, otpExpirySeconds, retryLimit, sessionId);
            if (preparation == null) {
                return null;
            }
            
            // Send OTP via MojoAuth Email with custom subject and body
            log.info("Sending OTP via MojoAuth Email to: {}", emailAddress);
            boolean sent = mojoAuthEmailService.sendOtpEmail(emailAddress, preparation.otpCode, emailDetails.subject, emailDetails.body);
            
            if (!sent) {
                log.error("Failed to send OTP email to {} via MojoAuth", emailAddress);
                return null;
            }
            
            log.info("OTP generated and sent successfully to {} via MojoAuth Email", emailAddress);
            return preparation.otpCode;
            
        } catch (Exception e) {
            log.error("Error generating and sending OTP email: {}", e.getMessage(), e);
            return null;
        }
    }

    /**
     * Validates the OTP code for the given email address
     * @param emailAddress Email address
     * @param otpCode OTP code to validate
     * @return Validation result with message
     */
    @Transactional
    public OtpValidationResult validateOtpEmail(String emailAddress, String otpCode) {
        return validateOtpEmailInternal(emailAddress, otpCode);
    }
    
    private OtpValidationResult checkExpired(OtpVerification otp) {
        if (otp.getExpiresAt().isBefore(LocalDateTime.now())) {
            otp.setIsExpired(true);
            otpRepository.save(otp);
            return new OtpValidationResult(false, MSG_OTP_EXPIRED);
        }
        return null;
    }
    
    private OtpValidationResult checkRetryLimit(OtpVerification otp) {
        if (otp.getRetryCount() >= otp.getMaxRetries()) {
            return new OtpValidationResult(false, 
                String.format(MSG_MAX_RETRY_LIMIT_EXCEEDED, otp.getMaxRetries()));
        }
        return null;
    }
    
    private boolean isMojoAuthOtp(OtpVerification otp) {
        return (otp.getStateId() != null && !otp.getStateId().trim().isEmpty()) || 
               "MOJOAUTH".equals(otp.getOtpCode());
    }
    
    private OtpValidationResult validateMojoAuthOtp(OtpVerification otp, String otpCode, String emailAddress) {
        log.info("Detected MojoAuth OTP, verifying with MojoAuth API. Email: {}", emailAddress);
        boolean mojoAuthVerified = mojoAuthEmailService.verifyMojoAuthOtp(otp.getStateId(), otpCode);
        
        if (!mojoAuthVerified) {
            return handleInvalidOtp(otp);
        }
        
        markAsVerified(otp);
        log.info("MojoAuth OTP validated successfully for email: {}", emailAddress);
        return new OtpValidationResult(true, MSG_OTP_VALIDATED_SUCCESS);
    }
    
    private OtpValidationResult validateRegularOtp(OtpVerification otp, String otpCode, String emailAddress) {
        if (!otpCode.equals(otp.getOtpCode())) {
            return handleInvalidOtp(otp);
        }
        
        markAsVerified(otp);
        log.info("OTP validated successfully for email: {}", emailAddress);
        return new OtpValidationResult(true, MSG_OTP_VALIDATED_SUCCESS);
    }
    
    private OtpValidationResult handleInvalidOtp(OtpVerification otp) {
        otp.setRetryCount(otp.getRetryCount() + 1);
        otpRepository.save(otp);
        
        int remainingRetries = otp.getMaxRetries() - otp.getRetryCount();
        if (remainingRetries > 0) {
            return new OtpValidationResult(false, 
                String.format(MSG_INVALID_OTP_REMAINING, remainingRetries));
        }
        return new OtpValidationResult(false, MSG_MAX_RETRY_LIMIT_EXCEEDED_SIMPLE);
    }
    
    private void markAsVerified(OtpVerification otp) {
        otp.setIsVerified(true);
        otpRepository.save(otp);
    }

    /**
     * Generates and sends OTP via MojoAuth (MojoAuth generates its own OTP)
     * Stores state_id for verification and enforces retry limit and expiry from database
     * 
     * @param emailAddress Recipient email address
     * @param sessionId Optional session ID for tracking
     * @return state_id from MojoAuth if successful, null otherwise
     */
    @Transactional
    public String generateAndSendMojoAuthOtp(String emailAddress, String sessionId) {
        try {
            // Get active 2FA config for Email with email details
            TwoFactorAuthConfig config = getEmail2FaConfig();
            if (config == null) {
                return null;
            }
            
            // Get expiry and retry limit from config
            Integer otpExpirySeconds = validateOtpExpiry(DEFAULT_OTP_EXPIRY_SECONDS);
            Integer retryLimit = validateRetryLimit(DEFAULT_OTP_RETRY_LIMIT);

            // Get email details (subject, body, domain) from config
            EmailDetails emailDetails = extractEmailDetails(config);
            
            log.info(LOG_MSG_OTP_CONFIGURATION, otpExpirySeconds, retryLimit);

            // Invalidate previous unverified OTPs for this email address
            invalidatePreviousOtps(emailAddress);
            
            // Send OTP via MojoAuth (MojoAuth generates its own OTP)
            log.info("Sending OTP via MojoAuth Email to: {}", emailAddress);
            String stateId = mojoAuthEmailService.sendMojoAuthOtp(emailAddress, emailDetails.subject, emailDetails.body);
            
            if (stateId == null || stateId.trim().isEmpty()) {
                log.error("Failed to send OTP email to {} via MojoAuth", emailAddress);
                return null;
            }
            
            // Calculate expiry time
            LocalDateTime now = LocalDateTime.now();
            LocalDateTime expiresAt = now.plusSeconds(otpExpirySeconds);
            
            // Create OTP record with state_id (MojoAuth's OTP will be verified via state_id)
            OtpVerification otpVerification = createMojoAuthOtpVerification(emailAddress, stateId, now, expiresAt, retryLimit, sessionId);
            otpRepository.save(otpVerification);
            
            log.info("MojoAuth OTP sent successfully. Email: {}, State ID: {}, Expires in: {} seconds", 
                emailAddress, stateId, otpExpirySeconds);
            return stateId;
            
        } catch (Exception e) {
            log.error("Error generating and sending MojoAuth OTP email: {}", e.getMessage(), e);
            return null;
        }
    }

    /**
     * Validates MojoAuth OTP using state_id and OTP code
     * Enforces retry limit and expiry time from database before calling MojoAuth
     * 
     * @param emailAddress Email address
     * @param otpCode OTP code from email (MojoAuth generated)
     * @return Validation result with message
     */
    @Transactional
    public OtpValidationResult validateMojoAuthOtp(String emailAddress, String otpCode) {
        try {
            // Find the OTP record by email and state_id
            Optional<OtpVerification> otpOpt = 
                otpRepository.findTopByEmailAddressAndIsVerifiedFalseOrderByCreatedAtDesc(emailAddress);
            
            if (otpOpt.isEmpty()) {
                return new OtpValidationResult(false, "No OTP found for this email address. Please request a new OTP.");
            }
            
            OtpVerification otp = otpOpt.get();
            
            // Check if expired (enforce expiry from database)
            if (otp.getExpiresAt().isBefore(LocalDateTime.now())) {
                otp.setIsExpired(true);
                otpRepository.save(otp);
                return new OtpValidationResult(false, MSG_OTP_EXPIRED);
            }
            
            // Check retry limit (enforce retry limit from database)
            if (otp.getRetryCount() >= otp.getMaxRetries()) {
                return new OtpValidationResult(false, 
                    String.format(MSG_MAX_RETRY_LIMIT_EXCEEDED, 
                        otp.getMaxRetries()));
            }
            
            // Verify OTP with MojoAuth using state_id
            if (otp.getStateId() == null || otp.getStateId().trim().isEmpty()) {
                log.error("State ID not found for OTP verification. Email: {}", emailAddress);
                return new OtpValidationResult(false, "OTP verification failed. Please request a new OTP.");
            }
            
            boolean mojoAuthVerified = mojoAuthEmailService.verifyMojoAuthOtp(otp.getStateId(), otpCode);
            
            if (!mojoAuthVerified) {
                // Increment retry count
                otp.setRetryCount(otp.getRetryCount() + 1);
                otpRepository.save(otp);
                
                int remainingRetries = otp.getMaxRetries() - otp.getRetryCount();
                if (remainingRetries > 0) {
                    return new OtpValidationResult(false, 
                        String.format(MSG_INVALID_OTP_REMAINING, remainingRetries));
                } else {
                    return new OtpValidationResult(false, 
                        MSG_MAX_RETRY_LIMIT_EXCEEDED_SIMPLE);
                }
            }
            
            // Mark as verified
            otp.setIsVerified(true);
            otpRepository.save(otp);
            
            log.info("MojoAuth OTP validated successfully for email: {}", emailAddress);
            return new OtpValidationResult(true, MSG_OTP_VALIDATED_SUCCESS);
            
        } catch (Exception e) {
            log.error("Error validating MojoAuth OTP: {}", e.getMessage(), e);
            return new OtpValidationResult(false, MSG_ERROR_VALIDATING_OTP);
        }
    }

    /**
     * Generates and sends OTP via Mailersend email service with custom subject and body.
     * Mailersend allows full customization of email subject and body.
     * Free tier: 500 emails/month (100/day), can send to ANY email address.
     * 
     * @param emailAddress Recipient email address
     * @param sessionId Optional session ID for tracking
     * @return OTP code if sent successfully, null otherwise
     */
    @Transactional
    public String generateAndSendMailersendOtp(String emailAddress, String sessionId) {
        try {
            // Validate email address format
            if (emailAddress == null || emailAddress.trim().isEmpty() || !emailAddress.contains("@")) {
                throw new OtpException("Invalid email address format: " + emailAddress, "INVALID_EMAIL");
            }
            
            // Check if Mailersend credentials are configured
            Optional<EmailGatewayCredentials> mailersendCredsCheck = 
                credentialsRepository.findByGatewayNameAndIsActiveTrue(ControllerConstants.GATEWAY_MAILERSEND);
            if (mailersendCredsCheck.isEmpty()) {
                log.error("Mailersend credentials not found or not active");
                throw new OtpException("Mailersend credentials are not configured. Please save credentials first using POST /api/email-gateway/mailersend/credentials", "CREDENTIALS_NOT_FOUND");
            }
            
            EmailGatewayCredentials creds = mailersendCredsCheck.get();
            // Check new field first, fallback to old field for backward compatibility
            String apiToken = creds.getApiToken();
            if (apiToken == null || apiToken.trim().isEmpty()) {
                apiToken = creds.getClientId();
            }
            if (apiToken == null || apiToken.trim().isEmpty()) {
                log.error("Mailersend API token is missing");
                throw new OtpException("Mailersend API token is not configured. Please save credentials with a valid API token.", "API_TOKEN_MISSING");
            }
            
            // Get active 2FA config for Email with email details eagerly loaded
            // Get the most recent config if multiple exist
            java.util.List<TwoFactorAuthConfig> configs = configRepository.findByAuthenticationMethodWithEmailDetails(LOG_MSG_EMAIL);

            if (configs == null || configs.isEmpty()) {
                log.error(LOG_MSG_NO_EMAIL_2FA_CONFIG);
                throw new OtpException("No Email 2FA configuration found. Please create a 2FA configuration with authenticationMethod='Email' first using POST /api/2fa", "CONFIG_NOT_FOUND");
            }

            // Use the most recent config (first in list since we order by ID DESC)
            TwoFactorAuthConfig config = configs.get(0);
            if (configs.size() > 1) {
                log.warn(LOG_MSG_MULTIPLE_EMAIL_2FA_CONFIGS, 
                    configs.size(), config.getId());
            }
            
            // Get expiry and retry limit from config
            Integer otpExpirySeconds = DEFAULT_OTP_EXPIRY_SECONDS;
            Integer retryLimit = DEFAULT_OTP_RETRY_LIMIT;

            // Get email details (subject, body) from config
            EmailDetails emailDetails = extractEmailDetails(config);
            
            // Validate retry limit and expiry time are set
            otpExpirySeconds = validateOtpExpiry(otpExpirySeconds);
            retryLimit = validateRetryLimit(retryLimit);
            
            log.info(LOG_MSG_OTP_CONFIGURATION, otpExpirySeconds, retryLimit);

            // Prepare OTP (generate, calculate expiry, invalidate previous, create record)
            OtpPreparationResult preparation = prepareEmailOtp(emailAddress, otpExpirySeconds, retryLimit, sessionId);
            if (preparation == null) {
                return null;
            }
            
            // Get from email from Mailersend credentials
            String fromEmail = getMailersendFromEmail();
            
            // Send OTP via Mailersend Email with custom subject and body
            log.info("Sending OTP via Mailersend Email to: {}", emailAddress);
            sendMailersendOtpEmail(emailAddress, preparation.otpCode, emailDetails.subject, emailDetails.body, fromEmail);
            
            log.info("OTP generated and sent successfully to {} via Mailersend Email", emailAddress);
            return preparation.otpCode;
            
        } catch (OtpException e) {
            // Re-throw OtpException to preserve specific error messages
            throw e;
        } catch (Exception e) {
            log.error("Unexpected error generating and sending Mailersend OTP email: {}", e.getMessage(), e);
            throw new OtpException("Unexpected error while sending OTP: " + e.getMessage(), "UNEXPECTED_ERROR");
        }
    }

    /**
     * Validates the OTP code for Mailersend email OTP (same validation logic as regular email OTP).
     * @param emailAddress Email address
     * @param otpCode OTP code to validate
     * @return Validation result with message
     */
    @Transactional
    public OtpValidationResult validateMailersendOtp(String emailAddress, String otpCode) {
        // Mailersend OTP validation uses the same logic as regular email OTP
        // since we generate and store the OTP ourselves
        return validateOtpEmailInternal(emailAddress, otpCode);
    }
    
    /**
     * Internal method to validate email OTP (extracted to avoid self-invocation transaction issue)
     */
    private OtpValidationResult validateOtpEmailInternal(String emailAddress, String otpCode) {
        try {
            Optional<OtpVerification> otpOpt = 
                otpRepository.findTopByEmailAddressAndIsVerifiedFalseOrderByCreatedAtDesc(emailAddress);
            
            if (otpOpt.isEmpty()) {
                return new OtpValidationResult(false, "No OTP found for this email address. Please request a new OTP.");
            }
            
            OtpVerification otp = otpOpt.get();
            
            OtpValidationResult expiredCheck = checkExpired(otp);
            if (expiredCheck != null) {
                return expiredCheck;
            }
            
            OtpValidationResult retryCheck = checkRetryLimit(otp);
            if (retryCheck != null) {
                return retryCheck;
            }
            
            if (isMojoAuthOtp(otp)) {
                return validateMojoAuthOtp(otp, otpCode, emailAddress);
            }
            
            return validateRegularOtp(otp, otpCode, emailAddress);
            
        } catch (Exception e) {
            log.error("Error validating OTP email: {}", e.getMessage(), e);
            return new OtpValidationResult(false, MSG_ERROR_VALIDATING_OTP);
        }
    }

    /**
     * Sends OTP email via Mailersend service, handling exceptions appropriately.
     */
    private void sendMailersendOtpEmail(String emailAddress, String otpCode, 
                                       String emailSubject, String emailBody, String fromEmail) {
        try {
            boolean sent = mailersendEmailService.sendOtpEmail(emailAddress, otpCode, emailSubject, emailBody, fromEmail);
            
            if (!sent) {
                log.error("Failed to send OTP email to {} via Mailersend. Check Mailersend API response in logs.", emailAddress);
                throw new OtpException(
                    "Failed to send OTP email via Mailersend API. Common causes: 1) Invalid API token, 2) Daily/monthly email limit exceeded (free tier: 100/day, 500/month), 3) Invalid from email address, 4) Mailersend account requires identity verification. Check application logs for detailed error from Mailersend API.", 
                    "SEND_FAILED");
            }
        } catch (RuntimeException e) {
            // Catch Mailersend API errors and include them in the OtpException
            log.error("Mailersend API error when sending OTP to {}: {}", emailAddress, e.getMessage());
            throw new OtpException(
                "Failed to send OTP email via Mailersend API: " + e.getMessage() + 
                ". Common causes: 1) Invalid API token, 2) Daily/monthly email limit exceeded (free tier: 100/day, 500/month), 3) Invalid from email address, 4) Mailersend account requires identity verification.", 
                "SEND_FAILED");
        }
    }


    /**
     * Generates a random 6-digit OTP
     */
    private String generateOtp() {
        int otp = 100000 + secureRandom.nextInt(900000); // 6-digit OTP
        return String.valueOf(otp);
    }

    /**
     * Result class for OTP validation
     */
    public static class OtpValidationResult {
        private boolean valid;
        private String message;

        public OtpValidationResult(boolean valid, String message) {
            this.valid = valid;
            this.message = message;
        }

        public boolean isValid() {
            return valid;
        }

        public String getMessage() {
            return message;
        }
    }

    /**
     * Helper class to hold email details.
     */
    private static class EmailDetails {
        String subject;
        String body;
    }

    /**
     * Extracts email details from 2FA config.
     */
    private EmailDetails extractEmailDetails(TwoFactorAuthConfig config) {
        EmailDetails details = new EmailDetails();
        if (config.getEmailDetails() == null) {
            log.warn(LOG_MSG_EMAIL_2FA_CONFIG_NULL);
        } else {
            details.subject = config.getEmailDetails().getEmailSubject();
            details.body = config.getEmailDetails().getEmailBody();
            
            log.info(LOG_MSG_USING_EMAIL_DETAILS, 
                details.subject != null ? details.subject : LOG_MSG_DEFAULT, 
                details.body != null ? LOG_MSG_CUSTOM : LOG_MSG_DEFAULT);
        }
        return details;
    }

    /**
     * Validates and sets default OTP expiry time.
     */
    private Integer validateOtpExpiry(Integer otpExpirySeconds) {
        if (otpExpirySeconds == null || otpExpirySeconds <= 0) {
            log.warn(LOG_MSG_OTP_EXPIRY_NOT_CONFIGURED);
            return 300;
        }
        return otpExpirySeconds;
    }

    /**
     * Validates and sets default retry limit.
     */
    private Integer validateRetryLimit(Integer retryLimit) {
        if (retryLimit == null || retryLimit <= 0) {
            log.warn(LOG_MSG_RETRY_LIMIT_NOT_CONFIGURED);
            return 3;
        }
        return retryLimit;
    }

    /**
     * Invalidates previous unverified OTPs for the given email address.
     */
    private void invalidatePreviousOtps(String emailAddress) {
        Optional<OtpVerification> existingOpt = 
            otpRepository.findTopByEmailAddressAndIsVerifiedFalseOrderByCreatedAtDesc(emailAddress);
        
        if (existingOpt.isPresent()) {
            OtpVerification existing = existingOpt.get();
            existing.setIsExpired(true);
            otpRepository.save(existing);
        }
    }
    
    /**
     * Invalidates previous unverified OTPs for the given phone number.
     */
    private void invalidatePreviousPhoneOtps(String phoneNumber) {
        Optional<OtpVerification> existingOpt = 
            otpRepository.findTopByPhoneNumberAndIsVerifiedFalseOrderByCreatedAtDesc(phoneNumber);
        
        if (existingOpt.isPresent()) {
            OtpVerification existing = existingOpt.get();
            existing.setIsExpired(true);
            otpRepository.save(existing);
        }
    }
    
    /**
     * Creates a new OTP verification record for phone number.
     */
    private OtpVerification createPhoneOtpVerification(String phoneNumber, String otpCode, 
                                                       LocalDateTime now, LocalDateTime expiresAt, 
                                                       Integer retryLimit, String sessionId) {
        OtpVerification otpVerification = createBaseOtpVerification(now, expiresAt, retryLimit, sessionId);
        otpVerification.setPhoneNumber(phoneNumber);
        otpVerification.setOtpCode(otpCode);
        return otpVerification;
    }
    
    /**
     * Creates base OTP verification record with common fields.
     */
    private OtpVerification createBaseOtpVerification(LocalDateTime now, LocalDateTime expiresAt, 
                                                      Integer retryLimit, String sessionId) {
        OtpVerification otpVerification = new OtpVerification();
        otpVerification.setCreatedAt(now);
        otpVerification.setExpiresAt(expiresAt);
        otpVerification.setRetryCount(0);
        otpVerification.setMaxRetries(retryLimit);
        otpVerification.setIsVerified(false);
        otpVerification.setIsExpired(false);
        otpVerification.setSessionId(sessionId);
        return otpVerification;
    }

    /**
     * Gets the from email address from Mailersend credentials.
     */
    private String getMailersendFromEmail() {
        Optional<EmailGatewayCredentials> mailersendCredsOpt = 
            credentialsRepository.findByGatewayNameAndIsActiveTrue(ControllerConstants.GATEWAY_MAILERSEND);
        if (mailersendCredsOpt.isPresent() && mailersendCredsOpt.get().getIdpUrl() != null) {
            return mailersendCredsOpt.get().getIdpUrl().trim();
        }
        return null;
    }

    /**
     * Creates a new OTP verification record.
     */
    private OtpVerification createOtpVerification(String emailAddress, String otpCode, 
                                                   LocalDateTime now, LocalDateTime expiresAt, 
                                                   Integer retryLimit, String sessionId) {
        OtpVerification otpVerification = createBaseOtpVerification(now, expiresAt, retryLimit, sessionId);
        otpVerification.setEmailAddress(emailAddress);
        otpVerification.setOtpCode(otpCode);
        return otpVerification;
    }
    
    // Config model no longer contains explicit expiry/retry fields; defaults are defined as constants.
    
    /**
     * Helper class to hold OTP preparation results.
     */
    private static class OtpPreparationResult {
        final String otpCode;
        final LocalDateTime now;
        final LocalDateTime expiresAt;
        final OtpVerification otpVerification;
        
        OtpPreparationResult(String otpCode, LocalDateTime now, LocalDateTime expiresAt, OtpVerification otpVerification) {
            this.otpCode = otpCode;
            this.now = now;
            this.expiresAt = expiresAt;
            this.otpVerification = otpVerification;
        }
    }
    
    /**
     * Prepares OTP for phone number: generates OTP, calculates expiry, invalidates previous, creates record.
     */
    private OtpPreparationResult preparePhoneOtp(String phoneNumber, Integer otpExpirySeconds, 
                                                  Integer retryLimit, String sessionId) {
        // Generate OTP
        String otpCode = generateOtp();
        
        // Calculate expiry time
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime expiresAt = now.plusSeconds(otpExpirySeconds);
        
        // Invalidate previous unverified OTPs for this phone number
        invalidatePreviousPhoneOtps(phoneNumber);
        
        // Create new OTP record
        OtpVerification otpVerification = createPhoneOtpVerification(phoneNumber, otpCode, now, expiresAt, retryLimit, sessionId);
        otpRepository.save(otpVerification);
        
        return new OtpPreparationResult(otpCode, now, expiresAt, otpVerification);
    }
    
    /**
     * Prepares OTP for email address: generates OTP, calculates expiry, invalidates previous, creates record.
     */
    private OtpPreparationResult prepareEmailOtp(String emailAddress, Integer otpExpirySeconds, 
                                                 Integer retryLimit, String sessionId) {
        // Generate OTP
        String otpCode = generateOtp();
        
        // Calculate expiry time
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime expiresAt = now.plusSeconds(otpExpirySeconds);
        
        // Invalidate previous unverified OTPs for this email address
        invalidatePreviousOtps(emailAddress);
        
        // Create new OTP record
        OtpVerification otpVerification = createOtpVerification(emailAddress, otpCode, now, expiresAt, retryLimit, sessionId);
        otpRepository.save(otpVerification);
        
        return new OtpPreparationResult(otpCode, now, expiresAt, otpVerification);
    }
    
    /**
     * Gets active Email 2FA config with email details.
     * @return Config or null if not found
     */
    private TwoFactorAuthConfig getEmail2FaConfig() {
        java.util.List<TwoFactorAuthConfig> configs = configRepository.findByAuthenticationMethodWithEmailDetails(LOG_MSG_EMAIL);

        if (configs == null || configs.isEmpty()) {
            log.error(LOG_MSG_NO_EMAIL_2FA_CONFIG);
            return null;
        }

        // Use the most recent config (first in list since we order by ID DESC)
        TwoFactorAuthConfig config = configs.get(0);
        if (configs.size() > 1) {
            log.warn(LOG_MSG_MULTIPLE_EMAIL_2FA_CONFIGS, 
                configs.size(), config.getId());
        }
        return config;
    }
    
    /**
     * Creates a MojoAuth OTP verification record with state_id.
     */
    private OtpVerification createMojoAuthOtpVerification(String emailAddress, String stateId,
                                                          LocalDateTime now, LocalDateTime expiresAt,
                                                          Integer retryLimit, String sessionId) {
        OtpVerification otpVerification = createBaseOtpVerification(now, expiresAt, retryLimit, sessionId);
        otpVerification.setEmailAddress(emailAddress);
        otpVerification.setOtpCode("MOJOAUTH"); // Placeholder - actual OTP is verified via MojoAuth API
        otpVerification.setStateId(stateId); // Store MojoAuth state_id
        return otpVerification;
    }
}

