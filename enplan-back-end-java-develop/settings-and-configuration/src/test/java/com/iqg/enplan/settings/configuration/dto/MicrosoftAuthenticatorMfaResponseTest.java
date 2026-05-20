package com.iqg.enplan.settings.configuration.dto;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

class MicrosoftAuthenticatorMfaResponseTest {

    private MicrosoftAuthenticatorMfaResponse response;

    @BeforeEach
    void setUp() {
        response = new MicrosoftAuthenticatorMfaResponse();
    }

    @Test
    @DisplayName("Test MicrosoftAuthenticatorMfaResponse - Default Constructor")
    void testDefaultConstructor() {
        assertNotNull(response);
        assertFalse(response.isSuccess());
        assertNull(response.getMessage());
    }

    @Test
    @DisplayName("Test MicrosoftAuthenticatorMfaResponse - Builder")
    void testBuilder() {
        LocalDateTime now = LocalDateTime.now();
        Map<String, Object> additionalInfo = new HashMap<>();
        additionalInfo.put("key1", "value1");

        MicrosoftAuthenticatorMfaResponse response = MicrosoftAuthenticatorMfaResponse.builder()
                .success(true)
                .message("MFA request sent")
                .userEmail("user@example.com")
                .hasAuthenticatorRegistered(true)
                .status("pending")
                .initiatedAt(now)
                .additionalInfo(additionalInfo)
                .build();

        assertTrue(response.isSuccess());
        assertEquals("MFA request sent", response.getMessage());
        assertEquals("user@example.com", response.getUserEmail());
        assertTrue(response.isHasAuthenticatorRegistered());
        assertEquals("pending", response.getStatus());
        assertEquals(now, response.getInitiatedAt());
        assertNotNull(response.getAdditionalInfo());
    }

    @Test
    @DisplayName("Test MicrosoftAuthenticatorMfaResponse - Builder with partial fields")
    void testBuilderWithPartialFields() {
        MicrosoftAuthenticatorMfaResponse response = MicrosoftAuthenticatorMfaResponse.builder()
                .success(true)
                .message("Partial message")
                .build();

        assertTrue(response.isSuccess());
        assertEquals("Partial message", response.getMessage());
        assertNull(response.getUserEmail());
        assertFalse(response.isHasAuthenticatorRegistered());
        assertNull(response.getStatus());
        assertNull(response.getInitiatedAt());
        assertNull(response.getAdditionalInfo());
    }

    @Test
    @DisplayName("Test MicrosoftAuthenticatorMfaResponse - Builder with null values")
    void testBuilderWithNullValues() {
        MicrosoftAuthenticatorMfaResponse response = MicrosoftAuthenticatorMfaResponse.builder()
                .success(false)
                .message(null)
                .userEmail(null)
                .hasAuthenticatorRegistered(false)
                .status(null)
                .initiatedAt(null)
                .additionalInfo(null)
                .build();

        assertFalse(response.isSuccess());
        assertNull(response.getMessage());
        assertNull(response.getUserEmail());
        assertFalse(response.isHasAuthenticatorRegistered());
        assertNull(response.getStatus());
        assertNull(response.getInitiatedAt());
        assertNull(response.getAdditionalInfo());
    }

    @Test
    @DisplayName("Test MicrosoftAuthenticatorMfaResponse - Setters and Getters")
    void testSettersAndGetters() {
        LocalDateTime now = LocalDateTime.now();
        Map<String, Object> additionalInfo = new HashMap<>();
        additionalInfo.put("key1", "value1");

        response.setSuccess(true);
        response.setMessage("MFA request sent");
        response.setUserEmail("user@example.com");
        response.setHasAuthenticatorRegistered(true);
        response.setStatus("approved");
        response.setInitiatedAt(now);
        response.setAdditionalInfo(additionalInfo);

        assertTrue(response.isSuccess());
        assertEquals("MFA request sent", response.getMessage());
        assertEquals("user@example.com", response.getUserEmail());
        assertTrue(response.isHasAuthenticatorRegistered());
        assertEquals("approved", response.getStatus());
        assertEquals(now, response.getInitiatedAt());
        assertNotNull(response.getAdditionalInfo());
    }

