package com.iqg.enplan.settings.configuration.util;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.iqg.enplan.settings.configuration.dto.SsoAuthenticationResponse;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.Collections;
import java.util.Map;

/**
 * Utility class for Microsoft Graph API operations.
 * Reduces duplication across AuthenticatorAppConfigService and MicrosoftSsoAuthenticationService.
 */
public final class MicrosoftGraphUtil {

    private static final String MICROSOFT_GRAPH_URL = "https://graph.microsoft.com/v1.0/me";
    private static final ObjectMapper objectMapper = new ObjectMapper();

    private MicrosoftGraphUtil() {
        // Utility class - prevent instantiation
    }

    /**
     * Fetches detailed user information from Microsoft Graph API.
     * 
     * @param accessToken the access token for authentication
     * @param httpClient the HTTP client to use
     * @return Map of user information, or empty map if fetch fails
     */
    public static Map<String, Object> fetchUserInfoFromGraph(String accessToken, HttpClient httpClient) {
        try {
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(MICROSOFT_GRAPH_URL))
                    .header("Authorization", "Bearer " + accessToken)
                    .header("Accept", "application/json")
                    .GET()
                    .build();
            
            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            
            if (response.statusCode() == 200) {
                return parseGraphResponse(response.body());
            } else {
                return Collections.emptyMap();
            }
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            return Collections.emptyMap();
        } catch (Exception e) {
            return Collections.emptyMap();
        }
    }

    /**
     * Parses Microsoft Graph API JSON response into a Map.
     * 
     * @param responseBody the JSON response body
     * @return Map of user information, or empty map if parsing fails
     */
    public static Map<String, Object> parseGraphResponse(String responseBody) {
        try {
            return objectMapper.readValue(responseBody, 
                    new TypeReference<Map<String, Object>>() {});
        } catch (Exception e) {
            return Collections.emptyMap();
        }
    }

    /**
     * Enhances authentication response with user information from Microsoft Graph.
     * 
     * @param responseBuilder the response builder to enhance
     * @param userInfo the user information map from Microsoft Graph
     */
    public static void enhanceResponseWithUserInfo(
            SsoAuthenticationResponse.SsoAuthenticationResponseBuilder responseBuilder, 
            Map<String, Object> userInfo) {
        if (userInfo == null || userInfo.isEmpty()) {
            return;
        }
        
        if (userInfo.get("id") instanceof String userId) {
            responseBuilder.userId(userId);
        }
        
        if (userInfo.getOrDefault("mail", userInfo.get("userPrincipalName")) instanceof String email) {
            responseBuilder.email(email);
        }
        
        if (userInfo.get("displayName") instanceof String displayName) {
            responseBuilder.displayName(displayName);
        }
        
        if (userInfo.get("givenName") instanceof String firstName) {
            responseBuilder.firstName(firstName);
        }
        
        if (userInfo.get("surname") instanceof String lastName) {
            responseBuilder.lastName(lastName);
        }
        
        if (userInfo.get("officeLocation") instanceof String organizationId) {
            responseBuilder.organizationId(organizationId);
        }
        
        responseBuilder.additionalClaims(userInfo);
    }
}

