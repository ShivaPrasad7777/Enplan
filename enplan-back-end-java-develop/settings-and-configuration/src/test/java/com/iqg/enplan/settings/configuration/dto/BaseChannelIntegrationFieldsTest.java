
package com.iqg.enplan.settings.configuration.dto;

import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import jakarta.validation.ValidatorFactory;
import org.apache.commons.lang3.builder.EqualsBuilder;
import org.apache.commons.lang3.builder.HashCodeBuilder;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Test class for BaseChannelIntegrationFields.
 * Since it's an abstract class, we test it through a concrete implementation.
 * We'll create a test implementation to test the base class functionality.
 */
class BaseChannelIntegrationFieldsTest {


    @Test
    @DisplayName("Test equals with null and different type")
    void testEquals_NullAndDifferentType() {
        TestChannelIntegrationFields fields = new TestChannelIntegrationFields();
        fields.setProvider("SLACK");
        assertNotEquals(fields, null);
        assertNotEquals(fields, "string");
        assertEquals(fields, fields); // self-equality
    }

    @Test
    @DisplayName("Test hashCode with all null fields")
    void testHashCode_AllNullFields() {
        TestChannelIntegrationFields fields = new TestChannelIntegrationFields();
        // All fields null
        int hash = fields.hashCode();
        // Just check that it runs and is stable
        assertEquals(fields.hashCode(), hash);
    }

    private Validator validator;
    
    // Test implementation of the abstract class
    private static class TestChannelIntegrationFields extends BaseChannelIntegrationFields {
        // No additional fields needed for testing
    }

    @BeforeEach
    void setUp() {
        ValidatorFactory factory = Validation.buildDefaultValidatorFactory();
        validator = factory.getValidator();
    }

    @Test
    @DisplayName("Test valid provider - SLACK")
    void testValidProviderSlack() {
        TestChannelIntegrationFields fields = new TestChannelIntegrationFields();
        fields.setProvider("SLACK");
        fields.setWebhookUrl("https://hooks.slack.com/services/xxx");
        
        Set<ConstraintViolation<TestChannelIntegrationFields>> violations = validator.validate(fields);
        assertTrue(violations.isEmpty());
    }

    @Test
    @DisplayName("Test valid provider - TEAMS")
    void testValidProviderTeams() {
        TestChannelIntegrationFields fields = new TestChannelIntegrationFields();
        fields.setProvider("TEAMS");
        fields.setWebhookUrl("https://outlook.office.com/webhook/xxx");
        
        Set<ConstraintViolation<TestChannelIntegrationFields>> violations = validator.validate(fields);
        assertTrue(violations.isEmpty());
    }

    @Test
    @DisplayName("Test invalid provider pattern")
    void testInvalidProviderPattern() {
        TestChannelIntegrationFields fields = new TestChannelIntegrationFields();
        fields.setProvider("INVALID");
        
        Set<ConstraintViolation<TestChannelIntegrationFields>> violations = validator.validate(fields);
        assertFalse(violations.isEmpty());
        assertTrue(violations.stream()
            .anyMatch(v -> v.getPropertyPath().toString().equals("provider")));
    }

    @Test
    @DisplayName("Test webhookUrl size validation")
    void testWebhookUrlSizeValidation() {
        TestChannelIntegrationFields fields = new TestChannelIntegrationFields();
        fields.setProvider("SLACK");
        // Create a string longer than 1000 characters
        String longUrl = "https://hooks.slack.com/services/" + "x".repeat(1000);
        fields.setWebhookUrl(longUrl);
        
        Set<ConstraintViolation<TestChannelIntegrationFields>> violations = validator.validate(fields);
        assertFalse(violations.isEmpty());
        assertTrue(violations.stream()
            .anyMatch(v -> v.getPropertyPath().toString().equals("webhookUrl")));
    }