    @Test
    @DisplayName("Test MicrosoftAuthenticatorMfaResponse - AllArgsConstructor")
    void testAllArgsConstructor() {
        LocalDateTime now = LocalDateTime.now();
        Map<String, Object> additionalInfo = new HashMap<>();

        MicrosoftAuthenticatorMfaResponse response = new MicrosoftAuthenticatorMfaResponse(
                true, "Message", "user@example.com", true, "pending", now, additionalInfo
        );

        assertTrue(response.isSuccess());
        assertEquals("Message", response.getMessage());
        assertEquals("user@example.com", response.getUserEmail());
    }

    @Test
    @DisplayName("Test MicrosoftAuthenticatorMfaResponse - Equals and hashCode")
    void testEqualsAndHashCode() {
        LocalDateTime now = LocalDateTime.now();
        Map<String, Object> info1 = new HashMap<>();
        info1.put("key1", "value1");
        Map<String, Object> info2 = new HashMap<>();
        info2.put("key1", "value1");
        Map<String, Object> info3 = new HashMap<>();
        info3.put("key2", "value2");

        MicrosoftAuthenticatorMfaResponse response1 = MicrosoftAuthenticatorMfaResponse.builder()
                .success(true)
                .message("Message")
                .userEmail("user@example.com")
                .hasAuthenticatorRegistered(true)
                .status("pending")
                .initiatedAt(now)
                .additionalInfo(info1)
                .build();
        MicrosoftAuthenticatorMfaResponse response2 = MicrosoftAuthenticatorMfaResponse.builder()
                .success(true)
                .message("Message")
                .userEmail("user@example.com")
                .hasAuthenticatorRegistered(true)
                .status("pending")
                .initiatedAt(now)
                .additionalInfo(info2)
                .build();
        MicrosoftAuthenticatorMfaResponse response3 = MicrosoftAuthenticatorMfaResponse.builder()
                .success(false)
                .message("Message")
                .userEmail("user@example.com")
                .hasAuthenticatorRegistered(true)
                .status("pending")
                .initiatedAt(now)
                .additionalInfo(info1)
                .build();

        assertEquals(response1, response2);
        assertEquals(response1.hashCode(), response2.hashCode());
        assertNotEquals(response1, response3);
    }

    @Test
    @DisplayName("Test MicrosoftAuthenticatorMfaResponse - Equals with null")
    void testEqualsWithNull() {
        MicrosoftAuthenticatorMfaResponse response = MicrosoftAuthenticatorMfaResponse.builder()
                .success(true)
                .message("Message")
                .build();
        
        assertNotEquals(response, null);
        assertNotEquals(null, response);
    }

    @Test
    @DisplayName("Test MicrosoftAuthenticatorMfaResponse - Equals with different class")
    void testEqualsWithDifferentClass() {
        MicrosoftAuthenticatorMfaResponse response = MicrosoftAuthenticatorMfaResponse.builder()
                .success(true)
                .build();
        
        assertNotEquals(response, "not a response");
        assertNotEquals(response, new Object());
    }

    @Test
    @DisplayName("Test MicrosoftAuthenticatorMfaResponse - Equals with same reference")
    void testEqualsWithSameReference() {
        MicrosoftAuthenticatorMfaResponse response = MicrosoftAuthenticatorMfaResponse.builder()
                .success(true)
                .message("Message")
                .build();
        
        assertEquals(response, response);
    }

    @Test
    @DisplayName("Test MicrosoftAuthenticatorMfaResponse - Equals with different success field")
    void testEqualsWithDifferentSuccess() {
        LocalDateTime now = LocalDateTime.now();
        MicrosoftAuthenticatorMfaResponse response1 = MicrosoftAuthenticatorMfaResponse.builder()
                .success(true)
                .message("Message")
                .userEmail("user@example.com")
                .hasAuthenticatorRegistered(true)
                .status("pending")
                .initiatedAt(now)
                .additionalInfo(new HashMap<>())
                .build();
        MicrosoftAuthenticatorMfaResponse response2 = MicrosoftAuthenticatorMfaResponse.builder()
                .success(false)
                .message("Message")
                .userEmail("user@example.com")
                .hasAuthenticatorRegistered(true)
                .status("pending")
                .initiatedAt(now)
                .additionalInfo(new HashMap<>())
                .build();
        
        assertNotEquals(response1, response2);
    }

