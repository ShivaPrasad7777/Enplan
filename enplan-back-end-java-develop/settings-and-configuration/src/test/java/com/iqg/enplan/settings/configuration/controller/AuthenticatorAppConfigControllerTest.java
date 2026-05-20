package com.iqg.enplan.settings.configuration.controller;

import com.iqg.enplan.settings.configuration.dto.AuthenticatorAppConfigDto;
import com.iqg.enplan.settings.configuration.dto.SsoAuthenticationRequest;
import com.iqg.enplan.settings.configuration.dto.SsoAuthenticationResponse;
import com.iqg.enplan.settings.configuration.exception.SsoAuthenticationException;
import com.iqg.enplan.settings.configuration.exception.SsoConfigurationException;
import com.iqg.enplan.settings.configuration.model.AuthenticatorAppConfig;
import com.iqg.enplan.settings.configuration.service.AuthenticatorAppConfigService;
import jakarta.servlet.http.HttpServletRequest;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthenticatorAppConfigControllerTest {

    @Mock
    private AuthenticatorAppConfigService service;

    @Mock
    private HttpServletRequest httpRequest;

    @InjectMocks
    private AuthenticatorAppConfigController controller;

    private AuthenticatorAppConfigDto configDto;
    private AuthenticatorAppConfig config;
    private SsoAuthenticationRequest authRequest;
    private SsoAuthenticationResponse authResponse;

    @BeforeEach
    void setUp() {
        configDto = new AuthenticatorAppConfigDto();
        configDto.setProviderId(1L);
        configDto.setClientId("client-id-123");
        configDto.setClientSecret("client-secret-123");
        configDto.setIdpUrl("https://login.microsoftonline.com/tenant-id");
        configDto.setRedirectUrl("https://example.com/callback");
        configDto.setTenantId("tenant-123");
        configDto.setAuthProtocol("oauth2");

        config = new AuthenticatorAppConfig();
        config.setConfigId(1L);
        config.setProviderId(1L);
        config.setClientId("client-id-123");
        config.setClientSecret("client-secret-123");
        config.setIdpUrl("https://login.microsoftonline.com/tenant-id");
        config.setRedirectUrl("https://example.com/callback");
        config.setTenantId("tenant-123");
        config.setAuthProtocol("oauth2");

        authRequest = new SsoAuthenticationRequest();
        authRequest.setProvider("microsoft");
        authRequest.setAuthorizationCode("auth-code-123");
        authRequest.setRedirectUri("https://example.com/callback");

        authResponse = SsoAuthenticationResponse.builder()
                .success(true)
                .provider("microsoft")
                .email("user@example.com")
                .build();
    }

    @Test
    @DisplayName("Test saveConfig - Success")
    void saveConfig_Success() {
        // Arrange
        when(service.save(any(AuthenticatorAppConfigDto.class))).thenReturn(config);

        // Act
        ResponseEntity<?> response = controller.saveConfig(configDto);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertTrue(response.getBody() instanceof Map);
        Map<String, Object> body = (Map<String, Object>) response.getBody();
        assertTrue((Boolean) body.get("success"));
        verify(service).save(any(AuthenticatorAppConfigDto.class));
    }

    @Test
    @DisplayName("Test saveConfig - Validation Error")
    void saveConfig_ValidationError() {
        // Arrange
        when(service.save(any(AuthenticatorAppConfigDto.class)))
                .thenThrow(new IllegalArgumentException("Provider ID is required"));

        // Act
        ResponseEntity<?> response = controller.saveConfig(configDto);

        // Assert
        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        verify(service).save(any(AuthenticatorAppConfigDto.class));
    }

    @Test
    @DisplayName("Test saveConfig - Internal Server Error")
    void saveConfig_InternalServerError() {
        // Arrange
        when(service.save(any(AuthenticatorAppConfigDto.class)))
                .thenThrow(new RuntimeException("Database error"));

        // Act
        ResponseEntity<?> response = controller.saveConfig(configDto);

        // Assert
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, response.getStatusCode());
        verify(service).save(any(AuthenticatorAppConfigDto.class));
    }

    @Test
    @DisplayName("Test getConfig - Success")
    void getConfig_Success() {
        // Arrange
        when(service.getById(1L)).thenReturn(Optional.of(config));

        // Act
        ResponseEntity<AuthenticatorAppConfig> response = controller.getConfig(1L);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertEquals(1L, response.getBody().getConfigId());
        verify(service).getById(1L);
    }

    @Test
    @DisplayName("Test getConfig - Not Found")
    void getConfig_NotFound() {
        // Arrange
        when(service.getById(1L)).thenReturn(Optional.empty());

        // Act
        ResponseEntity<AuthenticatorAppConfig> response = controller.getConfig(1L);

        // Assert
        assertEquals(HttpStatus.NOT_FOUND, response.getStatusCode());
        assertNull(response.getBody());
        verify(service).getById(1L);
    }

    @Test
    @DisplayName("Test getConfigByProviderId - Success")
    void getConfigByProviderId_Success() {
        // Arrange
        when(service.getByProviderId(1L)).thenReturn(Optional.of(config));

        // Act
        ResponseEntity<AuthenticatorAppConfig> response = controller.getConfigByProviderId(1L);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertEquals(1L, response.getBody().getProviderId());
        verify(service).getByProviderId(1L);
    }

    @Test
    @DisplayName("Test getConfigByProviderId - Not Found")
    void getConfigByProviderId_NotFound() {
        // Arrange
        when(service.getByProviderId(1L)).thenReturn(Optional.empty());

        // Act
        ResponseEntity<AuthenticatorAppConfig> response = controller.getConfigByProviderId(1L);

        // Assert
        assertEquals(HttpStatus.NOT_FOUND, response.getStatusCode());
        verify(service).getByProviderId(1L);
    }

    @Test
    @DisplayName("Test getAll - Success")
    void getAll_Success() {
        // Arrange
        List<AuthenticatorAppConfig> configs = Arrays.asList(config);
        when(service.getAll()).thenReturn(configs);

        // Act
        List<AuthenticatorAppConfig> result = controller.getAll();

        // Assert
        assertNotNull(result);
        assertEquals(1, result.size());
        verify(service).getAll();
    }

    @Test
    @DisplayName("Test updateConfig - Success")
    void updateConfig_Success() {
        // Arrange
        when(service.update(eq(1L), any(AuthenticatorAppConfigDto.class))).thenReturn(config);

        // Act
        ResponseEntity<?> response = controller.updateConfig(1L, configDto);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        verify(service).update(eq(1L), any(AuthenticatorAppConfigDto.class));
    }

    @Test
    @DisplayName("Test updateConfig - Validation Error")
    void updateConfig_ValidationError() {
        // Arrange
        when(service.update(eq(1L), any(AuthenticatorAppConfigDto.class)))
                .thenThrow(new IllegalArgumentException("IdP URL is required"));

        // Act
        ResponseEntity<?> response = controller.updateConfig(1L, configDto);

        // Assert
        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        verify(service).update(eq(1L), any(AuthenticatorAppConfigDto.class));
    }

    @Test
    @DisplayName("Test deleteConfig - Success")
    void deleteConfig_Success() {
        // Arrange
        doNothing().when(service).delete(1L);

        // Act
        ResponseEntity<?> response = controller.deleteConfig(1L);

        // Assert
        assertEquals(HttpStatus.NO_CONTENT, response.getStatusCode());
        verify(service).delete(1L);
    }

    @Test
    @DisplayName("Test deleteConfig - Not Found")
    void deleteConfig_NotFound() {
        // Arrange
        doThrow(new IllegalArgumentException("Configuration not found")).when(service).delete(1L);

        // Act
        ResponseEntity<?> response = controller.deleteConfig(1L);

        // Assert
        assertEquals(HttpStatus.NOT_FOUND, response.getStatusCode());
        verify(service).delete(1L);
    }

    @Test
    @DisplayName("Test getAuthorizationUrl - Success")
    void getAuthorizationUrl_Success() {
        // Arrange
        String authUrl = "https://login.microsoftonline.com/tenant-id/oauth2/v2.0/authorize?client_id=test";
        when(service.getAuthorizationUrl(eq(1L), any(), any(), any()))
                .thenReturn(authUrl);

        // Act
        ResponseEntity<?> response = controller.getAuthorizationUrl("microsoft", null, null, null);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        verify(service).getAuthorizationUrl(eq(1L), any(), any(), any());
    }

    @Test
    @DisplayName("Test getAuthorizationUrl - Unsupported Provider")
    void getAuthorizationUrl_UnsupportedProvider() {
        // Act
        ResponseEntity<?> response = controller.getAuthorizationUrl("google", null, null, null);

        // Assert
        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
    }

    @Test
    @DisplayName("Test getAuthorizationUrl - Service Exception")
    void getAuthorizationUrl_ServiceException() {
        // Arrange
        when(service.getAuthorizationUrl(eq(1L), anyString(), anyString(), anyString()))
                .thenThrow(new SsoConfigurationException("Configuration not found"));

        // Act
        ResponseEntity<?> response = controller.getAuthorizationUrl("microsoft", null, null, null);

        // Assert
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, response.getStatusCode());
    }

    @Test
    @DisplayName("Test authenticate - Success")
    void authenticate_Success() {
        // Arrange
        when(httpRequest.getHeader("User-Agent")).thenReturn("Mozilla/5.0");
        when(httpRequest.getHeader("X-Forwarded-For")).thenReturn(null);
        when(httpRequest.getHeader("X-Real-IP")).thenReturn(null);
        when(httpRequest.getRemoteAddr()).thenReturn("127.0.0.1");
        when(service.authenticate(any(SsoAuthenticationRequest.class))).thenReturn(authResponse);

        // Act
        ResponseEntity<?> response = controller.authenticate(authRequest, httpRequest);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        verify(service).authenticate(any(SsoAuthenticationRequest.class));
    }

    @Test
    @DisplayName("Test authenticate - Authentication Failed")
    void authenticate_AuthenticationFailed() {
        // Arrange
        when(httpRequest.getHeader("User-Agent")).thenReturn("Mozilla/5.0");
        when(httpRequest.getHeader("X-Forwarded-For")).thenReturn(null);
        when(httpRequest.getHeader("X-Real-IP")).thenReturn(null);
        when(httpRequest.getRemoteAddr()).thenReturn("127.0.0.1");
        SsoAuthenticationResponse failedResponse = SsoAuthenticationResponse.builder()
                .success(false)
                .errorCode("AUTH_FAILED")
                .errorMessage("Invalid credentials")
                .build();
        when(service.authenticate(any(SsoAuthenticationRequest.class))).thenReturn(failedResponse);

        // Act
        ResponseEntity<?> response = controller.authenticate(authRequest, httpRequest);

        // Assert
        assertEquals(HttpStatus.UNAUTHORIZED, response.getStatusCode());
        verify(service).authenticate(any(SsoAuthenticationRequest.class));
    }

    @Test
    @DisplayName("Test authenticate - SsoAuthenticationException")
    void authenticate_SsoAuthenticationException() {
        // Arrange
        when(httpRequest.getHeader("User-Agent")).thenReturn("Mozilla/5.0");
        when(httpRequest.getHeader("X-Forwarded-For")).thenReturn(null);
        when(httpRequest.getHeader("X-Real-IP")).thenReturn(null);
        when(httpRequest.getRemoteAddr()).thenReturn("127.0.0.1");
        when(service.authenticate(any(SsoAuthenticationRequest.class)))
                .thenThrow(new SsoAuthenticationException("Authentication failed"));

        // Act
        ResponseEntity<?> response = controller.authenticate(authRequest, httpRequest);

        // Assert
        assertEquals(HttpStatus.UNAUTHORIZED, response.getStatusCode());
        verify(service).authenticate(any(SsoAuthenticationRequest.class));
    }

    @Test
    @DisplayName("Test authenticate - SsoConfigurationException")
    void authenticate_SsoConfigurationException() {
        // Arrange
        when(httpRequest.getHeader("User-Agent")).thenReturn("Mozilla/5.0");
        when(httpRequest.getHeader("X-Forwarded-For")).thenReturn(null);
        when(httpRequest.getHeader("X-Real-IP")).thenReturn(null);
        when(httpRequest.getRemoteAddr()).thenReturn("127.0.0.1");
        when(service.authenticate(any(SsoAuthenticationRequest.class)))
                .thenThrow(new SsoConfigurationException("Configuration error"));

        // Act
        ResponseEntity<?> response = controller.authenticate(authRequest, httpRequest);

        // Assert
        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        verify(service).authenticate(any(SsoAuthenticationRequest.class));
    }

    @Test
    @DisplayName("Test authenticate - Client IP from X-Forwarded-For")
    void authenticate_ClientIpFromXForwardedFor() {
        // Arrange
        when(httpRequest.getHeader("User-Agent")).thenReturn("Mozilla/5.0");
        when(httpRequest.getHeader("X-Forwarded-For")).thenReturn("192.168.1.1, 10.0.0.1");
        when(service.authenticate(any(SsoAuthenticationRequest.class))).thenReturn(authResponse);

        // Act
        ResponseEntity<?> response = controller.authenticate(authRequest, httpRequest);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        verify(service).authenticate(argThat(req -> 
            "192.168.1.1".equals(req.getClientIpAddress())));
    }

    @Test
    @DisplayName("Test authenticate - Client IP from X-Real-IP")
    void authenticate_ClientIpFromXRealIp() {
        // Arrange
        when(httpRequest.getHeader("User-Agent")).thenReturn("Mozilla/5.0");
        when(httpRequest.getHeader("X-Forwarded-For")).thenReturn(null);
        when(httpRequest.getHeader("X-Real-IP")).thenReturn("192.168.1.2");
        when(service.authenticate(any(SsoAuthenticationRequest.class))).thenReturn(authResponse);

        // Act
        ResponseEntity<?> response = controller.authenticate(authRequest, httpRequest);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        verify(service).authenticate(argThat(req -> 
            "192.168.1.2".equals(req.getClientIpAddress())));
    }
}

