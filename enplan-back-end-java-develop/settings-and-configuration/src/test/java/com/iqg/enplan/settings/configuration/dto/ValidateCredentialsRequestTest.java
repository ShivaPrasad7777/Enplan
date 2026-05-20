package com.iqg.enplan.settings.configuration.dto;

import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import jakarta.validation.ValidatorFactory;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;

class ValidateCredentialsRequestTest {

    private Validator validator;
    private ValidateCredentialsRequest request;

    @BeforeEach
    void setUp() {
        ValidatorFactory factory = Validation.buildDefaultValidatorFactory();
        validator = factory.getValidator();
        request = new ValidateCredentialsRequest();
    }

    @Test
    @DisplayName("Test default constructor")
    void testDefaultConstructor() {
        assertNotNull(request);
        assertNull(request.getProvider());
        assertNull(request.getWebhookUrl());
        assertNull(request.getTenantId());
        assertNull(request.getClientId());
        assertNull(request.getClientSecret());
        assertNull(request.getChannelName());
        assertNull(request.getChannelId());
        assertNull(request.getWorkspaceName());
        assertNull(request.getOauthToken());
    }

    @Test
    @DisplayName("Test all-args constructor")
    void testAllArgsConstructor() {
        ValidateCredentialsRequest request = new ValidateCredentialsRequest();
        request.setProvider("SLACK");
        request.setWebhookUrl("https://webhook.url");
        request.setTenantId("tenant-123");
        request.setClientId("client-123");
        request.setClientSecret("secret-123");
        request.setChannelName("channel-name");
        request.setChannelId("channel-id");
        request.setWorkspaceName("workspace-name");
        request.setOauthToken("oauth-token");

        assertEquals("SLACK", request.getProvider());
        assertEquals("https://webhook.url", request.getWebhookUrl());
        assertEquals("tenant-123", request.getTenantId());
        assertEquals("client-123", request.getClientId());
        assertEquals("secret-123", request.getClientSecret());
        assertEquals("channel-name", request.getChannelName());
        assertEquals("channel-id", request.getChannelId());
        assertEquals("workspace-name", request.getWorkspaceName());
        assertEquals("oauth-token", request.getOauthToken());
    }

    @Test
    @DisplayName("Test setters and getters")
    void testSettersAndGetters() {
        request.setProvider("TEAMS");
        request.setWebhookUrl("https://webhook.url");
        request.setTenantId("tenant-123");
        request.setClientId("client-123");
        request.setClientSecret("secret-123");
        request.setChannelName("channel-name");
        request.setChannelId("channel-id");
        request.setWorkspaceName("workspace-name");
        request.setOauthToken("oauth-token");

        assertEquals("TEAMS", request.getProvider());
        assertEquals("https://webhook.url", request.getWebhookUrl());
        assertEquals("tenant-123", request.getTenantId());
        assertEquals("client-123", request.getClientId());
        assertEquals("secret-123", request.getClientSecret());
        assertEquals("channel-name", request.getChannelName());
        assertEquals("channel-id", request.getChannelId());
        assertEquals("workspace-name", request.getWorkspaceName());
        assertEquals("oauth-token", request.getOauthToken());
    }

    @Test
    @DisplayName("Test validation - provider is required")
    void testValidation_ProviderRequired() {
        Set<ConstraintViolation<ValidateCredentialsRequest>> violations = validator.validate(request);
        assertTrue(violations.size() >= 1);
        assertTrue(violations.stream().anyMatch(v -> v.getPropertyPath().toString().equals("provider")));
    }

