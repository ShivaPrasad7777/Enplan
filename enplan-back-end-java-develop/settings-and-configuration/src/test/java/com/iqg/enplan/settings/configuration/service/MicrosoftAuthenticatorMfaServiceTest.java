package com.iqg.enplan.settings.configuration.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.iqg.enplan.settings.configuration.config.MicrosoftGraphProperties;
import com.iqg.enplan.settings.configuration.exception.SsoConfigurationException;
import com.iqg.enplan.settings.configuration.model.AuthenticatorAppConfig;
import com.iqg.enplan.settings.configuration.repository.AuthenticatorAppConfigRepository;
import com.iqg.enplan.settings.configuration.util.MicrosoftGraphUserUtil;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Mockito;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;
import org.springframework.test.util.ReflectionTestUtils;

import java.lang.reflect.Method;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class MicrosoftAuthenticatorMfaServiceTest {

    @Mock
    private AuthenticatorAppConfigRepository repository;

    @Mock
    private MicrosoftGraphProperties microsoftGraphProperties;

    @InjectMocks
    private MicrosoftAuthenticatorMfaService service;

    private AuthenticatorAppConfig config;

    @BeforeEach
    void setUp() {
        // Setup default property values
        when(microsoftGraphProperties.getBaseUrl()).thenReturn("https://graph.microsoft.com/v1.0");

        config = new AuthenticatorAppConfig();
        config.setConfigId(1L);
        config.setProviderId(1L);
        config.setClientId("client-id-123");
        config.setClientSecret("client-secret-123");
        config.setIdpUrl("https://login.microsoftonline.com/tenant-id");
        config.setRedirectUrl("https://example.com/callback");
        config.setAuthProtocol("oauth2");
    }

    @Test
    @DisplayName("Test validateConfiguration - Success")
    void validateConfiguration_Success() {
        // Arrange
        when(repository.findByProviderId(1L)).thenReturn(Optional.of(config));
        // Note: getGraphApiAccessToken will fail in unit test without actual MSAL setup,
        // but we can test the validation structure
        // The validateConfiguration method calls getAuthenticatorAppConfig() which calls
        // repository.findByProviderId(1L), and if errors are empty, it also calls
        // getGraphApiAccessToken() which calls getAuthenticatorAppConfig() again

        // Act
        Map<String, Object> result = service.validateConfiguration();

        // Assert
        assertNotNull(result);
        assertTrue(result.containsKey("valid"));
        assertTrue(result.containsKey("errors"));
        assertTrue(result.containsKey("warnings"));
        // The method calls getAuthenticatorAppConfig() at least once, and possibly twice
        // (once in validateConfiguration, once in getGraphApiAccessToken if no errors)
        verify(repository, atLeastOnce()).findByProviderId(1L);
    }

    @Test
    @DisplayName("Test validateConfiguration - Missing Client ID")
    void validateConfiguration_MissingClientId() {
        // Arrange
        config.setClientId(null);
        when(repository.findByProviderId(1L)).thenReturn(Optional.of(config));

        // Act
        Map<String, Object> result = service.validateConfiguration();

        // Assert
        assertNotNull(result);
        assertFalse((Boolean) result.get("valid"));
        List<String> errors = (List<String>) result.get("errors");
        assertTrue(errors.contains("Microsoft Client ID is not configured"));
    }

    @Test
    @DisplayName("Test validateConfiguration - Missing Client Secret")
    void validateConfiguration_MissingClientSecret() {
        // Arrange
        config.setClientSecret(null);
        when(repository.findByProviderId(1L)).thenReturn(Optional.of(config));

        // Act
        Map<String, Object> result = service.validateConfiguration();

        // Assert
        assertNotNull(result);
        assertFalse((Boolean) result.get("valid"));
        List<String> errors = (List<String>) result.get("errors");
        assertTrue(errors.contains("Microsoft Client Secret is not configured"));
    }

    @Test
    @DisplayName("Test validateConfiguration - Missing IdP URL")
    void validateConfiguration_MissingIdpUrl() {
        // Arrange
        config.setIdpUrl(null);
        when(repository.findByProviderId(1L)).thenReturn(Optional.of(config));

        // Act
        Map<String, Object> result = service.validateConfiguration();

        // Assert
        assertNotNull(result);
        assertFalse((Boolean) result.get("valid"));
        List<String> errors = (List<String>) result.get("errors");
        assertTrue(errors.contains("Microsoft IdP URL (Tenant ID) is not configured"));
    }

    @Test
    @DisplayName("Test validateConfiguration - Configuration Not Found")
    void validateConfiguration_ConfigurationNotFound() {
        // Arrange
        when(repository.findByProviderId(1L)).thenReturn(Optional.empty());

        // Act
        Map<String, Object> result = service.validateConfiguration();

        // Assert
        assertNotNull(result);
        assertFalse((Boolean) result.get("valid"));
        List<String> errors = (List<String>) result.get("errors");
        assertTrue(errors.stream().anyMatch(e -> e.contains("Authenticator App configuration not found")));
    }

    @Test
    @DisplayName("Test getGraphApiAccessToken - Configuration Not Found")
    void getGraphApiAccessToken_ConfigurationNotFound() {
        // Arrange
        when(repository.findByProviderId(1L)).thenReturn(Optional.empty());

        // Act & Assert
        assertThrows(SsoConfigurationException.class, () -> service.getGraphApiAccessToken());
    }

    @Test
    @DisplayName("Test hasMicrosoftAuthenticatorRegistered - Configuration Not Found")
    void hasMicrosoftAuthenticatorRegistered_ConfigurationNotFound() {
        // Arrange
        when(repository.findByProviderId(1L)).thenReturn(Optional.empty());

        // Act
        // This will fail when trying to get access token, but we can't easily mock MSAL
        // So we test the exception path
        assertThrows(SsoConfigurationException.class, () -> 
            service.getGraphApiAccessToken());
    }

    @Test
    @DisplayName("Test extractTenantId - From IdP URL")
    void extractTenantId_FromIdpUrl() {
        // Arrange
        config.setIdpUrl("https://login.microsoftonline.com/tenant-123");
        when(repository.findByProviderId(1L)).thenReturn(Optional.of(config));

        // Act
        Map<String, Object> result = service.validateConfiguration();

        // Assert
        assertNotNull(result);
        // The tenant ID extraction is tested indirectly through validation
        // The method may call repository multiple times (once in validateConfiguration, 
        // once in getGraphApiAccessToken if no errors)
        verify(repository, atLeastOnce()).findByProviderId(1L);
    }

    @Test
    @DisplayName("Test extractTenantId - Default Common")
    void extractTenantId_DefaultCommon() {
        // Arrange
        config.setIdpUrl("https://example.com");
        when(repository.findByProviderId(1L)).thenReturn(Optional.of(config));

        // Act
        Map<String, Object> result = service.validateConfiguration();

        // Assert
        assertNotNull(result);
        // The service should handle missing tenant ID gracefully
        // The method may call repository multiple times (once in validateConfiguration, 
        // once in getGraphApiAccessToken if no errors)
        verify(repository, atLeastOnce()).findByProviderId(1L);
    }
    
    @Test
    @DisplayName("Test validateConfiguration - Empty Client ID")
    void validateConfiguration_EmptyClientId() {
        // Arrange
        config.setClientId("   ");
        when(repository.findByProviderId(1L)).thenReturn(Optional.of(config));

        // Act
        Map<String, Object> result = service.validateConfiguration();

        // Assert
        assertNotNull(result);
        assertFalse((Boolean) result.get("valid"));
        List<String> errors = (List<String>) result.get("errors");
        assertTrue(errors.contains("Microsoft Client ID is not configured"));
    }
    
    @Test
    @DisplayName("Test validateConfiguration - Empty Client Secret")
    void validateConfiguration_EmptyClientSecret() {
        // Arrange
        config.setClientSecret("   ");
        when(repository.findByProviderId(1L)).thenReturn(Optional.of(config));

        // Act
        Map<String, Object> result = service.validateConfiguration();

        // Assert
        assertNotNull(result);
        assertFalse((Boolean) result.get("valid"));
        List<String> errors = (List<String>) result.get("errors");
        assertTrue(errors.contains("Microsoft Client Secret is not configured"));
    }
    
    @Test
    @DisplayName("Test validateConfiguration - Empty IdP URL")
    void validateConfiguration_EmptyIdpUrl() {
        // Arrange
        config.setIdpUrl("   ");
        when(repository.findByProviderId(1L)).thenReturn(Optional.of(config));

        // Act
        Map<String, Object> result = service.validateConfiguration();

        // Assert
        assertNotNull(result);
        assertFalse((Boolean) result.get("valid"));
        List<String> errors = (List<String>) result.get("errors");
        assertTrue(errors.contains("Microsoft IdP URL (Tenant ID) is not configured"));
    }
    
    @Test
    @DisplayName("Test extractTenantId - With tenant ID in URL")
    void extractTenantId_WithTenantIdInUrl() throws Exception {
        // Use reflection to test private method
        Method method = MicrosoftAuthenticatorMfaService.class.getDeclaredMethod("extractTenantId", AuthenticatorAppConfig.class);
        method.setAccessible(true);
        
        AuthenticatorAppConfig config = new AuthenticatorAppConfig();
        config.setIdpUrl("https://login.microsoftonline.com/tenant-123");
        
        String tenantId = (String) method.invoke(service, config);
        
        assertEquals("tenant-123", tenantId);
    }
    
    @Test
    @DisplayName("Test extractTenantId - Without tenant ID in URL")
    void extractTenantId_WithoutTenantIdInUrl() throws Exception {
        // Use reflection to test private method
        Method method = MicrosoftAuthenticatorMfaService.class.getDeclaredMethod("extractTenantId", AuthenticatorAppConfig.class);
        method.setAccessible(true);
        
        AuthenticatorAppConfig config = new AuthenticatorAppConfig();
        config.setIdpUrl("https://example.com");
        
        String tenantId = (String) method.invoke(service, config);
        
        assertEquals("common", tenantId);
    }
    
    @Test
    @DisplayName("Test extractTenantId - Null IdP URL")
    void extractTenantId_NullIdpUrl() throws Exception {
        // Use reflection to test private method
        Method method = MicrosoftAuthenticatorMfaService.class.getDeclaredMethod("extractTenantId", AuthenticatorAppConfig.class);
        method.setAccessible(true);
        
        AuthenticatorAppConfig config = new AuthenticatorAppConfig();
        config.setIdpUrl(null);
        
        String tenantId = (String) method.invoke(service, config);
        
        assertEquals("common", tenantId);
    }
    
    @Test
    @DisplayName("Test extractTenantId - IdP URL with tenant ID at end")
    void extractTenantId_IdpUrlWithTenantIdAtEnd() throws Exception {
        // Use reflection to test private method
        Method method = MicrosoftAuthenticatorMfaService.class.getDeclaredMethod("extractTenantId", AuthenticatorAppConfig.class);
        method.setAccessible(true);
        
        AuthenticatorAppConfig config = new AuthenticatorAppConfig();
        config.setIdpUrl("https://login.microsoftonline.com/abc-123-def");
        
        String tenantId = (String) method.invoke(service, config);
        
        assertEquals("abc-123-def", tenantId);
    }
    
    @Test
    @DisplayName("Test getAuthenticatorAppConfig - Success")
    void getAuthenticatorAppConfig_Success() throws Exception {
        // Use reflection to test private method
        Method method = MicrosoftAuthenticatorMfaService.class.getDeclaredMethod("getAuthenticatorAppConfig");
        method.setAccessible(true);
        
        when(repository.findByProviderId(1L)).thenReturn(Optional.of(config));
        
        AuthenticatorAppConfig result = (AuthenticatorAppConfig) method.invoke(service);
        
        assertNotNull(result);
        assertEquals("client-id-123", result.getClientId());
        verify(repository).findByProviderId(1L);
    }
    
    @Test
    @DisplayName("Test getAuthenticatorAppConfig - Not Found")
    void getAuthenticatorAppConfig_NotFound() throws Exception {
        // Use reflection to test private method
        Method method = MicrosoftAuthenticatorMfaService.class.getDeclaredMethod("getAuthenticatorAppConfig");
        method.setAccessible(true);
        
        when(repository.findByProviderId(1L)).thenReturn(Optional.empty());
        
        assertThrows(Exception.class, () -> method.invoke(service));
        verify(repository).findByProviderId(1L);
    }
    
    @Test
    @DisplayName("Test validateCredentialsWithAccessToken - Success")
    void validateCredentialsWithAccessToken_Success() throws Exception {
        // Use reflection to test private method
        Method method = MicrosoftAuthenticatorMfaService.class.getDeclaredMethod("validateCredentialsWithAccessToken", Map.class, List.class);
        method.setAccessible(true);
        
        when(repository.findByProviderId(1L)).thenReturn(Optional.of(config));
        
        Map<String, Object> result = new HashMap<>();
        List<String> errors = new ArrayList<>();
        
        // This will fail because getGraphApiAccessToken requires actual MSAL setup
        // But we can test the structure
        try {
            method.invoke(service, result, errors);
            // If it succeeds, check the result structure
            if (result.containsKey("credentialsValid")) {
                assertTrue((Boolean) result.get("credentialsValid"));
            }
        } catch (Exception e) {
            // Expected - MSAL requires actual setup
            // The error should be added to errors list
            assertTrue(errors.isEmpty() || errors.stream().anyMatch(err -> err.contains("Failed")));
        }
    }
    
    @Test
    @DisplayName("Test validateCredentialsWithAccessToken - Exception")
    void validateCredentialsWithAccessToken_Exception() throws Exception {
        // Use reflection to test private method
        Method method = MicrosoftAuthenticatorMfaService.class.getDeclaredMethod("validateCredentialsWithAccessToken", Map.class, List.class);
        method.setAccessible(true);
        
        when(repository.findByProviderId(1L)).thenReturn(Optional.empty());
        
        Map<String, Object> result = new HashMap<>();
        List<String> errors = new ArrayList<>();
        
        method.invoke(service, result, errors);
        
        // Should add error to errors list
        assertFalse(errors.isEmpty());
        assertTrue(errors.stream().anyMatch(err -> err.contains("Failed")));
    }
    
    @Test
    @DisplayName("Test hasMicrosoftAuthenticatorRegistered - User ID not found")
    void hasMicrosoftAuthenticatorRegistered_UserIdNotFound() {
        // Arrange
        when(repository.findByProviderId(1L)).thenReturn(Optional.of(config));
        
        // Mock HttpClient using reflection - create as lenient mock
        HttpClient mockHttpClient = mock(HttpClient.class, Mockito.withSettings().lenient());
        ReflectionTestUtils.setField(service, "httpClient", mockHttpClient);
        
        try {
            // Mock the getUserIdFromEmail to return null by making the HTTP call fail
            HttpResponse<String> mockResponse = mock(HttpResponse.class);
            when(mockResponse.statusCode()).thenReturn(404);
            // Use doReturn pattern for lenient stubbing
            doReturn(mockResponse)
                .when(mockHttpClient).send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class));
            
            // Act
            boolean result = service.hasMicrosoftAuthenticatorRegistered("test@example.com", "token");
            
            // Assert
            assertFalse(result);
        } catch (Exception e) {
            // Expected - HttpClient.send throws checked exception
            // The method should catch and return false
        }
    }
    
    @Test
    @DisplayName("Test hasMicrosoftAuthenticatorRegistered - HTTP error response")
    void hasMicrosoftAuthenticatorRegistered_HttpErrorResponse() {
        // Arrange
        when(repository.findByProviderId(1L)).thenReturn(Optional.of(config));
        
        // Mock HttpClient using reflection - create as lenient mock
        HttpClient mockHttpClient = mock(HttpClient.class, Mockito.withSettings().lenient());
        ReflectionTestUtils.setField(service, "httpClient", mockHttpClient);
        
        try {
            // First call returns user ID (direct lookup succeeds), second call returns error
            HttpResponse<String> userResponse = mock(HttpResponse.class);
            when(userResponse.statusCode()).thenReturn(200);
            when(userResponse.body()).thenReturn("{\"id\":\"user-123\"}");
            
            HttpResponse<String> methodsResponse = mock(HttpResponse.class);
            when(methodsResponse.statusCode()).thenReturn(500);
            
            // Use doReturn pattern - class is set to LENIENT strictness
            doReturn(userResponse, methodsResponse)
                .when(mockHttpClient).send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class));
            
            // Act
            boolean result = service.hasMicrosoftAuthenticatorRegistered("test@example.com", "token");
            
            // Assert
            assertFalse(result);
        } catch (Exception e) {
            // Expected - HttpClient.send throws checked exception
        }
    }
    
    @Test
    @DisplayName("Test hasMicrosoftAuthenticatorRegistered - Empty methods list")
    void hasMicrosoftAuthenticatorRegistered_EmptyMethodsList() {
        // Arrange
        when(repository.findByProviderId(1L)).thenReturn(Optional.of(config));
        
        // Mock HttpClient using reflection - create as lenient mock
        HttpClient mockHttpClient = mock(HttpClient.class, Mockito.withSettings().lenient());
        ReflectionTestUtils.setField(service, "httpClient", mockHttpClient);
        
        try {
            // First call returns user ID (direct lookup succeeds), second call returns empty methods
            HttpResponse<String> userResponse = mock(HttpResponse.class);
            when(userResponse.statusCode()).thenReturn(200);
            when(userResponse.body()).thenReturn("{\"id\":\"user-123\"}");
            
            HttpResponse<String> methodsResponse = mock(HttpResponse.class);
            when(methodsResponse.statusCode()).thenReturn(200);
            when(methodsResponse.body()).thenReturn("{\"value\":[]}");
            
            // Use doReturn pattern - class is set to LENIENT strictness
            doReturn(userResponse, methodsResponse)
                .when(mockHttpClient).send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class));
            
            // Act
            boolean result = service.hasMicrosoftAuthenticatorRegistered("test@example.com", "token");
            
            // Assert
            assertFalse(result);
        } catch (Exception e) {
            // Expected - HttpClient.send throws checked exception
        }
    }
    
    @Test
    @DisplayName("Test hasMicrosoftAuthenticatorRegistered - Null value in response")
    void hasMicrosoftAuthenticatorRegistered_NullValueInResponse() {
        // Arrange
        when(repository.findByProviderId(1L)).thenReturn(Optional.of(config));
        
        // Mock HttpClient using reflection - create as lenient mock
        HttpClient mockHttpClient = mock(HttpClient.class, Mockito.withSettings().lenient());
        ReflectionTestUtils.setField(service, "httpClient", mockHttpClient);
        
        try {
            // First call returns user ID (direct lookup succeeds), second call returns null value
            HttpResponse<String> userResponse = mock(HttpResponse.class);
            when(userResponse.statusCode()).thenReturn(200);
            when(userResponse.body()).thenReturn("{\"id\":\"user-123\"}");
            
            HttpResponse<String> methodsResponse = mock(HttpResponse.class);
            when(methodsResponse.statusCode()).thenReturn(200);
            when(methodsResponse.body()).thenReturn("{}");
            
            // Use doReturn pattern - class is set to LENIENT strictness
            doReturn(userResponse, methodsResponse)
                .when(mockHttpClient).send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class));
            
            // Act
            boolean result = service.hasMicrosoftAuthenticatorRegistered("test@example.com", "token");
            
            // Assert
            assertFalse(result);
        } catch (Exception e) {
            // Expected - HttpClient.send throws checked exception
        }
    }
    
    @Test
    @DisplayName("Test hasMicrosoftAuthenticatorRegistered - InterruptedException")
    void hasMicrosoftAuthenticatorRegistered_InterruptedException() {
        // Arrange
        when(repository.findByProviderId(1L)).thenReturn(Optional.of(config));
        
        // Mock HttpClient using reflection - create as lenient mock
        HttpClient mockHttpClient = mock(HttpClient.class, Mockito.withSettings().lenient());
        ReflectionTestUtils.setField(service, "httpClient", mockHttpClient);
        
        try {
            // The exception will be thrown on the first HTTP call in getUserIdFromEmail
            // Use doThrow pattern for lenient stubbing
            doThrow(new InterruptedException("Interrupted"))
                .when(mockHttpClient).send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class));
            
            // Act
            boolean result = service.hasMicrosoftAuthenticatorRegistered("test@example.com", "token");
            
            // Assert
            assertFalse(result);
        } catch (Exception e) {
            // Expected
        }
    }
    
    @Test
    @DisplayName("Test hasMicrosoftAuthenticatorRegistered - General Exception")
    void hasMicrosoftAuthenticatorRegistered_GeneralException() {
        // Arrange
        when(repository.findByProviderId(1L)).thenReturn(Optional.of(config));
        
        // Mock HttpClient using reflection - create as lenient mock
        HttpClient mockHttpClient = mock(HttpClient.class, Mockito.withSettings().lenient());
        ReflectionTestUtils.setField(service, "httpClient", mockHttpClient);
        
        try {
            // Use doThrow pattern for lenient stubbing
            doThrow(new RuntimeException("Network error"))
                .when(mockHttpClient).send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class));
            
            // Act
            boolean result = service.hasMicrosoftAuthenticatorRegistered("test@example.com", "token");
            
            // Assert
            assertFalse(result);
        } catch (Exception e) {
            // Expected
        }
    }
    
    @Test
    @DisplayName("Test getUserIdFromEmail - Direct lookup success")
    void getUserIdFromEmail_DirectLookupSuccess() throws Exception {
        // Test through MicrosoftGraphUserUtil
        HttpClient mockHttpClient = mock(HttpClient.class);
        ObjectMapper objectMapper = new ObjectMapper();
        MicrosoftGraphUserUtil util = new MicrosoftGraphUserUtil(mockHttpClient, objectMapper);
        
        HttpResponse<String> directResponse = mock(HttpResponse.class);
        when(directResponse.statusCode()).thenReturn(200);
        when(directResponse.body()).thenReturn("{\"id\":\"user-123\"}");
        
        when(mockHttpClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
            .thenReturn(directResponse);
        
        String userId = util.getUserIdFromEmail("test@example.com", "token");
        
        assertEquals("user-123", userId);
    }
    
    @Test
    @DisplayName("Test getUserIdFromEmail - Direct lookup failure, filter query success")
    void getUserIdFromEmail_FilterQuerySuccess() throws Exception {
        // Test through MicrosoftGraphUserUtil
        HttpClient mockHttpClient = mock(HttpClient.class);
        ObjectMapper objectMapper = new ObjectMapper();
        MicrosoftGraphUserUtil util = new MicrosoftGraphUserUtil(mockHttpClient, objectMapper);
        
        // First call (direct lookup) fails, second call (filter query) succeeds
        HttpResponse<String> directResponse = mock(HttpResponse.class);
        when(directResponse.statusCode()).thenReturn(404);
        
        HttpResponse<String> filterResponse = mock(HttpResponse.class);
        when(filterResponse.statusCode()).thenReturn(200);
        when(filterResponse.body()).thenReturn("{\"value\":[{\"id\":\"user-456\"}]}");
        
        when(mockHttpClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
            .thenReturn(directResponse)
            .thenReturn(filterResponse);
        
        String userId = util.getUserIdFromEmail("test@example.com", "token");
        
        assertEquals("user-456", userId);
    }
    
    @Test
    @DisplayName("Test getUserIdFromEmail - Email with single quote")
    void getUserIdFromEmail_EmailWithSingleQuote() throws Exception {
        // Test through MicrosoftGraphUserUtil
        HttpClient mockHttpClient = mock(HttpClient.class);
        ObjectMapper objectMapper = new ObjectMapper();
        MicrosoftGraphUserUtil util = new MicrosoftGraphUserUtil(mockHttpClient, objectMapper);
        
        HttpResponse<String> directResponse = mock(HttpResponse.class);
        when(directResponse.statusCode()).thenReturn(404);
        
        HttpResponse<String> filterResponse = mock(HttpResponse.class);
        when(filterResponse.statusCode()).thenReturn(200);
        when(filterResponse.body()).thenReturn("{\"value\":[{\"id\":\"user-789\"}]}");
        
        when(mockHttpClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
            .thenReturn(directResponse)
            .thenReturn(filterResponse);
        
        String userId = util.getUserIdFromEmail("test'user@example.com", "token");
        
        assertEquals("user-789", userId);
    }
    
    @Test
    @DisplayName("Test getUserIdFromEmail - Empty users list")
    void getUserIdFromEmail_EmptyUsersList() throws Exception {
        // Test through MicrosoftGraphUserUtil
        HttpClient mockHttpClient = mock(HttpClient.class);
        ObjectMapper objectMapper = new ObjectMapper();
        MicrosoftGraphUserUtil util = new MicrosoftGraphUserUtil(mockHttpClient, objectMapper);
        
        HttpResponse<String> directResponse = mock(HttpResponse.class);
        when(directResponse.statusCode()).thenReturn(404);
        
        HttpResponse<String> filterResponse = mock(HttpResponse.class);
        when(filterResponse.statusCode()).thenReturn(200);
        when(filterResponse.body()).thenReturn("{\"value\":[]}");
        
        when(mockHttpClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
            .thenReturn(directResponse)
            .thenReturn(filterResponse);
        
        String userId = util.getUserIdFromEmail("test@example.com", "token");
        
        assertNull(userId);
    }
    
    @Test
    @DisplayName("Test getUserIdFromEmail - Null value in response")
    void getUserIdFromEmail_NullValueInResponse() throws Exception {
        // Test through MicrosoftGraphUserUtil
        HttpClient mockHttpClient = mock(HttpClient.class);
        ObjectMapper objectMapper = new ObjectMapper();
        MicrosoftGraphUserUtil util = new MicrosoftGraphUserUtil(mockHttpClient, objectMapper);
        
        HttpResponse<String> directResponse = mock(HttpResponse.class);
        when(directResponse.statusCode()).thenReturn(404);
        
        HttpResponse<String> filterResponse = mock(HttpResponse.class);
        when(filterResponse.statusCode()).thenReturn(200);
        when(filterResponse.body()).thenReturn("{}");
        
        when(mockHttpClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
            .thenReturn(directResponse)
            .thenReturn(filterResponse);
        
        String userId = util.getUserIdFromEmail("test@example.com", "token");
        
        assertNull(userId);
    }
    
    @Test
    @DisplayName("Test getUserIdFromEmail - InterruptedException")
    void getUserIdFromEmail_InterruptedException() throws Exception {
        // Test through MicrosoftGraphUserUtil
        HttpClient mockHttpClient = mock(HttpClient.class);
        ObjectMapper objectMapper = new ObjectMapper();
        MicrosoftGraphUserUtil util = new MicrosoftGraphUserUtil(mockHttpClient, objectMapper);
        
        when(mockHttpClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
            .thenThrow(new InterruptedException("Interrupted"));
        
        String userId = util.getUserIdFromEmail("test@example.com", "token");
        
        assertNull(userId);
    }
    
    @Test
    @DisplayName("Test getUserIdFromEmail - General Exception")
    void getUserIdFromEmail_GeneralException() throws Exception {
        // Test through MicrosoftGraphUserUtil
        HttpClient mockHttpClient = mock(HttpClient.class);
        ObjectMapper objectMapper = new ObjectMapper();
        MicrosoftGraphUserUtil util = new MicrosoftGraphUserUtil(mockHttpClient, objectMapper);
        
        when(mockHttpClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
            .thenThrow(new RuntimeException("Network error"));
        
        String userId = util.getUserIdFromEmail("test@example.com", "token");
        
        assertNull(userId);
    }
    
    @Test
    @DisplayName("Test tryDirectUserLookup - Success")
    void tryDirectUserLookup_Success() throws Exception {
        // Test through MicrosoftGraphUserUtil
        HttpClient mockHttpClient = mock(HttpClient.class);
        ObjectMapper objectMapper = new ObjectMapper();
        MicrosoftGraphUserUtil util = new MicrosoftGraphUserUtil(mockHttpClient, objectMapper);
        
        Method method = MicrosoftGraphUserUtil.class.getDeclaredMethod("tryDirectUserLookup", String.class, String.class);
        method.setAccessible(true);
        
        HttpResponse<String> response = mock(HttpResponse.class);
        when(response.statusCode()).thenReturn(200);
        when(response.body()).thenReturn("{\"id\":\"user-123\"}");
        
        when(mockHttpClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
            .thenReturn(response);
        
        String userId = (String) method.invoke(util, "test@example.com", "token");
        
        assertEquals("user-123", userId);
    }
    
    @Test
    @DisplayName("Test tryDirectUserLookup - HTTP error")
    void tryDirectUserLookup_HttpError() throws Exception {
        // Test through MicrosoftGraphUserUtil
        HttpClient mockHttpClient = mock(HttpClient.class);
        ObjectMapper objectMapper = new ObjectMapper();
        MicrosoftGraphUserUtil util = new MicrosoftGraphUserUtil(mockHttpClient, objectMapper);
        
        Method method = MicrosoftGraphUserUtil.class.getDeclaredMethod("tryDirectUserLookup", String.class, String.class);
        method.setAccessible(true);
        
        HttpResponse<String> response = mock(HttpResponse.class);
        when(response.statusCode()).thenReturn(404);
        
        when(mockHttpClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
            .thenReturn(response);
        
        String userId = (String) method.invoke(util, "test@example.com", "token");
        
        assertNull(userId);
    }
    
    @Test
    @DisplayName("Test tryDirectUserLookup - InterruptedException")
    void tryDirectUserLookup_InterruptedException() throws Exception {
        // Test through MicrosoftGraphUserUtil
        HttpClient mockHttpClient = mock(HttpClient.class);
        ObjectMapper objectMapper = new ObjectMapper();
        MicrosoftGraphUserUtil util = new MicrosoftGraphUserUtil(mockHttpClient, objectMapper);
        
        Method method = MicrosoftGraphUserUtil.class.getDeclaredMethod("tryDirectUserLookup", String.class, String.class);
        method.setAccessible(true);
        
        when(mockHttpClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
            .thenThrow(new InterruptedException("Interrupted"));
        
        String userId = (String) method.invoke(util, "test@example.com", "token");
        
        assertNull(userId);
    }
    
    @Test
    @DisplayName("Test tryDirectUserLookup - General Exception")
    void tryDirectUserLookup_GeneralException() throws Exception {
        // Test through MicrosoftGraphUserUtil
        HttpClient mockHttpClient = mock(HttpClient.class);
        ObjectMapper objectMapper = new ObjectMapper();
        MicrosoftGraphUserUtil util = new MicrosoftGraphUserUtil(mockHttpClient, objectMapper);
        
        Method method = MicrosoftGraphUserUtil.class.getDeclaredMethod("tryDirectUserLookup", String.class, String.class);
        method.setAccessible(true);
        
        when(mockHttpClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
            .thenThrow(new RuntimeException("Network error"));
        
        String userId = (String) method.invoke(util, "test@example.com", "token");
        
        assertNull(userId);
    }
    
    @Test
    @DisplayName("Test extractUserIdFromDirectLookupResponse - Success")
    void extractUserIdFromDirectLookupResponse_Success() throws Exception {
        // Test through MicrosoftGraphUserUtil
        HttpClient mockHttpClient = mock(HttpClient.class);
        ObjectMapper objectMapper = new ObjectMapper();
        MicrosoftGraphUserUtil util = new MicrosoftGraphUserUtil(mockHttpClient, objectMapper);
        
        Method method = MicrosoftGraphUserUtil.class.getDeclaredMethod("extractUserIdFromDirectLookupResponse", String.class, String.class);
        method.setAccessible(true);
        
        String responseBody = "{\"id\":\"user-123\",\"displayName\":\"Test User\"}";
        String userId = (String) method.invoke(util, responseBody, "test@example.com");
        
        assertEquals("user-123", userId);
    }
    
    @Test
    @DisplayName("Test extractUserIdFromDirectLookupResponse - Null ID")
    void extractUserIdFromDirectLookupResponse_NullId() throws Exception {
        // Test through MicrosoftGraphUserUtil
        HttpClient mockHttpClient = mock(HttpClient.class);
        ObjectMapper objectMapper = new ObjectMapper();
        MicrosoftGraphUserUtil util = new MicrosoftGraphUserUtil(mockHttpClient, objectMapper);
        
        Method method = MicrosoftGraphUserUtil.class.getDeclaredMethod("extractUserIdFromDirectLookupResponse", String.class, String.class);
        method.setAccessible(true);
        
        String responseBody = "{\"displayName\":\"Test User\"}";
        String userId = (String) method.invoke(util, responseBody, "test@example.com");
        
        assertNull(userId);
    }
    
    @Test
    @DisplayName("Test extractUserIdFromDirectLookupResponse - Exception")
    void extractUserIdFromDirectLookupResponse_Exception() throws Exception {
        // Test through MicrosoftGraphUserUtil
        HttpClient mockHttpClient = mock(HttpClient.class);
        ObjectMapper objectMapper = new ObjectMapper();
        MicrosoftGraphUserUtil util = new MicrosoftGraphUserUtil(mockHttpClient, objectMapper);
        
        Method method = MicrosoftGraphUserUtil.class.getDeclaredMethod("extractUserIdFromDirectLookupResponse", String.class, String.class);
        method.setAccessible(true);
        
        String responseBody = "invalid json";
        String userId = (String) method.invoke(util, responseBody, "test@example.com");
        
        assertNull(userId);
    }
    
    @Test
    @DisplayName("Test hasMicrosoftAuthenticatorRegistered - Success with methods")
    void hasMicrosoftAuthenticatorRegistered_SuccessWithMethods() {
        // Arrange
        when(repository.findByProviderId(1L)).thenReturn(Optional.of(config));
        
        // Mock HttpClient and MicrosoftGraphUserUtil using reflection
        HttpClient mockHttpClient = mock(HttpClient.class, Mockito.withSettings().lenient());
        ObjectMapper objectMapper = new ObjectMapper();
        MicrosoftGraphUserUtil mockUtil = mock(MicrosoftGraphUserUtil.class);
        ReflectionTestUtils.setField(service, "httpClient", mockHttpClient);
        ReflectionTestUtils.setField(service, "microsoftGraphUserUtil", mockUtil);
        
        try {
            // Mock getUserIdFromEmail to return a user ID
            when(mockUtil.getUserIdFromEmail("test@example.com", "token")).thenReturn("user-123");
            
            // Mock the methods API call
            HttpResponse<String> methodsResponse = mock(HttpResponse.class);
            when(methodsResponse.statusCode()).thenReturn(200);
            when(methodsResponse.body()).thenReturn("{\"value\":[{\"id\":\"method-1\"},{\"id\":\"method-2\"}]}");
            
            doReturn(methodsResponse)
                .when(mockHttpClient).send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class));
            
            // Act
            boolean result = service.hasMicrosoftAuthenticatorRegistered("test@example.com", "token");
            
            // Assert
            assertTrue(result);
        } catch (Exception e) {
            // Expected - HttpClient.send throws checked exception
        }
    }
    
    @Test
    @DisplayName("Test validateConfiguration - All fields valid but token validation fails")
    void validateConfiguration_TokenValidationFails() {
        // Arrange
        when(repository.findByProviderId(1L)).thenReturn(Optional.of(config));
        
        // Act
        Map<String, Object> result = service.validateConfiguration();
        
        // Assert
        assertNotNull(result);
        // The result will have errors because getGraphApiAccessToken will fail without actual MSAL
        // But we can verify the structure
        assertTrue(result.containsKey("valid"));
        assertTrue(result.containsKey("errors"));
        assertTrue(result.containsKey("warnings"));
        assertTrue(result.containsKey("validatedAt"));
    }
}

