package com.iqg.enplan.settings.configuration.util;

import com.iqg.enplan.settings.configuration.dto.SsoAuthenticationResponse;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.util.HashMap;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Test class for MicrosoftGraphUtil.
 */
@DisplayName("MicrosoftGraphUtil Tests")
class MicrosoftGraphUtilTest {

    @Test
    @DisplayName("Test parseGraphResponse - Valid JSON")
    void testParseGraphResponse_ValidJson() {
        String json = "{\"id\":\"user-123\",\"mail\":\"user@example.com\",\"displayName\":\"Test User\"}";
        Map<String, Object> result = MicrosoftGraphUtil.parseGraphResponse(json);
        
        assertNotNull(result);
        assertEquals("user-123", result.get("id"));
        assertEquals("user@example.com", result.get("mail"));
        assertEquals("Test User", result.get("displayName"));
    }

    @Test
    @DisplayName("Test parseGraphResponse - Invalid JSON")
    void testParseGraphResponse_InvalidJson() {
        String json = "invalid json";
        Map<String, Object> result = MicrosoftGraphUtil.parseGraphResponse(json);
        
        assertNotNull(result);
        assertTrue(result.isEmpty());
    }

    @Test
    @DisplayName("Test parseGraphResponse - Empty string")
    void testParseGraphResponse_EmptyString() {
        Map<String, Object> result = MicrosoftGraphUtil.parseGraphResponse("");
        assertNotNull(result);
        assertTrue(result.isEmpty());
    }

    @Test
    @DisplayName("Test parseGraphResponse - Null input")
    void testParseGraphResponse_NullInput() {
        Map<String, Object> result = MicrosoftGraphUtil.parseGraphResponse(null);
        assertNotNull(result);
        assertTrue(result.isEmpty());
    }

    @Test
    @DisplayName("Test enhanceResponseWithUserInfo - Complete user info")
    void testEnhanceResponseWithUserInfo_CompleteUserInfo() {
        Map<String, Object> userInfo = new HashMap<>();
        userInfo.put("id", "user-123");
        userInfo.put("mail", "user@example.com");
        userInfo.put("displayName", "Test User");
        userInfo.put("givenName", "Test");
        userInfo.put("surname", "User");
        userInfo.put("officeLocation", "Office-123");
        
        SsoAuthenticationResponse.SsoAuthenticationResponseBuilder builder = 
            SsoAuthenticationResponse.builder();
        
        MicrosoftGraphUtil.enhanceResponseWithUserInfo(builder, userInfo);
        SsoAuthenticationResponse response = builder.build();
        
        assertEquals("user-123", response.getUserId());
        assertEquals("user@example.com", response.getEmail());
        assertEquals("Test User", response.getDisplayName());
        assertEquals("Test", response.getFirstName());
        assertEquals("User", response.getLastName());
        assertEquals("Office-123", response.getOrganizationId());
        assertNotNull(response.getAdditionalClaims());
    }

    @Test
    @DisplayName("Test enhanceResponseWithUserInfo - With userPrincipalName fallback")
    void testEnhanceResponseWithUserInfo_WithUserPrincipalNameFallback() {
        Map<String, Object> userInfo = new HashMap<>();
        userInfo.put("id", "user-123");
        userInfo.put("userPrincipalName", "user@example.com");
        userInfo.put("displayName", "Test User");
        
        SsoAuthenticationResponse.SsoAuthenticationResponseBuilder builder = 
            SsoAuthenticationResponse.builder();
        
        MicrosoftGraphUtil.enhanceResponseWithUserInfo(builder, userInfo);
        SsoAuthenticationResponse response = builder.build();
        
        assertEquals("user@example.com", response.getEmail());
    }

    @Test
    @DisplayName("Test enhanceResponseWithUserInfo - Null user info")
    void testEnhanceResponseWithUserInfo_NullUserInfo() {
        SsoAuthenticationResponse.SsoAuthenticationResponseBuilder builder = 
            SsoAuthenticationResponse.builder();
        
        MicrosoftGraphUtil.enhanceResponseWithUserInfo(builder, null);
        SsoAuthenticationResponse response = builder.build();
        
        assertNull(response.getUserId());
        assertNull(response.getEmail());
    }

    @Test
    @DisplayName("Test enhanceResponseWithUserInfo - Empty user info")
    void testEnhanceResponseWithUserInfo_EmptyUserInfo() {
        Map<String, Object> userInfo = new HashMap<>();
        
        SsoAuthenticationResponse.SsoAuthenticationResponseBuilder builder = 
            SsoAuthenticationResponse.builder();
        
        MicrosoftGraphUtil.enhanceResponseWithUserInfo(builder, userInfo);
        SsoAuthenticationResponse response = builder.build();
        
        assertNull(response.getUserId());
        assertNull(response.getEmail());
    }

    @Test
    @DisplayName("Test enhanceResponseWithUserInfo - Partial user info")
    void testEnhanceResponseWithUserInfo_PartialUserInfo() {
        Map<String, Object> userInfo = new HashMap<>();
        userInfo.put("id", "user-123");
        userInfo.put("displayName", "Test User");
        
        SsoAuthenticationResponse.SsoAuthenticationResponseBuilder builder = 
            SsoAuthenticationResponse.builder();
        
        MicrosoftGraphUtil.enhanceResponseWithUserInfo(builder, userInfo);
        SsoAuthenticationResponse response = builder.build();
        
        assertEquals("user-123", response.getUserId());
        assertEquals("Test User", response.getDisplayName());
        assertNull(response.getEmail());
    }

    @Test
    @DisplayName("Test enhanceResponseWithUserInfo - Non-string values ignored")
    void testEnhanceResponseWithUserInfo_NonStringValuesIgnored() {
        Map<String, Object> userInfo = new HashMap<>();
        userInfo.put("id", 12345); // Integer instead of String
        userInfo.put("mail", "user@example.com");
        
        SsoAuthenticationResponse.SsoAuthenticationResponseBuilder builder = 
            SsoAuthenticationResponse.builder();
        
        MicrosoftGraphUtil.enhanceResponseWithUserInfo(builder, userInfo);
        SsoAuthenticationResponse response = builder.build();
        
        assertNull(response.getUserId()); // Should be null because id is not a String
        assertEquals("user@example.com", response.getEmail());
    }
}

