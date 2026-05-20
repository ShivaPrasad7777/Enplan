package com.iqg.enplan.settings.configuration.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.iqg.enplan.settings.configuration.exception.ChannelIntegrationException;
import com.iqg.enplan.settings.configuration.model.EmailGatewayCredentials;
import com.iqg.enplan.settings.configuration.repository.EmailGatewayCredentialsRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import com.iqg.enplan.settings.configuration.controller.ControllerConstants;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

/**
 * Service for sending OTP emails via Mailersend.
 * Mailersend allows custom email subject and body, making it ideal for OTP emails.
 * Free tier: 500 emails/month (100 emails/day limit)
 * Can send to ANY email address without domain verification (uses trial domain)
 */
@Slf4j
@Service
public class MailersendEmailService {

    private static final String MAILERSEND_API_URL = "https://api.mailersend.com/v1/email";
    private static final String MAILERSEND_PROVIDER_NAME = ControllerConstants.GATEWAY_MAILERSEND;
    private static final String JSON_KEY_EMAIL = "email";
    private static final String JSON_KEY_MESSAGE = "message";
    private static final String JSON_KEY_ERRORS = "errors";
    private static final String JSON_KEY_FIELD = "field";
    private static final String ERROR_UNKNOWN = "Unknown error";

    private final EmailGatewayCredentialsRepository credentialsRepository;
    private final HttpClient httpClient = HttpClient.newHttpClient();
    private final ObjectMapper objectMapper = new ObjectMapper();
    
    // Store last validation error for detailed error reporting
    private String lastValidationError = null;

    public MailersendEmailService(EmailGatewayCredentialsRepository credentialsRepository) {
        this.credentialsRepository = credentialsRepository;
    }

    /**
     * Sends an OTP email using Mailersend with custom subject and body.
     * 
     * @param emailAddress Recipient email address
     * @param otpCode The OTP code to send
     * @param emailSubject Email subject (if null, uses default)
     * @param emailBody Email body template (supports {otp} placeholder, if null uses default)
     * @param fromEmail Sender email address (if null uses default from credentials or trial domain)
     * @return true if sent successfully, false otherwise
     */
    public boolean sendOtpEmail(String emailAddress, String otpCode, String emailSubject, String emailBody, String fromEmail) {
        try {
            Optional<EmailGatewayCredentials> credentialsOpt = 
                credentialsRepository.findByGatewayNameAndIsActiveTrue(MAILERSEND_PROVIDER_NAME);

            if (credentialsOpt.isEmpty()) {
                log.error("Mailersend credentials not found or not active");
                return false;
            }

            EmailGatewayCredentials credentials = credentialsOpt.get();

            // Validate API token is present - check new field first, fallback to old field for backward compatibility
            String apiToken = credentials.getApiToken();
            if (apiToken == null || apiToken.trim().isEmpty()) {
                // Fallback to clientId for backward compatibility
                apiToken = credentials.getClientId();
            }
            if (apiToken == null || apiToken.trim().isEmpty()) {
                log.error("Mailersend API token not found");
                return false;
            }

            apiToken = apiToken.trim();
            String from = determineFromEmail(fromEmail, credentials);
            String subject = determineEmailSubject(emailSubject);
            String htmlBody = prepareEmailBody(emailBody, otpCode);
            String requestBody = buildMailersendRequest(emailAddress, from, subject, htmlBody);

            log.info("Sending OTP email via Mailersend. To: {}, From: {}, Subject: {}", emailAddress, from, subject);

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(MAILERSEND_API_URL))
                    .header("Authorization", "Bearer " + apiToken)
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(requestBody))
                    .timeout(java.time.Duration.ofSeconds(10))
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            String responseBody = response.body();
            int statusCode = response.statusCode();