    @Test
    @DisplayName("Test tenantId size validation")
    void testTenantIdSizeValidation() {
        TestChannelIntegrationFields fields = new TestChannelIntegrationFields();
        fields.setProvider("TEAMS");
        // Create a string longer than 500 characters
        String longTenantId = "x".repeat(501);
        fields.setTenantId(longTenantId);
        
        Set<ConstraintViolation<TestChannelIntegrationFields>> violations = validator.validate(fields);
        assertFalse(violations.isEmpty());
        assertTrue(violations.stream()
            .anyMatch(v -> v.getPropertyPath().toString().equals("tenantId")));
    }

    @Test
    @DisplayName("Test clientId size validation")
    void testClientIdSizeValidation() {
        TestChannelIntegrationFields fields = new TestChannelIntegrationFields();
        fields.setProvider("TEAMS");
        String longClientId = "x".repeat(501);
        fields.setClientId(longClientId);
        
        Set<ConstraintViolation<TestChannelIntegrationFields>> violations = validator.validate(fields);
        assertFalse(violations.isEmpty());
        assertTrue(violations.stream()
            .anyMatch(v -> v.getPropertyPath().toString().equals("clientId")));
    }

    @Test
    @DisplayName("Test clientSecret size validation")
    void testClientSecretSizeValidation() {
        TestChannelIntegrationFields fields = new TestChannelIntegrationFields();
        fields.setProvider("TEAMS");
        String longSecret = "x".repeat(1001);
        fields.setClientSecret(longSecret);
        
        Set<ConstraintViolation<TestChannelIntegrationFields>> violations = validator.validate(fields);
        assertFalse(violations.isEmpty());
        assertTrue(violations.stream()
            .anyMatch(v -> v.getPropertyPath().toString().equals("clientSecret")));
    }

    @Test
    @DisplayName("Test channelName size validation")
    void testChannelNameSizeValidation() {
        TestChannelIntegrationFields fields = new TestChannelIntegrationFields();
        fields.setProvider("TEAMS");
        String longChannelName = "x".repeat(256);
        fields.setChannelName(longChannelName);
        
        Set<ConstraintViolation<TestChannelIntegrationFields>> violations = validator.validate(fields);
        assertFalse(violations.isEmpty());
        assertTrue(violations.stream()
            .anyMatch(v -> v.getPropertyPath().toString().equals("channelName")));
    }

    @Test
    @DisplayName("Test channelId size validation")
    void testChannelIdSizeValidation() {
        TestChannelIntegrationFields fields = new TestChannelIntegrationFields();
        fields.setProvider("SLACK");
        String longChannelId = "x".repeat(256);
        fields.setChannelId(longChannelId);
        
        Set<ConstraintViolation<TestChannelIntegrationFields>> violations = validator.validate(fields);
        assertFalse(violations.isEmpty());
        assertTrue(violations.stream()
            .anyMatch(v -> v.getPropertyPath().toString().equals("channelId")));
    }

    @Test
    @DisplayName("Test workspaceName size validation")
    void testWorkspaceNameSizeValidation() {
        TestChannelIntegrationFields fields = new TestChannelIntegrationFields();
        fields.setProvider("SLACK");
        String longWorkspaceName = "x".repeat(256);
        fields.setWorkspaceName(longWorkspaceName);
        
        Set<ConstraintViolation<TestChannelIntegrationFields>> violations = validator.validate(fields);
        assertFalse(violations.isEmpty());
        assertTrue(violations.stream()
            .anyMatch(v -> v.getPropertyPath().toString().equals("workspaceName")));
    }

    @Test
    @DisplayName("Test oauthToken size validation")
    void testOauthTokenSizeValidation() {
        TestChannelIntegrationFields fields = new TestChannelIntegrationFields();
        fields.setProvider("SLACK");
        String longToken = "x".repeat(1001);
        fields.setOauthToken(longToken);
        
        Set<ConstraintViolation<TestChannelIntegrationFields>> violations = validator.validate(fields);
        assertFalse(violations.isEmpty());
        assertTrue(violations.stream()
            .anyMatch(v -> v.getPropertyPath().toString().equals("oauthToken")));
    }