    @Test
    @DisplayName("Test MicrosoftAuthenticatorMfaResponse - Equals with different message field")
    void testEqualsWithDifferentMessage() {
        LocalDateTime now = LocalDateTime.now();
        MicrosoftAuthenticatorMfaResponse response1 = MicrosoftAuthenticatorMfaResponse.builder()
                .success(true)
                .message("Message1")
                .userEmail("user@example.com")
                .hasAuthenticatorRegistered(true)
                .status("pending")
                .initiatedAt(now)
                .additionalInfo(new HashMap<>())
                .build();
        MicrosoftAuthenticatorMfaResponse response2 = MicrosoftAuthenticatorMfaResponse.builder()
                .success(true)
                .message("Message2")
                .userEmail("user@example.com")
                .hasAuthenticatorRegistered(true)
                .status("pending")
                .initiatedAt(now)
                .additionalInfo(new HashMap<>())
                .build();
        
        assertNotEquals(response1, response2);
    }

    @Test
    @DisplayName("Test MicrosoftAuthenticatorMfaResponse - Equals with null message field")
    void testEqualsWithNullMessage() {
        LocalDateTime now = LocalDateTime.now();
        MicrosoftAuthenticatorMfaResponse response1 = MicrosoftAuthenticatorMfaResponse.builder()
                .success(true)
                .message(null)
                .userEmail("user@example.com")
                .hasAuthenticatorRegistered(true)
                .status("pending")
                .initiatedAt(now)
                .additionalInfo(new HashMap<>())
                .build();
        MicrosoftAuthenticatorMfaResponse response2 = MicrosoftAuthenticatorMfaResponse.builder()
                .success(true)
                .message("Message")
                .userEmail("user@example.com")
                .hasAuthenticatorRegistered(true)
                .status("pending")
                .initiatedAt(now)
                .additionalInfo(new HashMap<>())
                .build();
        MicrosoftAuthenticatorMfaResponse response3 = MicrosoftAuthenticatorMfaResponse.builder()
                .success(true)
                .message(null)
                .userEmail("user@example.com")
                .hasAuthenticatorRegistered(true)
                .status("pending")
                .initiatedAt(now)
                .additionalInfo(new HashMap<>())
                .build();
        
        assertNotEquals(response1, response2);
        assertEquals(response1, response3);
    }

    @Test
    @DisplayName("Test MicrosoftAuthenticatorMfaResponse - Equals with different userEmail field")
    void testEqualsWithDifferentUserEmail() {
        LocalDateTime now = LocalDateTime.now();
        MicrosoftAuthenticatorMfaResponse response1 = MicrosoftAuthenticatorMfaResponse.builder()
                .success(true)
                .message("Message")
                .userEmail("user1@example.com")
                .hasAuthenticatorRegistered(true)
                .status("pending")
                .initiatedAt(now)
                .additionalInfo(new HashMap<>())
                .build();
        MicrosoftAuthenticatorMfaResponse response2 = MicrosoftAuthenticatorMfaResponse.builder()
                .success(true)
                .message("Message")
                .userEmail("user2@example.com")
                .hasAuthenticatorRegistered(true)
                .status("pending")
                .initiatedAt(now)
                .additionalInfo(new HashMap<>())
                .build();
        
        assertNotEquals(response1, response2);
    }

    @Test
    @DisplayName("Test MicrosoftAuthenticatorMfaResponse - Equals with null userEmail field")
    void testEqualsWithNullUserEmail() {
        LocalDateTime now = LocalDateTime.now();
        MicrosoftAuthenticatorMfaResponse response1 = MicrosoftAuthenticatorMfaResponse.builder()
                .success(true)
                .message("Message")
                .userEmail(null)
                .hasAuthenticatorRegistered(true)
                .status("pending")
                .initiatedAt(now)
                .additionalInfo(new HashMap<>())
                .build();
        MicrosoftAuthenticatorMfaResponse response2 = MicrosoftAuthenticatorMfaResponse.builder()
                .success(true)
                .message("Message")
                .userEmail("user@example.com")
                .hasAuthenticatorRegistered(true)
                .status("pending")
                .initiatedAt(now)
                .additionalInfo(new HashMap<>())
                .build();
        MicrosoftAuthenticatorMfaResponse response3 = MicrosoftAuthenticatorMfaResponse.builder()
                .success(true)
                .message("Message")
                .userEmail(null)
                .hasAuthenticatorRegistered(true)
                .status("pending")
                .initiatedAt(now)
                .additionalInfo(new HashMap<>())
                .build();
        
        assertNotEquals(response1, response2);
        assertEquals(response1, response3);
    }

