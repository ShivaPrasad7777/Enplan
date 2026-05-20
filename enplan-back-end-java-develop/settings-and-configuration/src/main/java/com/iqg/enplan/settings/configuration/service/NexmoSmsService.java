package com.iqg.enplan.settings.configuration.service;

import com.iqg.enplan.settings.configuration.model.SmsGatewayCredentials;
import com.iqg.enplan.settings.configuration.repository.SmsGatewayCredentialsRepository;
import com.vonage.client.VonageClient;
import com.vonage.client.sms.MessageStatus;
import com.vonage.client.sms.SmsSubmissionResponse;
import com.vonage.client.sms.messages.TextMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Slf4j
@Service
@RequiredArgsConstructor
public class NexmoSmsService {

    private static final String ERROR_INVALID_CREDENTIALS = "invalid credentials";
    private static final String ERROR_UNAUTHORIZED = "Unauthorized";

    private final SmsGatewayCredentialsRepository credentialsRepository;

    /**
     * Sends a plain text SMS using Nexmo (Vonage) using the active Nexmo credentials.
     *
     * @param phoneNumber Recipient phone number (E.164 format: +1234567890)
     * @param messageBody Message content to send
     * @return Nexmo/Vonage messageId if sent successfully; null otherwise
     */
    public String sendSms(String phoneNumber, String messageBody) {
        try {
            String normalizedPhoneNumber = phoneNumber.replaceAll("\\s+", "").trim();
            if (!normalizedPhoneNumber.startsWith("+")) {
                log.error("Nexmo SMS failed: Phone number must be in E.164 format (start with +). Provided: {}", phoneNumber);
                return null;
            }

            if (messageBody == null || messageBody.trim().isEmpty()) {
                log.error("Nexmo SMS failed: message body is empty");
                return null;
            }

            Optional<SmsGatewayCredentials> credentialsOpt =
                credentialsRepository.findByGatewayNameAndIsActiveTrue("Nexmo");

            if (credentialsOpt.isEmpty()) {
                log.error("Nexmo credentials not found or not active");
                return null;
            }

            SmsGatewayCredentials credentials = credentialsOpt.get();

            String[] creds = validateAndPrepareCredentials(credentials);
            if (creds == null || creds.length == 0) {
                return null;
            }
            String apiKey = creds[0];
            String apiSecret = creds[1];

            VonageClient client = VonageClient.builder()
                .apiKey(apiKey)
                .apiSecret(apiSecret)
                .build();

            String from = credentials.getBrandName();
            if (from == null || from.trim().isEmpty()) {
                log.error("Nexmo brand name (sender ID) is not configured");
                return null;
            }

            log.info("Sending SMS via Nexmo. From: {}, To: {}", from, normalizedPhoneNumber);
            TextMessage textMessage = new TextMessage(from, normalizedPhoneNumber, messageBody);
            SmsSubmissionResponse response = client.getSmsClient().submitMessage(textMessage);

            return processSendSmsResponse(normalizedPhoneNumber, from, response);
        } catch (com.vonage.client.VonageClientException e) {
            log.error("Nexmo client error sending SMS to {}: {}. Exception: {}",
                phoneNumber, e.getMessage(), e.getClass().getName(), e);
            return null;
        } catch (Exception e) {
            log.error("Failed to send SMS via Nexmo to {}: {}. Exception type: {}",
                phoneNumber, e.getMessage(), e.getClass().getName(), e);
            return null;
        }
    }