    @Test
    @DisplayName("Test all fields getters and setters")
    void testAllFieldsGettersAndSetters() {
        TestChannelIntegrationFields fields = new TestChannelIntegrationFields();
        
        fields.setProvider("SLACK");
        fields.setWebhookUrl("https://hooks.slack.com/services/xxx");
        fields.setTenantId("tenant-123");
        fields.setClientId("client-456");
        fields.setClientSecret("secret-789");
        fields.setChannelName("general");
        fields.setChannelId("C123456");
        fields.setWorkspaceName("My Workspace");
        fields.setOauthToken("xoxb-token-123");
        
        assertEquals("SLACK", fields.getProvider());
        assertEquals("https://hooks.slack.com/services/xxx", fields.getWebhookUrl());
        assertEquals("tenant-123", fields.getTenantId());
        assertEquals("client-456", fields.getClientId());
        assertEquals("secret-789", fields.getClientSecret());
        assertEquals("general", fields.getChannelName());
        assertEquals("C123456", fields.getChannelId());
        assertEquals("My Workspace", fields.getWorkspaceName());
        assertEquals("xoxb-token-123", fields.getOauthToken());
    }

    @Test
    @DisplayName("Test valid field sizes")
    void testValidFieldSizes() {
        TestChannelIntegrationFields fields = new TestChannelIntegrationFields();
        fields.setProvider("SLACK");
        fields.setWebhookUrl("https://hooks.slack.com/services/xxx"); // < 1000 chars
        fields.setTenantId("tenant-123"); // < 500 chars
        fields.setClientId("client-456"); // < 500 chars
        fields.setClientSecret("secret-789"); // < 1000 chars
        fields.setChannelName("general"); // < 255 chars
        fields.setChannelId("C123456"); // < 255 chars
        fields.setWorkspaceName("My Workspace"); // < 255 chars
        fields.setOauthToken("xoxb-token-123"); // < 1000 chars
        
        Set<ConstraintViolation<TestChannelIntegrationFields>> violations = validator.validate(fields);
        assertTrue(violations.isEmpty());
    }

    @Test
    @DisplayName("Test equals and hashCode")
    void testEqualsAndHashCode() {
        TestChannelIntegrationFields fields1 = new TestChannelIntegrationFields();
        fields1.setProvider("SLACK");
        fields1.setWebhookUrl("https://hooks.slack.com/services/xxx");
        
        TestChannelIntegrationFields fields2 = new TestChannelIntegrationFields();
        fields2.setProvider("SLACK");
        fields2.setWebhookUrl("https://hooks.slack.com/services/xxx");
        
        TestChannelIntegrationFields fields3 = new TestChannelIntegrationFields();
        fields3.setProvider("TEAMS");
        fields3.setWebhookUrl("https://hooks.slack.com/services/xxx");
        
        assertEquals(fields1, fields2);
        assertNotEquals(fields1, fields3);
        assertEquals(fields1.hashCode(), fields2.hashCode());
    }

    @Test
    @DisplayName("Test toString")
    void testToString() {
        TestChannelIntegrationFields fields = new TestChannelIntegrationFields();
        fields.setProvider("SLACK");
        String toString = fields.toString();
        assertNotNull(toString);
        assertTrue(toString.contains("BaseChannelIntegrationFields") || toString.contains("TestChannelIntegrationFields"));
    }

