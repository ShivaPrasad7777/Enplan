package com.iqg.enplan.settings.configuration.service;

import com.twilio.Twilio;
import com.twilio.rest.api.v2010.account.Message;
import com.twilio.type.PhoneNumber;
import com.iqg.enplan.settings.configuration.exception.ChannelIntegrationException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import com.iqg.enplan.settings.configuration.model.SmsGatewayCredentials;
import com.iqg.enplan.settings.configuration.repository.SmsGatewayCredentialsRepository;

import java.util.Optional;
import com.iqg.enplan.settings.configuration.controller.ControllerConstants;

@Slf4j
@Service
@RequiredArgsConstructor
public class TwilioSmsService {

    private final SmsGatewayCredentialsRepository credentialsRepository;
    private static final String TWILIO_PROVIDER_NAME = "Twilio";

    /**
     * Sends an OTP SMS using Twilio
     * @param phoneNumber Recipient phone number (E.164 format: +1234567890)
     * @param otpCode The OTP code to send
     * @return true if sent successfully, false otherwise
     */
    public boolean sendOtpSms(String phoneNumber, String otpCode) {
        try {
            Optional<SmsGatewayCredentials> credentialsOpt = 
                credentialsRepository.findByGatewayNameAndIsActiveTrue(TWILIO_PROVIDER_NAME);
            
            if (credentialsOpt.isEmpty()) {
                log.error("Twilio credentials not found or not active");
                return false;
            }

            SmsGatewayCredentials credentials = credentialsOpt.get();
            
            // Initialize Twilio with credentials (thread-safe, can be called multiple times)
            Twilio.init(credentials.getAccountSid(), credentials.getAuthToken());
            
            // Create message
            String messageBody = String.format("Your OTP code is: %s. This code will expire in a few minutes.", otpCode);
            
            Message message = Message.creator(
                    new PhoneNumber(phoneNumber),
                    new PhoneNumber(credentials.getPhoneNumber()),
                    messageBody
            ).create();
            
            log.info("OTP SMS sent successfully. Message SID: {}, To: {}, Status: {}", 
                message.getSid(), phoneNumber, message.getStatus());
            return true;
            
        } catch (com.twilio.exception.ApiException e) {
            log.error("Twilio API error sending OTP SMS to {}: {} - {}", 
                phoneNumber, e.getCode(), e.getMessage());
            return false;
        } catch (Exception e) {
            log.error("Failed to send OTP SMS to {}: {}", phoneNumber, e.getMessage(), e);
            return false;
        }
    }

    /**
     * Sends a general SMS notification using Twilio
     * @param phoneNumber Recipient phone number (E.164 format: +1234567890)
     * @param messageText The message text to send
     * @return Message SID if sent successfully, null otherwise
     */
    public String sendSms(String phoneNumber, String messageText) {
        try {
            Optional<SmsGatewayCredentials> credentialsOpt = 
                credentialsRepository.findByGatewayNameAndIsActiveTrue(TWILIO_PROVIDER_NAME);
            
            if (credentialsOpt.isEmpty()) {
                log.error("Twilio credentials not found or not active");
                throw new ChannelIntegrationException("Twilio credentials not found or not active. Please configure Twilio credentials first.", TWILIO_PROVIDER_NAME);
            }

            SmsGatewayCredentials credentials = credentialsOpt.get();
            
            // Initialize Twilio with credentials (thread-safe, can be called multiple times)
            Twilio.init(credentials.getAccountSid(), credentials.getAuthToken());
            
            // Create and send message
            Message message = Message.creator(
                    new PhoneNumber(phoneNumber),
                    new PhoneNumber(credentials.getPhoneNumber()),
                    messageText
            ).create();
            
            log.info("SMS notification sent successfully. Message SID: {}, To: {}, Status: {}", 
                message.getSid(), phoneNumber, message.getStatus());
            return message.getSid();
            
        } catch (com.twilio.exception.ApiException e) {
            log.error("Twilio API error sending SMS to {}: {} - {}", 
                phoneNumber, e.getCode(), e.getMessage());
            throw new ChannelIntegrationException("Failed to send SMS: " + e.getMessage() + " (Code: " + e.getCode() + ")", ControllerConstants.GATEWAY_TWILIO, e);
        } catch (Exception e) {
            log.error("Failed to send SMS to {}: {}", phoneNumber, e.getMessage(), e);
            throw new ChannelIntegrationException("Failed to send SMS: " + e.getMessage(), ControllerConstants.GATEWAY_TWILIO, e);
        }
    }