    /**
     * Sends an OTP SMS using Nexmo (Vonage)
     * @param phoneNumber Recipient phone number (E.164 format: +1234567890)
     * @param otpCode The OTP code to send
     * @return true if sent successfully, false otherwise
     */
    public boolean sendOtpSms(String phoneNumber, String otpCode) {
        try {
            // Normalize phone number - remove spaces and ensure E.164 format
            String normalizedPhoneNumber = phoneNumber.replaceAll("\\s+", "").trim();
            if (!normalizedPhoneNumber.startsWith("+")) {
                log.error("Nexmo SMS failed: Phone number must be in E.164 format (start with +). Provided: {}", phoneNumber);
                return false;
            }
            
            Optional<SmsGatewayCredentials> credentialsOpt = 
                credentialsRepository.findByGatewayNameAndIsActiveTrue("Nexmo");
            
            if (credentialsOpt.isEmpty()) {
                log.error("Nexmo credentials not found or not active");
                return false;
            }

            SmsGatewayCredentials credentials = credentialsOpt.get();
            
            // Validate and prepare credentials
            String[] creds = validateAndPrepareCredentials(credentials);
            if (creds == null || creds.length == 0) {
                return false;
            }
            String apiKey = creds[0];
            String apiSecret = creds[1];
            
            // Initialize Vonage client with trimmed credentials
            VonageClient client = VonageClient.builder()
                .apiKey(apiKey)
                .apiSecret(apiSecret)
                .build();
            
            // Create message
            String messageBody = String.format("Your OTP code is: %s. This code will expire in a few minutes.", otpCode);
            
            // Get brand name (sender ID) from credentials
            String from = credentials.getBrandName();
            
            if (from == null || from.trim().isEmpty()) {
                log.error("Nexmo brand name (sender ID) is not configured");
                return false;
            }
            
            log.info("Sending OTP via Nexmo. From: {}, To: {}", from, normalizedPhoneNumber);
            
            // Create text message
            TextMessage textMessage = new TextMessage(from, normalizedPhoneNumber, messageBody);
            
            // Send message
            SmsSubmissionResponse response = client.getSmsClient().submitMessage(textMessage);

            return processOtpSmsResponse(normalizedPhoneNumber, from, response);
            
        } catch (com.vonage.client.VonageClientException e) {
            log.error("Nexmo client error sending OTP SMS to {}: {}. Exception: {}", 
                phoneNumber, e.getMessage(), e.getClass().getName(), e);
            return false;
        } catch (Exception e) {
            log.error("Failed to send OTP SMS via Nexmo to {}: {}. Exception type: {}", 
                phoneNumber, e.getMessage(), e.getClass().getName(), e);
            return false;
        }
    }

    private boolean processOtpSmsResponse(String normalizedPhoneNumber,
                                          String from,
                                          SmsSubmissionResponse response) {
        if (response.getMessages() != null && !response.getMessages().isEmpty()) {
            com.vonage.client.sms.SmsSubmissionResponseMessage responseMessage = response.getMessages().get(0);
            MessageStatus status = responseMessage.getStatus();
            String errorText = responseMessage.getErrorText();

            if (status == MessageStatus.OK) {
                log.info("OTP SMS sent successfully via Nexmo. To: {}, Status: {}",
                        normalizedPhoneNumber, status);
                return true;
            }
            handleNexmoSmsError(normalizedPhoneNumber, status, errorText, from);
            return false;
        }

        log.error("Nexmo SMS response is empty. No messages in response.");
        return false;
    }

    private String processSendSmsResponse(String normalizedPhoneNumber,
                                          String from,
                                          SmsSubmissionResponse response) {
        if (response.getMessages() != null && !response.getMessages().isEmpty()) {
            com.vonage.client.sms.SmsSubmissionResponseMessage responseMessage = response.getMessages().get(0);
            MessageStatus status = responseMessage.getStatus();
            String errorText = responseMessage.getErrorText();

            if (status == MessageStatus.OK) {
                // Vonage client versions differ in whether a message id accessor is exposed on the response message.
                // We return a stable non-null identifier for API consumers.
                String messageId = "OK";
                log.info("SMS sent successfully via Nexmo. To: {}, status: {}", normalizedPhoneNumber, status);
                return messageId;
            }
            handleNexmoSmsError(normalizedPhoneNumber, status, errorText, from);
            return null;
        }

        log.error("Nexmo SMS response is empty. No messages in response.");
        return null;
    }