    @Test
    @DisplayName("Test MicrosoftAuthenticatorMfaResponse - Equals with different hasAuthenticatorRegistered field")
    void testEqualsWithDifferentHasAuthenticatorRegistered() {
        LocalDateTime now = LocalDateTime.now();
        MicrosoftAuthenticatorMfaResponse response1 = MicrosoftAuthenticatorMfaResponse.builder()
                .success(true)
                .message("Message")
                .userEmail("user@example.com")
                .hasAuthenticatorRegistered(true)
                .status("pending")
                .initiatedAt(now)
                .additionalInfo(new HashMap<>())
                .build();
        MicrosoftAuthenticatorMfaResponse response2 = MicrosoftAuthenticatorMfaResponse.builder()
                .success(true)
                .message("Message")
                .userEmail("user@example.com")
                .hasAuthenticatorRegistered(false)
                .status("pending")
                .initiatedAt(now)
                .additionalInfo(new HashMap<>())
                .build();
        
        assertNotEquals(response1, response2);
    }

    @Test
    @DisplayName("Test MicrosoftAuthenticatorMfaResponse - Equals with different status field")
    void testEqualsWithDifferentStatus() {
        LocalDateTime now = LocalDateTime.now();
        MicrosoftAuthenticatorMfaResponse response1 = MicrosoftAuthenticatorMfaResponse.builder()
                .success(true)
                .message("Message")
                .userEmail("user@example.com")
                .hasAuthenticatorRegistered(true)
                .status("pending")
                .initiatedAt(now)
                .additionalInfo(new HashMap<>())
                .build();
        MicrosoftAuthenticatorMfaResponse response2 = MicrosoftAuthenticatorMfaResponse.builder()
                .success(true)
                .message("Message")
                .userEmail("user@example.com")
                .hasAuthenticatorRegistered(true)
                .status("approved")
                .initiatedAt(now)
                .additionalInfo(new HashMap<>())
                .build();
        
        assertNotEquals(response1, response2);
    }

    @Test
    @DisplayName("Test MicrosoftAuthenticatorMfaResponse - Equals with null status field")
    void testEqualsWithNullStatus() {
        LocalDateTime now = LocalDateTime.now();
        MicrosoftAuthenticatorMfaResponse response1 = MicrosoftAuthenticatorMfaResponse.builder()
                .success(true)
                .message("Message")
                .userEmail("user@example.com")
                .hasAuthenticatorRegistered(true)
                .status(null)
                .initiatedAt(now)
                .additionalInfo(new HashMap<>())
                .build();
        MicrosoftAuthenticatorMfaResponse response2 = MicrosoftAuthenticatorMfaResponse.builder()
                .success(true)
                .message("Message")
                .userEmail("user@example.com")
                .hasAuthenticatorRegistered(true)
                .status("pending")
                .initiatedAt(now)
                .additionalInfo(new HashMap<>())
                .build();
        MicrosoftAuthenticatorMfaResponse response3 = MicrosoftAuthenticatorMfaResponse.builder()
                .success(true)
                .message("Message")
                .userEmail("user@example.com")
                .hasAuthenticatorRegistered(true)
                .status(null)
                .initiatedAt(now)
                .additionalInfo(new HashMap<>())
                .build();
        
        assertNotEquals(response1, response2);
        assertEquals(response1, response3);
    }

    @Test
    @DisplayName("Test MicrosoftAuthenticatorMfaResponse - Equals with different initiatedAt field")
    void testEqualsWithDifferentInitiatedAt() {
        LocalDateTime now1 = LocalDateTime.now();
        LocalDateTime now2 = now1.plusSeconds(1);
        MicrosoftAuthenticatorMfaResponse response1 = MicrosoftAuthenticatorMfaResponse.builder()
                .success(true)
                .message("Message")
                .userEmail("user@example.com")
                .hasAuthenticatorRegistered(true)
                .status("pending")
                .initiatedAt(now1)
                .additionalInfo(new HashMap<>())
                .build();
        MicrosoftAuthenticatorMfaResponse response2 = MicrosoftAuthenticatorMfaResponse.builder()
                .success(true)
                .message("Message")
                .userEmail("user@example.com")
                .hasAuthenticatorRegistered(true)
                .status("pending")
                .initiatedAt(now2)
                .additionalInfo(new HashMap<>())
                .build();
        
        assertNotEquals(response1, response2);
    }

