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

class SendNotificationRequestTest {

    private Validator validator;
    private SendNotificationRequest request;

    @BeforeEach
    void setUp() {
        ValidatorFactory factory = Validation.buildDefaultValidatorFactory();
        validator = factory.getValidator();
        request = new SendNotificationRequest();
    }

    @Test
    @DisplayName("Test default constructor")
    void testDefaultConstructor() {
        assertNotNull(request);
        assertNull(request.getMessage());
        assertNull(request.getProvider());
        assertNull(request.getChannelId());
        assertNull(request.getChannelName());
    }

    @Test
    @DisplayName("Test all-args constructor")
    void testAllArgsConstructor() {
        SendNotificationRequest request = new SendNotificationRequest(
                "Test message", "SLACK", "channel-123", "channel-name"
        );

        assertEquals("Test message", request.getMessage());
        assertEquals("SLACK", request.getProvider());
        assertEquals("channel-123", request.getChannelId());
        assertEquals("channel-name", request.getChannelName());
    }

    @Test
    @DisplayName("Test setters and getters")
    void testSettersAndGetters() {
        request.setMessage("Test message");
        request.setProvider("TEAMS");
        request.setChannelId("channel-123");
        request.setChannelName("channel-name");

        assertEquals("Test message", request.getMessage());
        assertEquals("TEAMS", request.getProvider());
        assertEquals("channel-123", request.getChannelId());
        assertEquals("channel-name", request.getChannelName());
    }

    @Test
    @DisplayName("Test validation - message is required")
    void testValidation_MessageRequired() {
        Set<ConstraintViolation<SendNotificationRequest>> violations = validator.validate(request);
        assertTrue(violations.size() >= 1);
        assertTrue(violations.stream().anyMatch(v -> v.getPropertyPath().toString().equals("message")));
    }