            if (statusCode == 200 || statusCode == 201 || statusCode == 202) {
                // Extract message ID from response (optional, for tracking)
                extractAndLogMessageId(responseBody, emailAddress);
                return true;
            } else {
                // Parse error response for better logging and error reporting
                String errorMessage = parseErrorResponse(responseBody);
                String detailedError = buildDetailedError(responseBody);
                
                // Build comprehensive error message based on status code
                String fullErrorMessage = buildErrorMessage(statusCode, detailedError, responseBody);
                
                log.error("Mailersend email API call failed. To: {}, Status: {}, Error: {}, Full Response: {}", 
                    emailAddress, statusCode, errorMessage, responseBody);
                
                // Throw exception with detailed error message
                throw new ChannelIntegrationException(fullErrorMessage, MAILERSEND_PROVIDER_NAME);
            }

        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            log.error("Interrupted while sending OTP email via Mailersend to {}: {}", emailAddress, e.getMessage());
            throw new ChannelIntegrationException("Request was interrupted", MAILERSEND_PROVIDER_NAME, e);
        } catch (ChannelIntegrationException e) {
            // Re-throw ChannelIntegrationExceptions
            throw e;
        } catch (Exception e) {
            log.error("Failed to send OTP email via Mailersend to {}: {}", emailAddress, e.getMessage(), e);
            throw new ChannelIntegrationException("Failed to send email via Mailersend: " + e.getMessage(), MAILERSEND_PROVIDER_NAME, e);
        }
    }
    
    private void extractAndLogMessageId(String responseBody, String emailAddress) {
        try {
            JsonNode jsonNode = objectMapper.readTree(responseBody);
            if (jsonNode.has("message_id")) {
                String messageId = jsonNode.get("message_id").asText();
                log.info("Mailersend OTP email sent successfully. To: {}, Message ID: {}", emailAddress, messageId);
            } else {
                log.info("Mailersend OTP email sent successfully. To: {}", emailAddress);
            }
        } catch (Exception e) {
            log.info("Mailersend OTP email sent successfully. To: {}", emailAddress);
        }
    }

    /**
     * Validates Mailersend credentials by attempting to send a test email.
     * Mailersend free tier allows sending to any email address using the trial domain.
     * 
     * @param apiToken Mailersend API token
     * @param fromEmail Sender email address (can use trial domain for free tier)
     * @param testEmail Optional: Test recipient email address
     * @return true if credentials are valid, false otherwise
     */
    /**
     * Gets the last validation error message, if any.
     * @return Last validation error message or null if no error occurred
     */
    public String getLastValidationError() {
        return lastValidationError;
    }
    
    public boolean validateCredentials(String apiToken, String fromEmail, String testEmail) {
        lastValidationError = null; // Reset error message
        try {
            if (!validateApiToken(apiToken)) {
                return false;
            }
            
            String from = validateFromEmail(fromEmail);
            if (from == null) {
                return false;
            }
            
            String recipientEmail = validateTestEmail(testEmail);
            if (recipientEmail == null) {
                return false;
            }
            
            return sendValidationRequest(apiToken.trim(), from, recipientEmail);
        } catch (java.net.http.HttpTimeoutException e) {
            lastValidationError = "Request timeout. Please check your internet connection and try again.";
            log.error("Mailersend validation failed: Request timeout - {}", e.getMessage());
            return false;
        } catch (java.net.ConnectException e) {
            lastValidationError = "Cannot connect to Mailersend server. Please check your internet connection.";
            log.error("Mailersend validation failed: Cannot connect to Mailersend server - {}", e.getMessage());
            return false;
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            lastValidationError = "Request was interrupted";
            log.error("Interrupted while validating Mailersend credentials: {}", e.getMessage());
            return false;
        } catch (Exception e) {
            lastValidationError = "Unexpected error: " + e.getMessage();
            log.error("Mailersend credentials validation failed: {}", e.getMessage(), e);
            return false;
        }
    }
    
    private boolean validateApiToken(String apiToken) {
        if (apiToken == null || apiToken.trim().isEmpty()) {
            log.warn("Mailersend validation failed: API token is required");
            return false;
        }
        
        String trimmedToken = apiToken.trim();
        if (!trimmedToken.startsWith("mlsn.") || trimmedToken.length() < 64) {
            log.warn("Mailersend validation failed: API token must start with 'mlsn.' and be at least 64 characters");
            return false;
        }
        return true;
    }
    
    private String validateFromEmail(String fromEmail) {
        if (fromEmail == null || fromEmail.trim().isEmpty()) {
            log.warn("Mailersend validation failed: From email is required. You must provide your specific trial domain email (e.g., noreply@test-xxxxx.mlsender.net)");
            return null;
        }
        
        String from = fromEmail.trim();
        if (!from.contains("@") || from.split("@").length != 2) {
            log.warn("Mailersend validation failed: From email format is invalid. Expected format: email@domain.com");
            return null;
        }
        
        String domain = from.substring(from.indexOf("@") + 1).toLowerCase();
        boolean isValidTrialDomain = domain.matches("^test-[a-z0-9]+\\.mlsender\\.net$") || 
                                    domain.matches("^trial-[a-z0-9]+\\.mailersend\\.net$") ||
                                    domain.equals("trial.mailersend.net");
        
        if (!isValidTrialDomain && !domain.contains("mailersend.net") && !domain.contains("mlsender.net")) {
            log.warn("Mailersend validation failed: From email domain '{}' does not appear to be a valid Mailersend domain. Expected format: noreply@test-xxxxx.mlsender.net or noreply@trial-xxxxx.mailersend.net", domain);
        }
        
        return from;
    }
    
    private String validateTestEmail(String testEmail) {
        if (testEmail != null && !testEmail.trim().isEmpty()) {
            String recipientEmail = testEmail.trim();
            if (!recipientEmail.contains("@") || recipientEmail.split("@").length != 2) {
                log.warn("Mailersend validation failed: Test email format is invalid. Expected format: email@domain.com");
                return null;
            }
            return recipientEmail;
        }
        return "test@example.com";
    }
    
    private boolean sendValidationRequest(String apiToken, String from, String recipientEmail) throws Exception {
        Map<String, Object> requestData = buildValidationRequestData(from, recipientEmail);
        String requestBody = objectMapper.writeValueAsString(requestData);
        
        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(MAILERSEND_API_URL))
                .header("Authorization", "Bearer " + apiToken)
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(requestBody))
                .timeout(java.time.Duration.ofSeconds(10))
                .build();
        
        HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
        String responseBody = response.body();
        int statusCode = response.statusCode();
        
        log.info("Mailersend validation request. From: {}, To: {}, Status: {}, Response: {}", 
            from, recipientEmail, statusCode, responseBody);
        
        if (statusCode == 200 || statusCode == 201 || statusCode == 202) {
            log.info("Mailersend credentials validated successfully. API token and fromEmail are valid.");
            return true;
        }
        
        String errorMessage = parseErrorResponseForValidation(responseBody);
        String userFriendlyError = buildUserFriendlyError(statusCode, errorMessage, from, responseBody);
        lastValidationError = userFriendlyError;
        return false;
    }
    
    private Map<String, Object> buildValidationRequestData(String from, String recipientEmail) {
        Map<String, Object> fromObj = new HashMap<>();
        fromObj.put(JSON_KEY_EMAIL, from);
        fromObj.put("name", "OTP Service");
        
        Map<String, Object> toObj = new HashMap<>();
        toObj.put(JSON_KEY_EMAIL, recipientEmail);
        
        List<Map<String, Object>> toList = new ArrayList<>();
        toList.add(toObj);
        
        Map<String, Object> requestData = new HashMap<>();
        requestData.put("from", fromObj);
        requestData.put("to", toList);
        requestData.put("subject", "Mailersend API Validation Test");
        requestData.put("html", "<p>This is a validation test email.</p>");
        requestData.put("text", "This is a validation test email.");
        
        return requestData;
    }
    
    /**
     * Parses error response from Mailersend API for sendOtpEmail method.
     */
    private String parseErrorResponse(String responseBody) {
        try {
            JsonNode jsonNode = objectMapper.readTree(responseBody);
            if (jsonNode.has(JSON_KEY_MESSAGE)) {
                return jsonNode.get(JSON_KEY_MESSAGE).asText();
            } else if (jsonNode.has(JSON_KEY_ERRORS)) {
                JsonNode errors = jsonNode.get(JSON_KEY_ERRORS);
                if (errors.isArray() && errors.size() > 0) {
                    JsonNode firstError = errors.get(0);
                    if (firstError.has(JSON_KEY_MESSAGE)) {
                        return firstError.get(JSON_KEY_MESSAGE).asText();
                    }
                }
            }
            return ERROR_UNKNOWN;
        } catch (Exception e) {
            return responseBody != null ? responseBody : ERROR_UNKNOWN;
        }
    }
    
    /**
     * Builds detailed error message from Mailersend API response for sendOtpEmail method.
     */
    private String buildDetailedError(String responseBody) {
        StringBuilder detailedError = new StringBuilder();
        try {
            JsonNode jsonNode = objectMapper.readTree(responseBody);
            if (jsonNode.has(JSON_KEY_MESSAGE)) {
                detailedError.append("Message: ").append(jsonNode.get(JSON_KEY_MESSAGE).asText());
            } else if (jsonNode.has(JSON_KEY_ERRORS)) {
                JsonNode errors = jsonNode.get(JSON_KEY_ERRORS);
                if (errors.isArray() && errors.size() > 0) {
                    JsonNode firstError = errors.get(0);
                    if (firstError.has(JSON_KEY_MESSAGE)) {
                        detailedError.append("Error: ").append(firstError.get(JSON_KEY_MESSAGE).asText());
                    }
                    if (firstError.has(JSON_KEY_FIELD)) {
                        detailedError.append(" (Field: ").append(firstError.get(JSON_KEY_FIELD).asText()).append(")");
                    }
                }
            } else {
                detailedError.append("Response: ").append(responseBody);
            }
        } catch (Exception e) {
            detailedError.append("Raw response: ").append(responseBody);
        }
        return detailedError.toString();
    }
    
    /**
     * Builds error message based on status code for sendOtpEmail method.
     */
    private String buildErrorMessage(int statusCode, String detailedError, String responseBody) {
        return switch (statusCode) {
            case 401 -> String.format("Mailersend API authentication failed (401). Invalid API token. %s", detailedError);
            case 403 -> String.format("Mailersend API forbidden (403). Account may require identity verification or have restrictions. %s", detailedError);
            case 422 -> String.format("Mailersend API validation error (422). Invalid request data. %s", detailedError);
            case 429 -> String.format("Mailersend API rate limit exceeded (429). Daily/monthly limit reached. Free tier: 100/day, 500/month. %s", detailedError);
            default -> String.format("Mailersend API error (Status: %d). %s. Full response: %s", statusCode, detailedError, responseBody);
        };
    }
    
    /**
     * Parses error response from Mailersend API for validateCredentials method.
     */
    private String parseErrorResponseForValidation(String responseBody) {
        try {
            JsonNode jsonNode = objectMapper.readTree(responseBody);
            String errorMessage = extractMainMessage(jsonNode);
            
            if (jsonNode.has(JSON_KEY_ERRORS)) {
                String detailedError = parseErrorsNode(jsonNode.get(JSON_KEY_ERRORS));
                if (!detailedError.isEmpty()) {
                    errorMessage = detailedError;
                }
            }
            
            return errorMessage;
        } catch (Exception e) {
            return responseBody != null && !responseBody.isEmpty() ? responseBody : "Unable to parse error response";
        }
    }
    
    private String extractMainMessage(JsonNode jsonNode) {
        if (jsonNode.has(JSON_KEY_MESSAGE)) {
            return jsonNode.get(JSON_KEY_MESSAGE).asText();
        }
        return ERROR_UNKNOWN;
    }
    
    private String parseErrorsNode(JsonNode errors) {
        StringBuilder detailedError = new StringBuilder();
        
        if (errors.isArray()) {
            parseErrorsArray(errors, detailedError);
        } else if (errors.isObject()) {
            parseErrorsObject(errors, detailedError);
        }
        
        return detailedError.toString();
    }
    
    private void parseErrorsArray(JsonNode errors, StringBuilder detailedError) {
        for (JsonNode error : errors) {
            if (error.has(JSON_KEY_MESSAGE)) {
                detailedError.append(error.get(JSON_KEY_MESSAGE).asText());
                if (error.has(JSON_KEY_FIELD)) {
                    detailedError.append(" (Field: ").append(error.get(JSON_KEY_FIELD).asText()).append(")");
                }
                detailedError.append("; ");
            }
        }
    }
    
    private void parseErrorsObject(JsonNode errors, StringBuilder detailedError) {
        errors.fields().forEachRemaining(entry -> {
            String fieldName = entry.getKey();
            JsonNode fieldErrors = entry.getValue();
            if (fieldErrors.isArray() && fieldErrors.size() > 0) {
                detailedError.append(fieldName).append(": ").append(fieldErrors.get(0).asText()).append("; ");
            } else if (fieldErrors.isTextual()) {
                detailedError.append(fieldName).append(": ").append(fieldErrors.asText()).append("; ");
            }
        });
    }
    
    private String buildUserFriendlyError(int statusCode, String errorMessage, String from, String responseBody) {
        return switch (statusCode) {
            case 401 -> {
                log.warn("Mailersend validation failed: Invalid API token (401). Error: {}", errorMessage);
                yield "Invalid API token. Please verify your API token is correct and starts with 'mlsn.'";
            }
            case 403 -> {
                log.warn("Mailersend validation failed: 403 Forbidden. Account may require identity verification. Error: {}", errorMessage);
                yield "Access forbidden. Your account may require identity verification or have restrictions.";
            }
            case 422 -> {
                // Check for domain verification error
                String lowerError = errorMessage.toLowerCase();
                if (lowerError.contains("domain") && (lowerError.contains("verify") || lowerError.contains("verified"))) {
                    log.warn("Mailersend validation failed: From email domain '{}' must be verified in your Mailersend account. Error: {}", from, errorMessage);
                    yield "From email domain '" + from + "' must be verified in your Mailersend account. " + 
                          "Please verify the domain in Mailersend Dashboard → Domains.";
                } else if (lowerError.contains("from") || lowerError.contains(JSON_KEY_EMAIL)) {
                    log.warn("Mailersend validation failed: From email '{}' validation error (422). Error: {}", from, errorMessage);
                    yield "From email validation failed: " + errorMessage;
                } else {
                    log.warn("Mailersend validation failed: Validation error (422). Error: {}", errorMessage);
                    yield "Validation error: " + errorMessage;
                }
            }
            default -> {
                log.warn("Mailersend validation failed: Status {}, Error: {}, Response: {}", 
                    statusCode, errorMessage, responseBody);
                yield "API error (Status " + statusCode + "): " + errorMessage;
            }
        };
    }

    /**
     * Determines the from email address, using provided value or falling back to configured/default.
     */
    private String determineFromEmail(String fromEmail, EmailGatewayCredentials credentials) {
        if (fromEmail != null && !fromEmail.trim().isEmpty()) {
            return fromEmail;
        }
        
        // Try to get from new fromEmail field first
        if (credentials.getFromEmail() != null && !credentials.getFromEmail().trim().isEmpty()) {
            return credentials.getFromEmail().trim();
        }
        
        // Fallback to idpUrl field for backward compatibility
        if (credentials.getIdpUrl() != null && credentials.getIdpUrl().contains("@")) {
            return credentials.getIdpUrl().trim();
        }
        
        // Use Mailersend's trial domain format (e.g., noreply@trial-xxx.mailersend.net)
        String defaultFrom = "noreply@trial.mailersend.net";
        log.warn("No from email configured, using Mailersend trial domain: {}", defaultFrom);
        return defaultFrom;
    }

    /**
     * Determines the email subject, using provided value or default.
     */
    private String determineEmailSubject(String emailSubject) {
        return emailSubject != null && !emailSubject.trim().isEmpty() 
            ? emailSubject 
            : "Your OTP Code";
    }

    /**
     * Prepares the email body with OTP code replacement.
     */
    private String prepareEmailBody(String emailBody, String otpCode) {
        String bodyTemplate = emailBody != null && !emailBody.trim().isEmpty() 
            ? emailBody 
            : "Your OTP code is: {otp}\n\nThis code will expire in 5 minutes.\n\nIf you didn't request this code, please ignore this email.";
        return bodyTemplate.replace("{otp}", otpCode);
    }

    /**
     * Builds the Mailersend API request payload.
     */
    private String buildMailersendRequest(String emailAddress, String from, String subject, String htmlBody) {
        try {
            String fromName = "OTP Service";
            
            Map<String, Object> fromObj = new HashMap<>();
            fromObj.put(JSON_KEY_EMAIL, from);
            fromObj.put("name", fromName);

            Map<String, Object> toObj = new HashMap<>();
            toObj.put(JSON_KEY_EMAIL, emailAddress);

            List<Map<String, Object>> toList = new ArrayList<>();
            toList.add(toObj);

            Map<String, Object> requestData = new HashMap<>();
            requestData.put("from", fromObj);
            requestData.put("to", toList);
            requestData.put("subject", subject);
            requestData.put("html", "<html><body><p>" + htmlBody.replace("\n", "<br>") + "</p></body></html>");
            requestData.put("text", htmlBody); // Simple text version

            return objectMapper.writeValueAsString(requestData);
        } catch (JsonProcessingException e) {
            log.error("Failed to serialize Mailersend request payload: {}", e.getMessage(), e);
            throw new ChannelIntegrationException("Failed to build email request: " + e.getMessage(), ControllerConstants.GATEWAY_MAILERSEND, e);
        }
    }
}