    @Test
    @DisplayName("Test MicrosoftAuthenticatorMfaResponse - Equals with null initiatedAt field")
    void testEqualsWithNullInitiatedAt() {
        MicrosoftAuthenticatorMfaResponse response1 = MicrosoftAuthenticatorMfaResponse.builder()
                .success(true)
                .message("Message")
                .userEmail("user@example.com")
                .hasAuthenticatorRegistered(true)
                .status("pending")
                .initiatedAt(null)
                .additionalInfo(new HashMap<>())
                .build();
        MicrosoftAuthenticatorMfaResponse response2 = MicrosoftAuthenticatorMfaResponse.builder()
                .success(true)
                .message("Message")
                .userEmail("user@example.com")
                .hasAuthenticatorRegistered(true)
                .status("pending")
                .initiatedAt(LocalDateTime.now())
                .additionalInfo(new HashMap<>())
                .build();
        MicrosoftAuthenticatorMfaResponse response3 = MicrosoftAuthenticatorMfaResponse.builder()
                .success(true)
                .message("Message")
                .userEmail("user@example.com")
                .hasAuthenticatorRegistered(true)
                .status("pending")
                .initiatedAt(null)
                .additionalInfo(new HashMap<>())
                .build();
        
        assertNotEquals(response1, response2);
        assertEquals(response1, response3);
    }

    @Test
    @DisplayName("Test MicrosoftAuthenticatorMfaResponse - Equals with different additionalInfo field")
    void testEqualsWithDifferentAdditionalInfo() {
        LocalDateTime now = LocalDateTime.now();
        Map<String, Object> info1 = new HashMap<>();
        info1.put("key1", "value1");
        Map<String, Object> info2 = new HashMap<>();
        info2.put("key2", "value2");
        
        MicrosoftAuthenticatorMfaResponse response1 = MicrosoftAuthenticatorMfaResponse.builder()
                .success(true)
                .message("Message")
                .userEmail("user@example.com")
                .hasAuthenticatorRegistered(true)
                .status("pending")
                .initiatedAt(now)
                .additionalInfo(info1)
                .build();
        MicrosoftAuthenticatorMfaResponse response2 = MicrosoftAuthenticatorMfaResponse.builder()
                .success(true)
                .message("Message")
                .userEmail("user@example.com")
                .hasAuthenticatorRegistered(true)
                .status("pending")
                .initiatedAt(now)
                .additionalInfo(info2)
                .build();
        
        assertNotEquals(response1, response2);
    }

    @Test
    @DisplayName("Test MicrosoftAuthenticatorMfaResponse - Equals with null additionalInfo field")
    void testEqualsWithNullAdditionalInfo() {
        LocalDateTime now = LocalDateTime.now();
        Map<String, Object> info1 = new HashMap<>();
        info1.put("key1", "value1");
        
        MicrosoftAuthenticatorMfaResponse response1 = MicrosoftAuthenticatorMfaResponse.builder()
                .success(true)
                .message("Message")
                .userEmail("user@example.com")
                .hasAuthenticatorRegistered(true)
                .status("pending")
                .initiatedAt(now)
                .additionalInfo(null)
                .build();
        MicrosoftAuthenticatorMfaResponse response2 = MicrosoftAuthenticatorMfaResponse.builder()
                .success(true)
                .message("Message")
                .userEmail("user@example.com")
                .hasAuthenticatorRegistered(true)
                .status("pending")
                .initiatedAt(now)
                .additionalInfo(info1)
                .build();
        MicrosoftAuthenticatorMfaResponse response3 = MicrosoftAuthenticatorMfaResponse.builder()
                .success(true)
                .message("Message")
                .userEmail("user@example.com")
                .hasAuthenticatorRegistered(true)
                .status("pending")
                .initiatedAt(now)
                .additionalInfo(null)
                .build();
        
        assertNotEquals(response1, response2);
        assertEquals(response1, response3);
    }

