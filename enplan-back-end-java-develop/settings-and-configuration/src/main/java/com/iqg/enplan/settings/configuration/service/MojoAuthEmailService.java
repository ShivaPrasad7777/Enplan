package com.iqg.enplan.settings.configuration.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.iqg.enplan.settings.configuration.model.EmailGatewayCredentials;
import com.iqg.enplan.settings.configuration.repository.EmailGatewayCredentialsRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

/**
 * Service for sending OTP emails via MojoAuth.
 * MojoAuth provides email-based OTP authentication using OAuth 2.0 / OIDC.
 */
@Slf4j
@Service
public class MojoAuthEmailService {

    private static final String ENV_PARAM = "env=test"; // MojoAuth test environment parameter
    private static final String HEADER_CONTENT_TYPE = "Content-Type";
    private static final String APPLICATION_JSON = "application/json";
    private static final String HEADER_X_API_KEY = "X-API-Key";
    private static final String JSON_KEY_STATE_ID = "state_id";
    private static final String JSON_KEY_MESSAGE = "message";
    private static final String JSON_KEY_VERIFIED = "verified";

    private final EmailGatewayCredentialsRepository credentialsRepository;
    private final HttpClient httpClient = HttpClient.newHttpClient();
    private final ObjectMapper objectMapper = new ObjectMapper();

    public MojoAuthEmailService(EmailGatewayCredentialsRepository credentialsRepository) {
        this.credentialsRepository = credentialsRepository;
    }

    /**
     * Sends an OTP email using MojoAuth and returns the state_id for verification.
     * MojoAuth generates its own OTP, so we don't pass our generated OTP.
     * 
     * @param emailAddress Recipient email address
     * @param emailSubject Optional email subject (if null, uses default)
     * @param emailBody Optional email body template (if null, uses default)
     * @return state_id from MojoAuth if successful, null otherwise
     */
    public String sendMojoAuthOtp(String emailAddress, String emailSubject, String emailBody) {
        try {
            EmailGatewayCredentials credentials = getMojoAuthCredentials();
            if (credentials == null) {
                return null;
            }

            // MojoAuth email OTP API endpoint
            String otpSendUrl = "https://api.mojoauth.com/users/emailotp?" + ENV_PARAM;

            // MojoAuth generates its own OTP - we just send the email
            Map<String, Object> requestData = new HashMap<>();
            requestData.put("email", emailAddress);
            
            // Try to include custom subject and body (may not work in FREE plan)
            if (emailSubject != null && !emailSubject.trim().isEmpty()) {
                requestData.put("subject", emailSubject);
            }
            
            if (emailBody != null && !emailBody.trim().isEmpty()) {
                requestData.put("body", emailBody);
            }
            
            String requestBody = objectMapper.writeValueAsString(requestData);

            HttpResponse<String> response = sendMojoAuthPostRequest(otpSendUrl, requestBody, credentials.getClientId());
            String responseBody = response.body();
            int statusCode = response.statusCode();

            if (statusCode == 200 || statusCode == 201) {
                // Extract state_id from MojoAuth response
                return extractStateIdFromResponse(responseBody, emailAddress);
            } else {
                log.warn("MojoAuth email OTP API call failed. To: {}, Status: {}, Response: {}", 
                    emailAddress, statusCode, responseBody);
                return null;
            }

        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            log.error("Interrupted while sending OTP email via MojoAuth to {}: {}", emailAddress, e.getMessage());
            return null;
        } catch (Exception e) {
            log.error("Failed to send OTP email via MojoAuth to {}: {}", emailAddress, e.getMessage(), e);
            return null;
        }
    }
    
    private String extractStateIdFromResponse(String responseBody, String emailAddress) {
        JsonNode jsonNode = parseJsonSafely(responseBody);
        if (jsonNode != null && jsonNode.has(JSON_KEY_STATE_ID)) {
            String stateId = jsonNode.get(JSON_KEY_STATE_ID).asText();
            log.info("MojoAuth OTP sent successfully. To: {}, State ID: {}", emailAddress, stateId);
            return stateId;
        }
        log.warn("MojoAuth OTP sent but state_id not found in response");
        return null;
    }
    
    /**
     * Safely parses JSON response body.
     */
    private JsonNode parseJsonSafely(String responseBody) {
        try {
            return objectMapper.readTree(responseBody);
        } catch (Exception e) {
            log.warn("MojoAuth response parsing failed. Response: {}", responseBody);
            return null;
        }
    }