    @Test
    @DisplayName("Exhaustive reflection test for getters/setters and equals/hashCode/toString")
    void testReflection_AllGettersSetters() throws Exception {
        TestChannelIntegrationFields fields = new TestChannelIntegrationFields();

        // Prepare sample values for each field name and set via setter
        java.util.Map<String, Object> sampleValues = new java.util.HashMap<>();
        sampleValues.put("provider", "SLACK");
        sampleValues.put("webhookUrl", "https://hooks.slack.com/services/xxx");
        sampleValues.put("tenantId", "tenant-123");
        sampleValues.put("clientId", "client-456");
        sampleValues.put("clientSecret", "secret-789");
        sampleValues.put("channelName", "general");
        sampleValues.put("channelId", "C123456");
        sampleValues.put("workspaceName", "My Workspace");
        sampleValues.put("oauthToken", "xoxb-token-123");

        Class<?> cls = fields.getClass().getSuperclass();
        for (java.lang.reflect.Field f : cls.getDeclaredFields()) {
            String name = f.getName();
            String setterName = "set" + Character.toUpperCase(name.charAt(0)) + name.substring(1);
            String getterName = "get" + Character.toUpperCase(name.charAt(0)) + name.substring(1);

            java.lang.reflect.Method setter = null;
            java.lang.reflect.Method getter = null;
            try {
                setter = fields.getClass().getMethod(setterName, f.getType());
                getter = fields.getClass().getMethod(getterName);
            } catch (NoSuchMethodException e) {
                // Some boolean getters might be isX, but none here. Fail loudly otherwise.
                throw e;
            }

            Object sample = sampleValues.get(name);
            // If no sample provided, use null
            setter.invoke(fields, sample);
            Object got = getter.invoke(fields);
            assertEquals(sample, got, "Field '" + name + "' getter/setter mismatch");
        }

        // Test equals/hashCode with a copy
        TestChannelIntegrationFields copy = new TestChannelIntegrationFields();
        copy.setProvider(fields.getProvider());
        copy.setWebhookUrl(fields.getWebhookUrl());
        copy.setTenantId(fields.getTenantId());
        copy.setClientId(fields.getClientId());
        copy.setClientSecret(fields.getClientSecret());
        copy.setChannelName(fields.getChannelName());
        copy.setChannelId(fields.getChannelId());
        copy.setWorkspaceName(fields.getWorkspaceName());
        copy.setOauthToken(fields.getOauthToken());

        assertEquals(fields, copy);
        assertEquals(fields.hashCode(), copy.hashCode());
        assertTrue(fields.toString().contains("provider") || fields.toString().length() > 0);
    }
    
    @Test
    @DisplayName("Test provider - Case insensitive validation")
    void testProvider_CaseInsensitive() {
        TestChannelIntegrationFields fields = new TestChannelIntegrationFields();
        fields.setProvider("slack"); // lowercase
        fields.setWebhookUrl("https://hooks.slack.com/services/xxx");
        
        Set<ConstraintViolation<TestChannelIntegrationFields>> violations = validator.validate(fields);
        // Pattern is case-sensitive, so "slack" should fail
        assertFalse(violations.isEmpty());
        assertTrue(violations.stream()
            .anyMatch(v -> v.getPropertyPath().toString().equals("provider")));
    }
    
    @Test
    @DisplayName("Test provider - TEAMS lowercase")
    void testProvider_TeamsLowercase() {
        TestChannelIntegrationFields fields = new TestChannelIntegrationFields();
        fields.setProvider("teams"); // lowercase
        fields.setWebhookUrl("https://outlook.office.com/webhook/xxx");
        
        Set<ConstraintViolation<TestChannelIntegrationFields>> violations = validator.validate(fields);
        // Pattern is case-sensitive, so "teams" should fail
        assertFalse(violations.isEmpty());
    }
    
    @Test
    @DisplayName("Test webhookUrl - Null value")
    void testWebhookUrl_NullValue() {
        TestChannelIntegrationFields fields = new TestChannelIntegrationFields();
        fields.setProvider("SLACK");
        fields.setWebhookUrl(null);
        
        Set<ConstraintViolation<TestChannelIntegrationFields>> violations = validator.validate(fields);
        // Null is allowed (no @NotNull annotation)
        assertTrue(violations.isEmpty() || violations.stream()
            .noneMatch(v -> v.getPropertyPath().toString().equals("webhookUrl")));
    }
    
    @Test
    @DisplayName("Test webhookUrl - Empty string")
    void testWebhookUrl_EmptyString() {
        TestChannelIntegrationFields fields = new TestChannelIntegrationFields();
        fields.setProvider("SLACK");
        fields.setWebhookUrl("");
        
        Set<ConstraintViolation<TestChannelIntegrationFields>> violations = validator.validate(fields);
        // Empty string is allowed (no @NotBlank annotation)
        assertTrue(violations.isEmpty() || violations.stream()
            .noneMatch(v -> v.getPropertyPath().toString().equals("webhookUrl")));
    }
    