    @Test
    @DisplayName("Test validation - message cannot be blank")
    void testValidation_MessageNotBlank() {
        request.setMessage("   ");
        Set<ConstraintViolation<SendNotificationRequest>> violations = validator.validate(request);
        assertTrue(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("message")));
    }

    @Test
    @DisplayName("Test validation - message max length")
    void testValidation_MessageMaxLength() {
        request.setMessage("a".repeat(5001));
        Set<ConstraintViolation<SendNotificationRequest>> violations = validator.validate(request);
        assertTrue(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("message") && 
            v.getMessage().contains("5000")));
    }

    @Test
    @DisplayName("Test validation - valid message")
    void testValidation_ValidMessage() {
        request.setMessage("Valid message");
        Set<ConstraintViolation<SendNotificationRequest>> violations = validator.validate(request);
        assertFalse(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("message")));
    }

    @Test
    @DisplayName("Test validation - provider is optional")
    void testValidation_ProviderOptional() {
        request.setMessage("Test message");
        Set<ConstraintViolation<SendNotificationRequest>> violations = validator.validate(request);
        assertFalse(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("provider")));
    }

    @Test
    @DisplayName("Test validation - channel ID is optional")
    void testValidation_ChannelIdOptional() {
        request.setMessage("Test message");
        Set<ConstraintViolation<SendNotificationRequest>> violations = validator.validate(request);
        assertFalse(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("channelId")));
    }

    @Test
    @DisplayName("Test validation - channel name is optional")
    void testValidation_ChannelNameOptional() {
        request.setMessage("Test message");
        Set<ConstraintViolation<SendNotificationRequest>> violations = validator.validate(request);
        assertFalse(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("channelName")));
    }

    @Test
    @DisplayName("Test validation - valid request with all fields")
    void testValidation_ValidRequestWithAllFields() {
        request.setMessage("Test message");
        request.setProvider("SLACK");
        request.setChannelId("channel-123");
        request.setChannelName("channel-name");

        Set<ConstraintViolation<SendNotificationRequest>> violations = validator.validate(request);
        assertTrue(violations.isEmpty());
    }

    @Test
    @DisplayName("Test validation - valid request with only message")
    void testValidation_ValidRequestWithOnlyMessage() {
        request.setMessage("Test message");

        Set<ConstraintViolation<SendNotificationRequest>> violations = validator.validate(request);
        assertTrue(violations.isEmpty());
    }

    @Test
    @DisplayName("Test equals and hashCode")
    void testEqualsAndHashCode() {
        SendNotificationRequest request1 = new SendNotificationRequest(
                "Test message", "SLACK", "channel-123", "channel-name"
        );
        SendNotificationRequest request2 = new SendNotificationRequest(
                "Test message", "SLACK", "channel-123", "channel-name"
        );
        SendNotificationRequest request3 = new SendNotificationRequest(
                "Different message", "SLACK", "channel-123", "channel-name"
        );

        assertEquals(request1, request2);
        assertEquals(request1.hashCode(), request2.hashCode());
        assertNotEquals(request1, request3);
    }

        @Test
        @DisplayName("Test exhaustive equals/hashCode branches")
        void testEqualsHashCodeExhaustive() {
        SendNotificationRequest base = new SendNotificationRequest(
            "msg", "SLACK", "cid", "cname"
        );
        // Reflexive
        assertEquals(base, base);
        // Null
        assertNotEquals(base, null);
        // Different type
        assertNotEquals(base, "string");

        // Equal copy
        SendNotificationRequest same = new SendNotificationRequest("msg", "SLACK", "cid", "cname");
        assertEquals(base, same);
        assertEquals(base.hashCode(), same.hashCode());

        // All-different
        SendNotificationRequest allDiff = new SendNotificationRequest("x", "Y", "Z", "W");
        assertNotEquals(base, allDiff);

        // Field-by-field differences (non-null vs different non-null)
        assertNotEquals(base, new SendNotificationRequest("msg2", "SLACK", "cid", "cname"));
        assertNotEquals(base, new SendNotificationRequest("msg", "TEAMS", "cid", "cname"));
        assertNotEquals(base, new SendNotificationRequest("msg", "SLACK", "cid2", "cname"));
        assertNotEquals(base, new SendNotificationRequest("msg", "SLACK", "cid", "cname2"));

        // Null vs non-null on each field (other null)
        assertNotEquals(base, new SendNotificationRequest(null, "SLACK", "cid", "cname"));
        assertNotEquals(base, new SendNotificationRequest("msg", null, "cid", "cname"));
        assertNotEquals(base, new SendNotificationRequest("msg", "SLACK", null, "cname"));
        assertNotEquals(base, new SendNotificationRequest("msg", "SLACK", "cid", null));

        // Null vs non-null on each field (base null)
        SendNotificationRequest baseMsgNull = new SendNotificationRequest(null, "SLACK", "cid", "cname");
        assertNotEquals(baseMsgNull, same);
        SendNotificationRequest baseProvNull = new SendNotificationRequest("msg", null, "cid", "cname");
        assertNotEquals(baseProvNull, same);
        SendNotificationRequest baseCidNull = new SendNotificationRequest("msg", "SLACK", null, "cname");
        assertNotEquals(baseCidNull, same);
        SendNotificationRequest baseCnameNull = new SendNotificationRequest("msg", "SLACK", "cid", null);
        assertNotEquals(baseCnameNull, same);

        // Two empty objects (all nulls) should be equal
        SendNotificationRequest empty1 = new SendNotificationRequest();
        SendNotificationRequest empty2 = new SendNotificationRequest();
        assertEquals(empty1, empty2);
        assertEquals(empty1.hashCode(), empty2.hashCode());
        }

    @Test
    @DisplayName("Test toString")
    void testToString() {
        request.setMessage("Test message");
        String toString = request.toString();
        assertNotNull(toString);
        assertTrue(toString.contains("Test message"));
    }
}