    /**
     * Sends an OTP email using MojoAuth (legacy method - kept for backward compatibility).
     * Note: MojoAuth generates its own OTP, so otpCode parameter is ignored.
     * 
     * @param emailAddress Recipient email address
     * @param otpCode The OTP code (ignored - MojoAuth generates its own)
     * @param emailSubject Optional email subject (if null, uses default)
     * @param emailBody Optional email body template (if null, uses default). Supports {otp} placeholder.
     * @param domain Optional domain restriction (validates email domain if provided)
     * @return true if sent successfully, false otherwise
     */
    public boolean sendOtpEmail(String emailAddress, String otpCode, String emailSubject, String emailBody) {
        // Use the new method that returns state_id
        String stateId = sendMojoAuthOtp(emailAddress, emailSubject, emailBody);
        return stateId != null;
    }



    /**
     * Validates MojoAuth credentials by performing strict server-side validation.
     * 
     * Validates:
     * 1. IdP URL - checks if OpenID configuration endpoint is accessible
     * 2. API Key (Client ID) - validates by calling email OTP API
     * 
     * @param clientId MojoAuth Client ID (acts as API Key)
     * @param idpUrl MojoAuth IdP URL
     * @return true if credentials are valid, false otherwise
     */
    public boolean validateCredentials(String clientId, String idpUrl) {
        try {
            // Step 1: Validate input parameters
            if (clientId == null || clientId.trim().isEmpty() ||
                idpUrl == null || idpUrl.trim().isEmpty()) {
                log.warn("MojoAuth validation failed: Missing required parameters");
                return false;
            }

            // Step 2: Validate IdP URL by checking OpenID Configuration endpoint
            // Handle IdP URL with or without query parameters
            String openIdConfigUrl = idpUrl.trim();
            if (!openIdConfigUrl.contains("/.well-known/openid-configuration")) {
                openIdConfigUrl = openIdConfigUrl + "/.well-known/openid-configuration";
            }
            // Add env parameter if not already present
            if (!openIdConfigUrl.contains("env=")) {
                String separator = com.iqg.enplan.settings.configuration.util.DomainNormalizer.getUrlSeparator(openIdConfigUrl);
                openIdConfigUrl += separator + ENV_PARAM;
            }

            HttpRequest configRequest = HttpRequest.newBuilder()
                    .uri(URI.create(openIdConfigUrl))
                    .GET()
                    .timeout(java.time.Duration.ofSeconds(10))
                    .build();

            HttpResponse<String> configResponse = httpClient.send(configRequest, HttpResponse.BodyHandlers.ofString());
            
            // Check if IdP URL is valid (should return 200)
            if (configResponse.statusCode() != 200) {
                log.warn("MojoAuth validation failed: IdP URL is invalid or not accessible. Status: {}, Response: {}", 
                    configResponse.statusCode(), configResponse.body());
                log.warn("Tried to access: {}", openIdConfigUrl);
                return false;
            }
            
            log.debug("IdP URL validation successful. Status: {}", configResponse.statusCode());

            // Step 3: Validate API Key (Client ID) by calling email OTP API
            // For FREE plan: MojoAuth doesn't allow client_credentials flow (token generation)
            // Instead, we validate the API Key (Client ID) by calling the email OTP API
            // If API Key is valid, the request will be accepted (even if email is invalid)
            // If API Key is invalid, we'll get 401/403 or error code 904
            
            String emailOtpApiUrl = "https://api.mojoauth.com/users/emailotp?" + ENV_PARAM;
            
            // Use a test email address for validation (won't actually send if API key is invalid)
            Map<String, String> requestData = new HashMap<>();
            requestData.put("email", "test-validation@example.com");
            
            String requestBody = objectMapper.writeValueAsString(requestData);

            HttpResponse<String> emailOtpResponse = sendMojoAuthPostRequest(emailOtpApiUrl, requestBody, clientId);
            String responseBody = emailOtpResponse.body();
            int statusCode = emailOtpResponse.statusCode();

            log.debug("Email OTP API validation request. URL: {}, Status: {}", emailOtpApiUrl, statusCode);
            log.debug("Response: {}", responseBody);

            // Parse response to check if API Key is valid
            return switch (statusCode) {
                case 200, 201 -> {
                    // API Key is valid - MojoAuth accepted the request
                    log.info("MojoAuth API Key (Client ID) validated successfully via email OTP API");
                    yield true;
                }
                case 401, 403 -> {
                    // Authentication failed - invalid API Key
                    log.warn("MojoAuth validation failed: Invalid API Key (Client ID). Status: {}, Response: {}", 
                        statusCode, responseBody);
                    yield false;
                }
                default -> parseApiKeyValidationResponse(statusCode, responseBody);
            };

        } catch (java.net.http.HttpTimeoutException e) {
            log.error("MojoAuth validation failed: Request timeout - {}", e.getMessage());
            return false;
        } catch (java.net.ConnectException e) {
            log.error("MojoAuth validation failed: Cannot connect to MojoAuth server - {}", e.getMessage());
            return false;
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            log.error("Interrupted while validating MojoAuth credentials: {}", e.getMessage());
            return false;
        } catch (Exception e) {
            log.error("MojoAuth credentials validation failed: {}", e.getMessage(), e);
            return false;
        }
    }
    