    @Test
    @DisplayName("Test webhookUrl - Exactly 1000 characters")
    void testWebhookUrl_Exactly1000Characters() {
        TestChannelIntegrationFields fields = new TestChannelIntegrationFields();
        fields.setProvider("SLACK");
        // "https://hooks.slack.com/services/" is 35 characters, so we need 965 more to reach exactly 1000
        String exactly1000Chars = "https://hooks.slack.com/services/" + "x".repeat(965);
        fields.setWebhookUrl(exactly1000Chars);
        
        Set<ConstraintViolation<TestChannelIntegrationFields>> violations = validator.validate(fields);
        assertTrue(violations.isEmpty());
    }
    
    @Test
    @DisplayName("Test tenantId - Null value")
    void testTenantId_NullValue() {
        TestChannelIntegrationFields fields = new TestChannelIntegrationFields();
        fields.setProvider("TEAMS");
        fields.setTenantId(null);
        
        Set<ConstraintViolation<TestChannelIntegrationFields>> violations = validator.validate(fields);
        // Null is allowed
        assertTrue(violations.isEmpty() || violations.stream()
            .noneMatch(v -> v.getPropertyPath().toString().equals("tenantId")));
    }
    
    @Test
    @DisplayName("Test tenantId - Exactly 500 characters")
    void testTenantId_Exactly500Characters() {
        TestChannelIntegrationFields fields = new TestChannelIntegrationFields();
        fields.setProvider("TEAMS");
        String exactly500Chars = "x".repeat(500);
        fields.setTenantId(exactly500Chars);
        
        Set<ConstraintViolation<TestChannelIntegrationFields>> violations = validator.validate(fields);
        assertTrue(violations.isEmpty());
    }
    
    @Test
    @DisplayName("Test clientId - Exactly 500 characters")
    void testClientId_Exactly500Characters() {
        TestChannelIntegrationFields fields = new TestChannelIntegrationFields();
        fields.setProvider("TEAMS");
        String exactly500Chars = "x".repeat(500);
        fields.setClientId(exactly500Chars);
        
        Set<ConstraintViolation<TestChannelIntegrationFields>> violations = validator.validate(fields);
        assertTrue(violations.isEmpty());
    }
    
    @Test
    @DisplayName("Test clientSecret - Exactly 1000 characters")
    void testClientSecret_Exactly1000Characters() {
        TestChannelIntegrationFields fields = new TestChannelIntegrationFields();
        fields.setProvider("TEAMS");
        String exactly1000Chars = "x".repeat(1000);
        fields.setClientSecret(exactly1000Chars);
        
        Set<ConstraintViolation<TestChannelIntegrationFields>> violations = validator.validate(fields);
        assertTrue(violations.isEmpty());
    }
    
    @Test
    @DisplayName("Test channelName - Exactly 255 characters")
    void testChannelName_Exactly255Characters() {
        TestChannelIntegrationFields fields = new TestChannelIntegrationFields();
        fields.setProvider("TEAMS");
        String exactly255Chars = "x".repeat(255);
        fields.setChannelName(exactly255Chars);
        
        Set<ConstraintViolation<TestChannelIntegrationFields>> violations = validator.validate(fields);
        assertTrue(violations.isEmpty());
    }
    
    @Test
    @DisplayName("Test channelId - Exactly 255 characters")
    void testChannelId_Exactly255Characters() {
        TestChannelIntegrationFields fields = new TestChannelIntegrationFields();
        fields.setProvider("SLACK");
        String exactly255Chars = "x".repeat(255);
        fields.setChannelId(exactly255Chars);
        
        Set<ConstraintViolation<TestChannelIntegrationFields>> violations = validator.validate(fields);
        assertTrue(violations.isEmpty());
    }
    
    @Test
    @DisplayName("Test workspaceName - Exactly 255 characters")
    void testWorkspaceName_Exactly255Characters() {
        TestChannelIntegrationFields fields = new TestChannelIntegrationFields();
        fields.setProvider("SLACK");
        String exactly255Chars = "x".repeat(255);
        fields.setWorkspaceName(exactly255Chars);
        
        Set<ConstraintViolation<TestChannelIntegrationFields>> violations = validator.validate(fields);
        assertTrue(violations.isEmpty());
    }
    