    @Test
    @DisplayName("Test MicrosoftAuthenticatorMfaResponse - HashCode with all fields")
    void testHashCodeWithAllFields() {
        LocalDateTime now = LocalDateTime.now();
        Map<String, Object> info = new HashMap<>();
        info.put("key1", "value1");
        
        MicrosoftAuthenticatorMfaResponse response1 = MicrosoftAuthenticatorMfaResponse.builder()
                .success(true)
                .message("Message")
                .userEmail("user@example.com")
                .hasAuthenticatorRegistered(true)
                .status("pending")
                .initiatedAt(now)
                .additionalInfo(info)
                .build();
        MicrosoftAuthenticatorMfaResponse response2 = MicrosoftAuthenticatorMfaResponse.builder()
                .success(true)
                .message("Message")
                .userEmail("user@example.com")
                .hasAuthenticatorRegistered(true)
                .status("pending")
                .initiatedAt(now)
                .additionalInfo(info)
                .build();
        
        assertEquals(response1.hashCode(), response2.hashCode());
    }

    @Test
    @DisplayName("Test MicrosoftAuthenticatorMfaResponse - HashCode with null fields")
    void testHashCodeWithNullFields() {
        MicrosoftAuthenticatorMfaResponse response1 = MicrosoftAuthenticatorMfaResponse.builder()
                .success(false)
                .message(null)
                .userEmail(null)
                .hasAuthenticatorRegistered(false)
                .status(null)
                .initiatedAt(null)
                .additionalInfo(null)
                .build();
        MicrosoftAuthenticatorMfaResponse response2 = MicrosoftAuthenticatorMfaResponse.builder()
                .success(false)
                .message(null)
                .userEmail(null)
                .hasAuthenticatorRegistered(false)
                .status(null)
                .initiatedAt(null)
                .additionalInfo(null)
                .build();
        
        assertEquals(response1.hashCode(), response2.hashCode());
    }

    @Test
    @DisplayName("Test MicrosoftAuthenticatorMfaResponse - ToString")
    void testToString() {
        response.setSuccess(true);
        response.setMessage("MFA request sent");
        response.setUserEmail("user@example.com");
        String toString = response.toString();
        assertNotNull(toString);
        assertTrue(toString.contains("MFA request sent") || toString.contains("user@example.com"));
    }

    @Test
    @DisplayName("Test MicrosoftAuthenticatorMfaResponse - ToString with all fields")
    void testToStringWithAllFields() {
        LocalDateTime now = LocalDateTime.now();
        Map<String, Object> additionalInfo = new HashMap<>();
        additionalInfo.put("key1", "value1");
        
        MicrosoftAuthenticatorMfaResponse response = MicrosoftAuthenticatorMfaResponse.builder()
                .success(true)
                .message("MFA request sent")
                .userEmail("user@example.com")
                .hasAuthenticatorRegistered(true)
                .status("pending")
                .initiatedAt(now)
                .additionalInfo(additionalInfo)
                .build();
        
        String toString = response.toString();
        assertNotNull(toString);
        assertTrue(toString.contains("MicrosoftAuthenticatorMfaResponse"));
    }

    @Test
    @DisplayName("Test MicrosoftAuthenticatorMfaResponse - ToString with null fields")
    void testToStringWithNullFields() {
        MicrosoftAuthenticatorMfaResponse response = MicrosoftAuthenticatorMfaResponse.builder()
                .success(false)
                .message(null)
                .userEmail(null)
                .hasAuthenticatorRegistered(false)
                .status(null)
                .initiatedAt(null)
                .additionalInfo(null)
                .build();
        
        String toString = response.toString();
        assertNotNull(toString);
        assertTrue(toString.contains("MicrosoftAuthenticatorMfaResponse"));
    }

    @Test
    @DisplayName("Test MicrosoftAuthenticatorMfaResponse - Null values")
    void testNullValues() {
        response.setSuccess(false);
        response.setMessage(null);
        response.setUserEmail(null);
        response.setStatus(null);
        response.setInitiatedAt(null);
        response.setAdditionalInfo(null);

        assertFalse(response.isSuccess());
        assertNull(response.getMessage());
        assertNull(response.getUserEmail());
        assertNull(response.getStatus());
        assertNull(response.getInitiatedAt());
        assertNull(response.getAdditionalInfo());
    }

    @Test
    @DisplayName("Test MicrosoftAuthenticatorMfaResponse - Different status values")
    void testDifferentStatusValues() {
        String[] statuses = {"pending", "approved", "denied", "timeout"};
        for (String status : statuses) {
            response.setStatus(status);
            assertEquals(status, response.getStatus());
        }
    }

    @Test
    @DisplayName("Test MicrosoftAuthenticatorMfaResponse - HasAuthenticatorRegistered false")
    void testHasAuthenticatorRegisteredFalse() {
        response.setHasAuthenticatorRegistered(false);
        assertFalse(response.isHasAuthenticatorRegistered());
    }