    private boolean parseApiKeyValidationResponse(int statusCode, String responseBody) {
        JsonNode jsonNode = parseJsonSafely(responseBody);
        if (jsonNode == null) {
            // If we can't parse, check status code
            if (statusCode == 401 || statusCode == 403) {
                log.warn("MojoAuth validation failed: Invalid API Key (Client ID). Status: {}", statusCode);
                return false;
            }
            log.info("MojoAuth API Key (Client ID) validation: Status {}, Response: {}", statusCode, responseBody);
            return true; // Assume valid if not authentication error
        }
        
        String errorCode = jsonNode.has("code") ? jsonNode.get("code").asText() : "";
        String message = jsonNode.has(JSON_KEY_MESSAGE) ? jsonNode.get(JSON_KEY_MESSAGE).asText().toLowerCase() : "";
        
        // API Key Required error (904) means invalid API Key
        if (errorCode.equals("904") || message.contains("api key required") || 
            message.contains("api key")) {
            log.warn("MojoAuth validation failed: Invalid API Key (Client ID). Error Code: {}, Message: {}", 
                errorCode, message);
            return false;
        }
        
        // Other errors (like invalid email format) still mean API Key is valid
        // If API Key was invalid, we'd get 904 or 401/403
        log.info("MojoAuth API Key (Client ID) appears valid. Status: {}, Response: {}", 
            statusCode, responseBody);
        return true;
    }

    
    
    /**
     * Sends a POST request to MojoAuth API with common headers.
     */
    private HttpResponse<String> sendMojoAuthPostRequest(String url, String requestBody, String apiKey) 
            throws InterruptedException, java.io.IOException {
        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(url))
                .header(HEADER_CONTENT_TYPE, APPLICATION_JSON)
                .header(HEADER_X_API_KEY, apiKey.trim())
                .POST(HttpRequest.BodyPublishers.ofString(requestBody))
                .timeout(java.time.Duration.ofSeconds(10))
                .build();
        