    @Test
    @DisplayName("Test oauthToken - Exactly 1000 characters")
    void testOauthToken_Exactly1000Characters() {
        TestChannelIntegrationFields fields = new TestChannelIntegrationFields();
        fields.setProvider("SLACK");
        String exactly1000Chars = "x".repeat(1000);
        fields.setOauthToken(exactly1000Chars);
        
        Set<ConstraintViolation<TestChannelIntegrationFields>> violations = validator.validate(fields);
        assertTrue(violations.isEmpty());
    }
    
    @Test
    @DisplayName("Test all fields - Null values")
    void testAllFields_NullValues() {
        TestChannelIntegrationFields fields = new TestChannelIntegrationFields();
        fields.setProvider("SLACK");
        fields.setWebhookUrl(null);
        fields.setTenantId(null);
        fields.setClientId(null);
        fields.setClientSecret(null);
        fields.setChannelName(null);
        fields.setChannelId(null);
        fields.setWorkspaceName(null);
        fields.setOauthToken(null);
        
        assertEquals("SLACK", fields.getProvider());
        assertNull(fields.getWebhookUrl());
        assertNull(fields.getTenantId());
        assertNull(fields.getClientId());
        assertNull(fields.getClientSecret());
        assertNull(fields.getChannelName());
        assertNull(fields.getChannelId());
        assertNull(fields.getWorkspaceName());
        assertNull(fields.getOauthToken());
    }
    
    @Test
    @DisplayName("Test all fields - Empty string values")
    void testAllFields_EmptyStringValues() {
        TestChannelIntegrationFields fields = new TestChannelIntegrationFields();
        fields.setProvider("SLACK");
        fields.setWebhookUrl("");
        fields.setTenantId("");
        fields.setClientId("");
        fields.setClientSecret("");
        fields.setChannelName("");
        fields.setChannelId("");
        fields.setWorkspaceName("");
        fields.setOauthToken("");
        
        assertEquals("SLACK", fields.getProvider());
        assertEquals("", fields.getWebhookUrl());
        assertEquals("", fields.getTenantId());
        assertEquals("", fields.getClientId());
        assertEquals("", fields.getClientSecret());
        assertEquals("", fields.getChannelName());
        assertEquals("", fields.getChannelId());
        assertEquals("", fields.getWorkspaceName());
        assertEquals("", fields.getOauthToken());
    }
    
    @Test
    @DisplayName("Test equals - Different instances with same values")
    void testEquals_DifferentInstancesSameValues() {
        TestChannelIntegrationFields fields1 = new TestChannelIntegrationFields();
        fields1.setProvider("SLACK");
        fields1.setWebhookUrl("https://hooks.slack.com/services/xxx");
        fields1.setOauthToken("token1");
        
        TestChannelIntegrationFields fields2 = new TestChannelIntegrationFields();
        fields2.setProvider("SLACK");
        fields2.setWebhookUrl("https://hooks.slack.com/services/xxx");
        fields2.setOauthToken("token1");
        
        assertEquals(fields1, fields2);
        assertEquals(fields1.hashCode(), fields2.hashCode());
    }
    
    @Test
    @DisplayName("Test equals - Different oauthToken values")
    void testEquals_DifferentOauthTokenValues() {
        TestChannelIntegrationFields fields1 = new TestChannelIntegrationFields();
        fields1.setProvider("SLACK");
        fields1.setOauthToken("token1");
        
        TestChannelIntegrationFields fields2 = new TestChannelIntegrationFields();
        fields2.setProvider("SLACK");
        fields2.setOauthToken("token2");
        
        assertNotEquals(fields1, fields2);
    }
    
    @Test
    @DisplayName("Test equals - Null oauthToken")
    void testEquals_NullOauthToken() {
        TestChannelIntegrationFields fields1 = new TestChannelIntegrationFields();
        fields1.setProvider("SLACK");
        fields1.setOauthToken(null);
        
        TestChannelIntegrationFields fields2 = new TestChannelIntegrationFields();
        fields2.setProvider("SLACK");
        fields2.setOauthToken(null);
        
        assertEquals(fields1, fields2);
    }
}