    @Test
    @DisplayName("Test MicrosoftAuthenticatorMfaResponse - Equals with empty maps")
    void testEqualsWithEmptyMaps() {
        LocalDateTime now = LocalDateTime.now();
        Map<String, Object> emptyMap1 = new HashMap<>();
        Map<String, Object> emptyMap2 = new HashMap<>();
        
        MicrosoftAuthenticatorMfaResponse response1 = MicrosoftAuthenticatorMfaResponse.builder()
                .success(true)
                .message("Message")
                .userEmail("user@example.com")
                .hasAuthenticatorRegistered(true)
                .status("pending")
                .initiatedAt(now)
                .additionalInfo(emptyMap1)
                .build();
        MicrosoftAuthenticatorMfaResponse response2 = MicrosoftAuthenticatorMfaResponse.builder()
                .success(true)
                .message("Message")
                .userEmail("user@example.com")
                .hasAuthenticatorRegistered(true)
                .status("pending")
                .initiatedAt(now)
                .additionalInfo(emptyMap2)
                .build();
        
        assertEquals(response1, response2);
        assertEquals(response1.hashCode(), response2.hashCode());
    }

    @Test
    @DisplayName("Test MicrosoftAuthenticatorMfaResponse - Comprehensive equality test")
    void testComprehensiveEquality() {
        LocalDateTime now = LocalDateTime.of(2024, 1, 1, 12, 0, 0);
        Map<String, Object> info1 = new HashMap<>();
        info1.put("key1", "value1");
        info1.put("key2", 123);
        Map<String, Object> info2 = new HashMap<>();
        info2.put("key1", "value1");
        info2.put("key2", 123);
        
        MicrosoftAuthenticatorMfaResponse response1 = MicrosoftAuthenticatorMfaResponse.builder()
                .success(true)
                .message("Test Message")
                .userEmail("test@example.com")
                .hasAuthenticatorRegistered(true)
                .status("approved")
                .initiatedAt(now)
                .additionalInfo(info1)
                .build();
        MicrosoftAuthenticatorMfaResponse response2 = MicrosoftAuthenticatorMfaResponse.builder()
                .success(true)
                .message("Test Message")
                .userEmail("test@example.com")
                .hasAuthenticatorRegistered(true)
                .status("approved")
                .initiatedAt(now)
                .additionalInfo(info2)
                .build();
        
        assertEquals(response1, response2);
        assertEquals(response1.hashCode(), response2.hashCode());
    }

    @Test
    @DisplayName("Test MicrosoftAuthenticatorMfaResponse - Equals with setter vs builder")
    void testEqualsSetterVsBuilder() {
        LocalDateTime now = LocalDateTime.now();
        Map<String, Object> info = new HashMap<>();
        info.put("key", "value");
        
        MicrosoftAuthenticatorMfaResponse response1 = new MicrosoftAuthenticatorMfaResponse();
        response1.setSuccess(true);
        response1.setMessage("Message");
        response1.setUserEmail("user@example.com");
        response1.setHasAuthenticatorRegistered(true);
        response1.setStatus("pending");
        response1.setInitiatedAt(now);
        response1.setAdditionalInfo(info);
        
        MicrosoftAuthenticatorMfaResponse response2 = MicrosoftAuthenticatorMfaResponse.builder()
                .success(true)
                .message("Message")
                .userEmail("user@example.com")
                .hasAuthenticatorRegistered(true)
                .status("pending")
                .initiatedAt(now)
                .additionalInfo(info)
                .build();
        
        assertEquals(response1, response2);
        assertEquals(response1.hashCode(), response2.hashCode());
    }

    @Test
    @DisplayName("Test MicrosoftAuthenticatorMfaResponse - Equals with AllArgsConstructor vs Builder")
    void testEqualsAllArgsConstructorVsBuilder() {
        LocalDateTime now = LocalDateTime.now();
        Map<String, Object> info = new HashMap<>();
        info.put("key", "value");
        
        MicrosoftAuthenticatorMfaResponse response1 = new MicrosoftAuthenticatorMfaResponse(
                true, "Message", "user@example.com", true, "pending", now, info
        );
        
        MicrosoftAuthenticatorMfaResponse response2 = MicrosoftAuthenticatorMfaResponse.builder()
                .success(true)
                .message("Message")
                .userEmail("user@example.com")
                .hasAuthenticatorRegistered(true)
                .status("pending")
                .initiatedAt(now)
                .additionalInfo(info)
                .build();
        
        assertEquals(response1, response2);
        assertEquals(response1.hashCode(), response2.hashCode());
    }

