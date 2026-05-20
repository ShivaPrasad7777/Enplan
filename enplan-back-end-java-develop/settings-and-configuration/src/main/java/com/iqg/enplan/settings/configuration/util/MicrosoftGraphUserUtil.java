package com.iqg.enplan.settings.configuration.util;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;

import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;

/**
 * Utility class for Microsoft Graph API user operations.
 * Extracted common methods to reduce code duplication.
 */
@Slf4j
public class MicrosoftGraphUserUtil {
    
    private static final String HEADER_AUTHORIZATION = MicrosoftConstants.HEADER_AUTHORIZATION;
    private static final String BEARER_PREFIX = MicrosoftConstants.HEADER_BEARER_PREFIX;
    private static final String HEADER_ACCEPT = MicrosoftConstants.HEADER_ACCEPT;
    private static final String APPLICATION_JSON = MicrosoftConstants.CONTENT_TYPE_JSON;
    
    private final String graphBaseUrl;
    
    private final HttpClient httpClient;
    private final ObjectMapper objectMapper;
    
    public MicrosoftGraphUserUtil(HttpClient httpClient, ObjectMapper objectMapper) {
        this.httpClient = httpClient;
        this.objectMapper = objectMapper;
        // Default base URL - should be injected via properties in production
        this.graphBaseUrl = "https://graph.microsoft.com/v1.0";
    }
    
    public MicrosoftGraphUserUtil(HttpClient httpClient, ObjectMapper objectMapper, String graphBaseUrl) {
        this.httpClient = httpClient;
        this.objectMapper = objectMapper;
        this.graphBaseUrl = graphBaseUrl;
    }
    
    /**
     * Gets user ID from email address using Microsoft Graph API.
     * 
     * @param userEmail User's email address
     * @param accessToken Microsoft Graph API access token
     * @return User ID (object ID) or null if not found
     */
    public String getUserIdFromEmail(String userEmail, String accessToken) {
        try {
            // Method 1: Try direct lookup by userPrincipalName (most reliable)
            String userId = tryDirectUserLookup(userEmail, accessToken);
            if (userId != null) {
                return userId;
            }
            
            // Method 2: Fallback to OData filter query with proper encoding
            String escapedEmail = userEmail.replace("'", "''");
            String filterValue = "userPrincipalName eq '" + escapedEmail + "'";
            String encodedFilter = "$filter=" + URLEncoder.encode(filterValue, StandardCharsets.UTF_8)
                    .replace("+", "%20")
                    .replace("%27", "'");
            String select = "$select=id";
            
            String queryString = encodedFilter + "&" + select;
            URI filterUri = URI.create(graphBaseUrl + "/users?" + queryString);
            
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(filterUri)
                    .header(HEADER_AUTHORIZATION, BEARER_PREFIX + accessToken)
                    .header(HEADER_ACCEPT, APPLICATION_JSON)
                    .GET()
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());

            if (response.statusCode() == 200) {
                Map<String, Object> responseBody = objectMapper.readValue(
                    response.body(), 
                    new TypeReference<Map<String, Object>>() {}
                );
                
                Object valueObj = responseBody.get("value");
                if (valueObj != null) {
                    @SuppressWarnings("unchecked")
                    List<Map<String, Object>> users = (List<Map<String, Object>>) valueObj;
                    if (users != null && !users.isEmpty()) {
                        return (String) users.get(0).get("id");
                    }
                }
            }
            
            return null;
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            log.error("Interrupted while getting user ID for email {}: {}", userEmail, e.getMessage());
            return null;
        } catch (Exception e) {
            log.error("Error getting user ID for email {}: {}", userEmail, e.getMessage());
            return null;
        }
    }

    /**
     * Attempts direct user lookup by email using Microsoft Graph API.
     * Package-private for testing purposes.
     */
    String tryDirectUserLookup(String userEmail, String accessToken) {
        String encodedEmail = URLEncoder.encode(userEmail, StandardCharsets.UTF_8)
                .replace("+", "%20");
        
        URI directUri = URI.create(graphBaseUrl + "/users/" + encodedEmail);
        
        try {
            HttpRequest directRequest = HttpRequest.newBuilder()
                    .uri(directUri)
                    .header(HEADER_AUTHORIZATION, BEARER_PREFIX + accessToken)
                    .header(HEADER_ACCEPT, APPLICATION_JSON)
                    .GET()
                    .build();

            HttpResponse<String> directResponse = httpClient.send(directRequest, HttpResponse.BodyHandlers.ofString());
            
            if (directResponse.statusCode() == 200) {
                return extractUserIdFromDirectLookupResponse(directResponse.body(), userEmail);
            } else {
                log.debug("Direct lookup returned status {} for email: {}", directResponse.statusCode(), userEmail);
            }
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            log.debug("Interrupted during direct lookup for email {}: {}", userEmail, e.getMessage());
        } catch (Exception e) {
            log.debug("Direct lookup failed for email {}: {}", userEmail, e.getMessage());
        }
        return null;
    }
    
    /**
     * Extracts user ID from direct lookup response.
     * Package-private for testing purposes.
     */
    String extractUserIdFromDirectLookupResponse(String responseBody, String userEmail) {
        try {
            Map<String, Object> userInfo = objectMapper.readValue(
                responseBody, 
                new TypeReference<Map<String, Object>>() {}
            );
            String userId = (String) userInfo.get("id");
            if (userId != null) {
                log.info("Found user ID via direct lookup for email: {}", userEmail);
                return userId;
            }
        } catch (Exception e) {
            log.debug("Failed to extract user ID from direct lookup response for email {}: {}", userEmail, e.getMessage());
        }
        return null;
    }
    
    /**
     * Checks if a user has Microsoft Authenticator registered as an authentication method.
     * 
     * @param userId User's ID (object ID) in Microsoft Graph
     * @param accessToken Valid Microsoft Graph API access token
     * @return true if user has Microsoft Authenticator registered, false otherwise
     */
    public boolean hasMicrosoftAuthenticatorRegistered(String userId, String accessToken) {
        try {
            // Get authentication methods for the user
            String url = graphBaseUrl + "/users/" + userId + "/authentication/microsoftAuthenticatorMethods";
            
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(url))
                    .header(HEADER_AUTHORIZATION, BEARER_PREFIX + accessToken)
                    .header(HEADER_ACCEPT, APPLICATION_JSON)
                    .GET()
                    .build();
            
            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            
            if (response.statusCode() == 200) {
                Map<String, Object> responseBody = objectMapper.readValue(
                    response.body(),
                    new TypeReference<Map<String, Object>>() {}
                );
                Object valueObj = responseBody.get("value");
                if (valueObj != null) {
                    @SuppressWarnings("unchecked")
                    List<Map<String, Object>> methods = (List<Map<String, Object>>) valueObj;
                    if (methods != null && !methods.isEmpty()) {
                        log.info("User {} has {} Microsoft Authenticator method(s) registered", userId, methods.size());
                        return true;
                    }
                }
            } else {
                log.warn("Failed to check Microsoft Authenticator registration: HTTP {}", response.statusCode());
            }
            
            return false;
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            log.error("Interrupted while checking Microsoft Authenticator registration for user {}: {}", userId, e.getMessage());
            return false;
        } catch (Exception e) {
            log.error("Error checking Microsoft Authenticator registration for user {}: {}", userId, e.getMessage(), e);
            return false;
        }
    }
}