    @Test
    @DisplayName("Test validation - provider must be SLACK or TEAMS")
    void testValidation_ProviderPattern() {
        request.setProvider("INVALID");
        Set<ConstraintViolation<ValidateCredentialsRequest>> violations = validator.validate(request);
        assertTrue(violations.size() >= 1);
        assertTrue(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("provider") && 
            v.getMessage().contains("SLACK") && v.getMessage().contains("TEAMS")));
    }

    @Test
    @DisplayName("Test validation - valid SLACK provider")
    void testValidation_ValidSlackProvider() {
        request.setProvider("SLACK");
        Set<ConstraintViolation<ValidateCredentialsRequest>> violations = validator.validate(request);
        assertFalse(violations.stream().anyMatch(v -> v.getPropertyPath().toString().equals("provider")));
    }

    @Test
    @DisplayName("Test validation - valid TEAMS provider")
    void testValidation_ValidTeamsProvider() {
        request.setProvider("TEAMS");
        Set<ConstraintViolation<ValidateCredentialsRequest>> violations = validator.validate(request);
        assertFalse(violations.stream().anyMatch(v -> v.getPropertyPath().toString().equals("provider")));
    }

    @Test
    @DisplayName("Test validation - webhook URL max length")
    void testValidation_WebhookUrlMaxLength() {
        request.setProvider("SLACK");
        String longUrl = "a".repeat(1001);
        request.setWebhookUrl(longUrl);
        Set<ConstraintViolation<ValidateCredentialsRequest>> violations = validator.validate(request);
        assertTrue(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("webhookUrl") && 
            v.getMessage().contains("1000")));
    }

    @Test
    @DisplayName("Test validation - tenant ID max length")
    void testValidation_TenantIdMaxLength() {
        request.setProvider("TEAMS");
        String longTenantId = "a".repeat(501);
        request.setTenantId(longTenantId);
        Set<ConstraintViolation<ValidateCredentialsRequest>> violations = validator.validate(request);
        assertTrue(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("tenantId") && 
            v.getMessage().contains("500")));
    }

    @Test
    @DisplayName("Test validation - client ID max length")
    void testValidation_ClientIdMaxLength() {
        request.setProvider("TEAMS");
        String longClientId = "a".repeat(501);
        request.setClientId(longClientId);
        Set<ConstraintViolation<ValidateCredentialsRequest>> violations = validator.validate(request);
        assertTrue(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("clientId") && 
            v.getMessage().contains("500")));
    }

    @Test
    @DisplayName("Test validation - client secret max length")
    void testValidation_ClientSecretMaxLength() {
        request.setProvider("TEAMS");
        String longSecret = "a".repeat(1001);
        request.setClientSecret(longSecret);
        Set<ConstraintViolation<ValidateCredentialsRequest>> violations = validator.validate(request);
        assertTrue(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("clientSecret") && 
            v.getMessage().contains("1000")));
    }

    @Test
    @DisplayName("Test validation - channel name max length")
    void testValidation_ChannelNameMaxLength() {
        request.setProvider("TEAMS");
        String longName = "a".repeat(256);
        request.setChannelName(longName);
        Set<ConstraintViolation<ValidateCredentialsRequest>> violations = validator.validate(request);
        assertTrue(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("channelName") && 
            v.getMessage().contains("255")));
    }

    @Test
    @DisplayName("Test validation - channel ID max length")
    void testValidation_ChannelIdMaxLength() {
        request.setProvider("SLACK");
        String longId = "a".repeat(256);
        request.setChannelId(longId);
        Set<ConstraintViolation<ValidateCredentialsRequest>> violations = validator.validate(request);
        assertTrue(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("channelId") && 
            v.getMessage().contains("255")));
    }

    @Test
    @DisplayName("Test validation - workspace name max length")
    void testValidation_WorkspaceNameMaxLength() {
        request.setProvider("SLACK");
        String longName = "a".repeat(256);
        request.setWorkspaceName(longName);
        Set<ConstraintViolation<ValidateCredentialsRequest>> violations = validator.validate(request);
        assertTrue(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("workspaceName") && 
            v.getMessage().contains("255")));
    }

    @Test
    @DisplayName("Test validation - OAuth token max length")
    void testValidation_OAuthTokenMaxLength() {
        request.setProvider("SLACK");
        String longToken = "a".repeat(1001);
        request.setOauthToken(longToken);
        Set<ConstraintViolation<ValidateCredentialsRequest>> violations = validator.validate(request);
        assertTrue(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("oauthToken") && 
            v.getMessage().contains("1000")));
    }

    @Test
    @DisplayName("Test validation - valid request with all fields")
    void testValidation_ValidRequest() {
        request.setProvider("SLACK");
        request.setWebhookUrl("https://webhook.url");
        request.setTenantId("tenant-123");
        request.setClientId("client-123");
        request.setClientSecret("secret-123");
        request.setChannelName("channel-name");
        request.setChannelId("channel-id");
        request.setWorkspaceName("workspace-name");
        request.setOauthToken("oauth-token");

        Set<ConstraintViolation<ValidateCredentialsRequest>> violations = validator.validate(request);
        assertFalse(violations.stream().anyMatch(v -> v.getPropertyPath().toString().equals("provider")));
    }

    @Test
    @DisplayName("Test equals and hashCode")
    void testEqualsAndHashCode() {
        ValidateCredentialsRequest request1 = new ValidateCredentialsRequest();
        request1.setProvider("SLACK");
        request1.setWebhookUrl("https://webhook.url");
        
        ValidateCredentialsRequest request2 = new ValidateCredentialsRequest();
        request2.setProvider("SLACK");
        request2.setWebhookUrl("https://webhook.url");
        
        ValidateCredentialsRequest request3 = new ValidateCredentialsRequest();
        request3.setProvider("TEAMS");
        request3.setWebhookUrl("https://webhook.url");

        assertEquals(request1, request2);
        assertEquals(request1.hashCode(), request2.hashCode());
        assertNotEquals(request1, request3);
    }

    @Test
    @DisplayName("Test toString")
    void testToString() {
        request.setProvider("SLACK");
        String toString = request.toString();
        assertNotNull(toString);
        assertTrue(toString.contains("SLACK"));
    }
}