    @Test
    @DisplayName("Test MicrosoftAuthenticatorMfaResponse - Equals with mixed null and non-null fields")
    void testEqualsWithMixedNullAndNonNullFields() {
        LocalDateTime now = LocalDateTime.now();
        
        MicrosoftAuthenticatorMfaResponse response1 = MicrosoftAuthenticatorMfaResponse.builder()
                .success(true)
                .message(null)
                .userEmail("user@example.com")
                .hasAuthenticatorRegistered(false)
                .status(null)
                .initiatedAt(now)
                .additionalInfo(null)
                .build();
        
        MicrosoftAuthenticatorMfaResponse response2 = MicrosoftAuthenticatorMfaResponse.builder()
                .success(true)
                .message(null)
                .userEmail("user@example.com")
                .hasAuthenticatorRegistered(false)
                .status(null)
                .initiatedAt(now)
                .additionalInfo(null)
                .build();
        
        assertEquals(response1, response2);
        assertEquals(response1.hashCode(), response2.hashCode());
    }

    @Test
    @DisplayName("Test MicrosoftAuthenticatorMfaResponse - Equals with all boolean combinations")
    void testEqualsWithAllBooleanCombinations() {
        LocalDateTime now = LocalDateTime.now();
        
        // Test all 4 combinations of boolean fields
        boolean[] successValues = {true, false};
        boolean[] hasAuthenticatorValues = {true, false};
        
        for (boolean success : successValues) {
            for (boolean hasAuth : hasAuthenticatorValues) {
                MicrosoftAuthenticatorMfaResponse response1 = MicrosoftAuthenticatorMfaResponse.builder()
                        .success(success)
                        .message("Message")
                        .userEmail("user@example.com")
                        .hasAuthenticatorRegistered(hasAuth)
                        .status("pending")
                        .initiatedAt(now)
                        .additionalInfo(new HashMap<>())
                        .build();
                
                MicrosoftAuthenticatorMfaResponse response2 = MicrosoftAuthenticatorMfaResponse.builder()
                        .success(success)
                        .message("Message")
                        .userEmail("user@example.com")
                        .hasAuthenticatorRegistered(hasAuth)
                        .status("pending")
                        .initiatedAt(now)
                        .additionalInfo(new HashMap<>())
                        .build();
                
                assertEquals(response1, response2);
                assertEquals(response1.hashCode(), response2.hashCode());
            }
        }
    }

    @Test
    @DisplayName("Test MicrosoftAuthenticatorMfaResponse - Equals symmetry and transitivity")
    void testEqualsSymmetryAndTransitivity() {
        LocalDateTime now = LocalDateTime.now();
        Map<String, Object> info = new HashMap<>();
        info.put("key", "value");
        
        MicrosoftAuthenticatorMfaResponse response1 = MicrosoftAuthenticatorMfaResponse.builder()
                .success(true)
                .message("Message")
                .userEmail("user@example.com")
                .hasAuthenticatorRegistered(true)
                .status("pending")
                .initiatedAt(now)
                .additionalInfo(info)
                .build();
        
        MicrosoftAuthenticatorMfaResponse response2 = MicrosoftAuthenticatorMfaResponse.builder()
                .success(true)
                .message("Message")
                .userEmail("user@example.com")
                .hasAuthenticatorRegistered(true)
                .status("pending")
                .initiatedAt(now)
                .additionalInfo(info)
                .build();
        
        MicrosoftAuthenticatorMfaResponse response3 = MicrosoftAuthenticatorMfaResponse.builder()
                .success(true)
                .message("Message")
                .userEmail("user@example.com")
                .hasAuthenticatorRegistered(true)
                .status("pending")
                .initiatedAt(now)
                .additionalInfo(info)
                .build();
        
        // Symmetry: if a.equals(b), then b.equals(a)
        assertEquals(response1, response2);
        assertEquals(response2, response1);
        
        // Transitivity: if a.equals(b) and b.equals(c), then a.equals(c)
        assertEquals(response1, response2);
        assertEquals(response2, response3);
        assertEquals(response1, response3);
    }
}