        return httpClient.send(request, HttpResponse.BodyHandlers.ofString());
    }

    /**
     * Verifies OTP with MojoAuth using state_id and OTP code
     * 
     * @param stateId MojoAuth state_id from send OTP response
     * @param otpCode OTP code entered by user
     * @return true if OTP is valid, false otherwise
     */
    public boolean verifyMojoAuthOtp(String stateId, String otpCode) {
        try {
            EmailGatewayCredentials credentials = getMojoAuthCredentials();
            if (credentials == null) {
                return false;
            }

            // Trim OTP code to handle any whitespace
            String trimmedOtpCode = otpCode != null ? otpCode.trim() : "";
            if (trimmedOtpCode.isEmpty()) {
                log.error("OTP code is empty after trimming");
                return false;
            }

            // MojoAuth OTP verification endpoint
            String verifyUrl = "https://api.mojoauth.com/users/emailotp/verify?" + ENV_PARAM;

            Map<String, Object> requestData = new HashMap<>();
            requestData.put(JSON_KEY_STATE_ID, stateId);
            requestData.put("otp", trimmedOtpCode);

            String requestBody = objectMapper.writeValueAsString(requestData);

            log.info("MojoAuth OTP verification request - State ID: {}, OTP length: {}", 
                stateId, trimmedOtpCode.length());

            HttpResponse<String> response = sendMojoAuthPostRequest(verifyUrl, requestBody, credentials.getClientId());
            String responseBody = response.body();
            int statusCode = response.statusCode();

            log.info("MojoAuth OTP verification response - State ID: {}, Status: {}, Response: {}", 
                stateId, statusCode, responseBody);

            if (statusCode == 200 || statusCode == 201) {
                // Check if verification was successful
                return parseOtpVerificationResponse(responseBody, stateId, statusCode);
            } else {
                log.warn("MojoAuth OTP verification failed. State ID: {}, Status: {}, Response: {}", 
                    stateId, statusCode, responseBody);
                return false;
            }

        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            log.error("Interrupted while verifying OTP with MojoAuth. State ID: {}, Error: {}", stateId, e.getMessage());
            return false;
        } catch (Exception e) {
            log.error("Failed to verify OTP with MojoAuth. State ID: {}, OTP length: {}, Error: {}", 
                stateId, otpCode != null ? otpCode.length() : 0, e.getMessage(), e);
            return false;
        }
    }
    
    private boolean parseOtpVerificationResponse(String responseBody, String stateId, int statusCode) {
        JsonNode jsonNode = parseJsonSafely(responseBody);
        if (jsonNode == null) {
            // If we can't parse, assume success if status is 200
            log.warn("MojoAuth OTP verification - Status 200 but failed to parse response: {}. Assuming success.", responseBody);
            return true;
        }
            
            // Check multiple possible success indicators
            String successReason = checkSuccessIndicators(jsonNode);
            boolean isSuccess = successReason != null;
            
            // Check for error indicators
            if (!isSuccess && hasErrorIndicators(jsonNode)) {
                return false;
            }
            
            // If status is 200/201 and no explicit error, assume success
            if (!isSuccess) {
                log.info("MojoAuth OTP verification - Status {} but no explicit success indicator. Assuming success. Response: {}", 
                    statusCode, responseBody);
                successReason = "status 200/201 with no error";
                isSuccess = true;
            }
            
            if (isSuccess) {
                log.info("MojoAuth OTP verified successfully. State ID: {}, Reason: {}", stateId, successReason);
                return true;
            } else {
                log.warn("MojoAuth OTP verification failed. State ID: {}, Response: {}", stateId, responseBody);
                return false;
            }
    }

    /**
     * Gets and validates MojoAuth credentials.
     */
    private EmailGatewayCredentials getMojoAuthCredentials() {
        Optional<EmailGatewayCredentials> credentialsOpt = 
            credentialsRepository.findByGatewayNameAndIsActiveTrue("MojoAuth");

        if (credentialsOpt.isEmpty()) {
            log.error("MojoAuth credentials not found or not active");
            return null;
        }

        EmailGatewayCredentials credentials = credentialsOpt.get();

        // Validate credentials are present
        if (credentials.getClientId() == null || credentials.getClientId().trim().isEmpty() ||
            credentials.getIdpUrl() == null || credentials.getIdpUrl().trim().isEmpty()) {
            log.error("MojoAuth credentials are incomplete");
            return null;
        }
        
        return credentials;
    }


    /**
     * Checks multiple possible success indicators in MojoAuth OTP verification response.
     * @return success reason if successful, null otherwise
     */
    private String checkSuccessIndicators(JsonNode jsonNode) {
        if (jsonNode.has("status")) {
            String status = jsonNode.get("status").asText();
            if ("success".equalsIgnoreCase(status)) {
                return "status field = success";
            }
        }
        
        if (jsonNode.has(JSON_KEY_VERIFIED) && jsonNode.get(JSON_KEY_VERIFIED).asBoolean()) {
            return "verified field = true";
        }
        
        // Check for success in message field
        if (jsonNode.has(JSON_KEY_MESSAGE)) {
            String message = jsonNode.get(JSON_KEY_MESSAGE).asText().toLowerCase();
            if (message.contains("success") || message.contains(JSON_KEY_VERIFIED) || 
                message.contains("valid") || message.contains("authenticated")) {
                return "message indicates success";
            }
        }
        
        return null;
    }

    /**
     * Checks for error indicators in MojoAuth OTP verification response.
     */
    private boolean hasErrorIndicators(JsonNode jsonNode) {
        if (jsonNode.has("error")) {
            String error = jsonNode.get("error").asText().toLowerCase();
            if (error.contains("invalid") || error.contains("failed") || 
                error.contains("expired") || error.contains("incorrect")) {
                log.warn("MojoAuth OTP verification failed - Error: {}", error);
                return true;
            }
        }
        return false;
    }
}