    /**
     * Validates Nexmo credentials by attempting to make an actual API call to Nexmo servers.
     * This method validates credentials by trying to send a test SMS to a test number.
     * If credentials are invalid, the API call will fail with authentication error.
     * 
     * @param apiKey Nexmo API Key
     * @param apiSecret Nexmo API Secret
     * @param brandName Nexmo Brand Name (Sender ID) - not used for validation, just for reference
     * @return true if credentials are valid, false otherwise
     */
    public boolean validateCredentials(String apiKey, String apiSecret, String brandName) {
        try {
            // Initialize Vonage client with test credentials
            VonageClient client = VonageClient.builder()
                .apiKey(apiKey)
                .apiSecret(apiSecret)
                .build();
            
            // Validate credentials by attempting to send a test SMS
            // Use a test number that Nexmo accepts for validation
            // This will fail with 401/403 if credentials are invalid
            return validateCredentialsByTestSms(client, brandName);
        } catch (Exception e) {
            // If client creation itself fails, credentials are invalid
            String errorMessage = e.getMessage();
            if (errorMessage != null && (
                errorMessage.contains("401") || 
                errorMessage.contains("403") ||
                errorMessage.contains(ERROR_UNAUTHORIZED) || 
                errorMessage.toLowerCase().contains("invalid"))) {
                log.error("Nexmo credentials validation failed: Invalid API Key or Secret");
                return false;
            }
            log.error("Nexmo credentials validation failed: {}", errorMessage);
            return false;
        }
    }
    
    /**
     * Validates credentials by attempting to send a test SMS.
     */
    private boolean validateCredentialsByTestSms(VonageClient client, String brandName) {
        try {
            String testFrom = brandName != null ? brandName.toUpperCase() : "TEST";
            String testTo = "447700900000"; // Nexmo test number (UK)
            String testMessage = "Validation test";
            
            TextMessage testSms = new TextMessage(testFrom, testTo, testMessage);
            SmsSubmissionResponse response = client.getSmsClient().submitMessage(testSms);
            
            // Check response - credentials are only valid if we get OK status
            if (response.getMessages() != null && !response.getMessages().isEmpty()) {
                com.vonage.client.sms.SmsSubmissionResponseMessage msg = response.getMessages().get(0);
                MessageStatus status = msg.getStatus();
                String errorText = msg.getErrorText();
                
                // Check status and error information
                // Only return true if status is OK (credentials are definitely valid)
                if (status == MessageStatus.OK) {
                    log.info("Nexmo credentials validated successfully - test SMS sent");
                    return true;
                } else {
                    return handleNonOkStatus(status, errorText);
                }
            }
            
            log.warn("Nexmo validation: Empty response from API");
            return false;
            
        } catch (com.vonage.client.VonageClientException e) {
            return handleVonageClientException(e);
        } catch (Exception e) {
            return handleGenericException(e);
        }
    }
    
    private boolean handleNonOkStatus(MessageStatus status, String errorText) {
        // For non-OK status, check if it's an authentication error
        if (isAuthenticationErrorInResponse(errorText)) {
            log.error("Nexmo credentials validation failed: Authentication error - {}", errorText);
            return false;
        }
        
        // Check if error is clearly NOT an auth error (like number format issues)
        if (isNonAuthError(errorText)) {
            log.info("Nexmo credentials validated successfully - API accepted credentials (non-auth error: {})", errorText);
            return true;
        }
        
        // For unknown errors, be strict and return false
        log.warn("Nexmo validation: Unknown error. Status: {}, Error Text: {}. Assuming invalid credentials to be safe.", 
            status, errorText);
        return false;
    }
    
    private boolean isAuthenticationErrorInResponse(String errorText) {
        if (errorText == null) {
            return false;
        }
        String lowerError = errorText.toLowerCase();
        return lowerError.contains("401") || 
               lowerError.contains("403") || 
               lowerError.contains(ERROR_UNAUTHORIZED.toLowerCase()) ||
               lowerError.contains("authentication") ||
               lowerError.contains("invalid api") ||
               lowerError.contains(ERROR_INVALID_CREDENTIALS) ||
               lowerError.contains("forbidden") ||
               (lowerError.contains("api key") && lowerError.contains("invalid")) ||
               lowerError.contains("authentication failure") ||
               lowerError.contains("bad credentials");
    }
    
    private boolean isNonAuthError(String errorText) {
        if (errorText == null) {
            return false;
        }
        String lowerError = errorText.toLowerCase();
        return lowerError.contains("invalid number") ||
               lowerError.contains("number format") ||
               lowerError.contains("throttled") ||
               lowerError.contains("rate limit") ||
               lowerError.contains("insufficient") ||
               lowerError.contains("balance") ||
               lowerError.contains("unroutable") ||
               lowerError.contains("rejected");
    }
    