    /**
     * Validates Twilio credentials by attempting to list messages from Twilio API.
     * This makes an actual API call to Twilio servers to verify credentials.
     * @param accountSid Twilio Account SID
     * @param authToken Twilio Auth Token
     * @param phoneNumber Twilio Phone Number
     * @return true if credentials are valid, false otherwise
     */
    public boolean validateCredentials(String accountSid, String authToken, String phoneNumber) {
        try {
            // Initialize Twilio with test credentials
            Twilio.init(accountSid, authToken);
            
            // Validate credentials by trying to list messages (lightweight API call)
            // This will fail with 401 if credentials are invalid
            return validateCredentialsByReadingMessages(accountSid);
        } catch (com.twilio.exception.AuthenticationException e) {
            log.error("Twilio authentication failed: Invalid credentials");
            return false;
        } catch (com.twilio.exception.ApiException e) {
            if (e.getStatusCode() != null && (e.getStatusCode() == 401 || e.getStatusCode() == 403)) {
                log.error("Twilio credentials validation failed: Unauthorized/Forbidden ({})", e.getStatusCode());
                return false;
            }
            // Check error message for auth-related errors
            String errorMessage = e.getMessage();
            if (errorMessage != null && (
                errorMessage.toLowerCase().contains("authentication") ||
                errorMessage.toLowerCase().contains("unauthorized") ||
                errorMessage.toLowerCase().contains("forbidden"))) {
                log.error("Twilio credentials validation failed: Authentication error");
                return false;
            }
            // Unknown API errors - don't assume valid
            log.error("Twilio API error during validation (status: {}): {}", 
                e.getStatusCode(), e.getMessage());
            return false;
        } catch (Exception e) {
            log.error("Twilio credentials validation failed: {}", e.getMessage());
            return false;
        }
    }
    
    /**
     * Validates credentials by attempting to read messages from Twilio API.
     */
    private boolean validateCredentialsByReadingMessages(String accountSid) {
        try {
            // Try to read messages - this will fail with 401 if credentials are invalid
            // We use limit(1) to minimize API usage
            // read() returns ResourceSet, we just need to call it to trigger the API call
            Message.reader().limit(1).read();
            
            // If we get here without exception, credentials are valid
            log.info("Twilio credentials validated successfully for account: {}", accountSid);
            return true;
            
        } catch (com.twilio.exception.AuthenticationException e) {
            log.error("Twilio authentication failed: Invalid credentials");
            return false;
        } catch (com.twilio.exception.ApiException e) {
            return handleApiExceptionForValidation(e);
        }
    }
    
    private boolean handleApiExceptionForValidation(com.twilio.exception.ApiException e) {
        // Check for 401 Unauthorized or 403 Forbidden
        if (e.getStatusCode() != null && (e.getStatusCode() == 401 || e.getStatusCode() == 403)) {
            log.error("Twilio credentials validation failed: Unauthorized/Forbidden (HTTP {})", e.getStatusCode());
            return false;
        }
        
        // For other API errors, check if it's an auth issue
        if (isAuthenticationError(e)) {
            return false;
        }
        
        // For other errors (like 404, 500, etc.), we need to be careful
        // If we get a non-auth error, it might mean credentials are valid but resource doesn't exist
        // However, for validation purposes, we should be strict
        // Only return true if we successfully read messages
        // Since we got an exception, credentials are likely invalid
        log.warn("Twilio API error during validation (status: {}, code: {}): {}. Assuming invalid credentials to be safe.", 
            e.getStatusCode(), e.getCode(), e.getMessage());
        return false;
    }
    
    private boolean isAuthenticationError(com.twilio.exception.ApiException e) {
        String errorMessage = e.getMessage();
        Integer errorCode = e.getCode();
        
        if (errorMessage != null) {
            String lowerErrorMessage = errorMessage.toLowerCase();
            if (lowerErrorMessage.contains("authentication") ||
                lowerErrorMessage.contains("unauthorized") ||
                lowerErrorMessage.contains("forbidden") ||
                (lowerErrorMessage.contains("invalid") && lowerErrorMessage.contains("credential")) ||
                lowerErrorMessage.contains("invalid account") ||
                lowerErrorMessage.contains("bad credentials")) {
                log.error("Twilio credentials validation failed: Authentication error - {}", errorMessage);
                return true;
            }
        }
        
        // Check error code for auth-related codes
        // Twilio error codes: 20003 = Authentication Error
        if (errorCode != null && errorCode == 20003) {
            log.error("Twilio credentials validation failed: Authentication error (code 20003)");
            return true;
        }
        
        return false;
    }
}