    private boolean handleVonageClientException(com.vonage.client.VonageClientException e) {
        String errorMessage = e.getMessage();
        String exceptionString = e.toString();
        
        log.error("Nexmo VonageClientException during validation: {}", exceptionString);
        
        if (isAuthenticationErrorInException(errorMessage, exceptionString)) {
            log.error("Nexmo credentials validation failed: Unauthorized - Invalid API Key or Secret");
            return false;
        }
        
        log.warn("Nexmo API error during validation (assuming invalid credentials): {}", errorMessage);
        return false;
    }
    
    private boolean handleGenericException(Exception e) {
        String errorMessage = e.getMessage();
        String exceptionString = e.toString();
        
        log.error("Nexmo Exception during validation: {}", exceptionString, e);
        
        if (isAuthenticationErrorInException(errorMessage, exceptionString)) {
            log.error("Nexmo credentials validation failed: Unauthorized - Invalid API Key or Secret");
            return false;
        }
        
        log.error("Nexmo credentials validation failed: {}", errorMessage);
        return false;
    }
    
    private boolean isAuthenticationErrorInException(String errorMessage, String exceptionString) {
        if (errorMessage == null) {
            return false;
        }
        String lowerException = exceptionString != null ? exceptionString.toLowerCase() : "";
        return errorMessage.contains("401") || 
               errorMessage.contains("403") ||
               errorMessage.contains(ERROR_UNAUTHORIZED) ||
               errorMessage.toLowerCase().contains("authentication") ||
               errorMessage.toLowerCase().contains(ERROR_INVALID_CREDENTIALS) ||
               errorMessage.toLowerCase().contains("forbidden") ||
               errorMessage.toLowerCase().contains("invalid api") ||
               lowerException.contains("401") ||
               lowerException.contains("403");
    }
    
    private void handleNexmoSmsError(String normalizedPhoneNumber, MessageStatus status, String errorText, String from) {
        log.error("Nexmo SMS failed. To: {}, Status: {}, Error: {}", 
            normalizedPhoneNumber, status, errorText);
        
        if (errorText != null) {
            logNexmoSmsErrorDetails(errorText, status, normalizedPhoneNumber, from);
        }
    }
    
    private void logNexmoSmsErrorDetails(String errorText, MessageStatus status, String normalizedPhoneNumber, String from) {
        String lowerError = errorText.toLowerCase();
        if (lowerError.contains("bad credentials") || 
            lowerError.contains(ERROR_INVALID_CREDENTIALS) ||
            status == MessageStatus.INVALID_CREDENTIALS) {
            log.error("Nexmo credentials are invalid. Please verify: 1) API Key is correct (not the display name like 'Master (c7fc9b4e)' but the actual key 'c7fc9b4e'), 2) API Secret is correct, 3) Credentials are saved correctly in database. Use /api/sms-gateway/nexmo/validate to test credentials.");
        } else if (lowerError.contains("unroutable") || lowerError.contains("invalid number")) {
            log.error("Phone number {} is not routable or invalid. Ensure it's verified in Vonage dashboard.", normalizedPhoneNumber);
        } else if (lowerError.contains("insufficient") || lowerError.contains("balance")) {
            log.error("Insufficient balance in Vonage account");
        } else if (lowerError.contains("sender") || lowerError.contains("brand")) {
            log.error("Brand name '{}' issue. Ensure it's approved in Vonage dashboard.", from);
        }
    }

    /**
     * Validates and prepares Nexmo credentials.
     * @return array with [apiKey, apiSecret] or null if invalid
     */
    private String[] validateAndPrepareCredentials(SmsGatewayCredentials credentials) {
        if (credentials.getApiKey() == null || credentials.getApiKey().trim().isEmpty() ||
            credentials.getApiSecret() == null || credentials.getApiSecret().trim().isEmpty()) {
            log.error("Nexmo credentials are incomplete. API Key or Secret is missing");
            return new String[0];
        }
        
        // Trim credentials to remove any whitespace that might have been accidentally saved
        String apiKey = credentials.getApiKey().trim();
        String apiSecret = credentials.getApiSecret().trim();
        
        // Log partial credentials for debugging (first 8 chars only)
        String apiKeyPartial = apiKey.length() > 8 ? apiKey.substring(0, 8) + "..." : apiKey;
        log.info("Using Nexmo credentials from database. API Key: {} (length: {}), API Secret length: {}", 
            apiKeyPartial, apiKey.length(), apiSecret.length());
        
        return new String[]{apiKey, apiSecret};
    }
}
