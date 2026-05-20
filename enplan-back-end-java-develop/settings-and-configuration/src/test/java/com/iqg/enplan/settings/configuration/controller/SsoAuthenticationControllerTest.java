package com.iqg.enplan.settings.configuration.controller;

import com.iqg.enplan.settings.configuration.dto.*;
import com.iqg.enplan.settings.configuration.exception.SsoAuthenticationException;
import com.iqg.enplan.settings.configuration.exception.SsoConfigurationException;
import com.iqg.enplan.settings.configuration.service.SsoAuthenticationService;
import com.iqg.enplan.settings.configuration.service.impl.MicrosoftSsoAuthenticationService;
import com.iqg.enplan.settings.configuration.service.impl.GoogleSsoAuthenticationService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import jakarta.servlet.http.HttpServletRequest;

import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class SsoAuthenticationControllerTest {

    @Mock
    private MicrosoftSsoAuthenticationService microsoftSsoAuthenticationService;

    @Mock
    private GoogleSsoAuthenticationService googleSsoAuthenticationService;

    private SsoAuthenticationController controller;

    private SsoValidationRequest validationRequest;
    private SsoAuthenticationRequest authRequest;

    @BeforeEach
    void setUp() {
        controller = new SsoAuthenticationController(microsoftSsoAuthenticationService, googleSsoAuthenticationService);
        
        validationRequest = new SsoValidationRequest();
        validationRequest.setProvider("microsoft");
        validationRequest.setAuthProtocol("oauth2");
        validationRequest.setIdpUrl("https://login.microsoftonline.com/tenant");

        authRequest = new SsoAuthenticationRequest();
        authRequest.setProvider("microsoft");
        authRequest.setAuthorizationCode("test-code");
    }

    @Test
    @DisplayName("Test validateConfiguration - Success")
    void validateConfiguration_Success() {
        // Arrange
        SsoValidationResponse response = SsoValidationResponse.builder()
            .provider("microsoft")
            .build();
        
        when(microsoftSsoAuthenticationService.validateSsoConfiguration(any(SsoValidationRequest.class)))
            .thenReturn(response);

        // Act
        ResponseEntity<SsoValidationResponse> result = controller.validateConfiguration(validationRequest);

        // Assert
        assertEquals(HttpStatus.OK, result.getStatusCode());
        assertNotNull(result.getBody());
        assertTrue(result.getBody().isValid());
        verify(microsoftSsoAuthenticationService).validateSsoConfiguration(any(SsoValidationRequest.class));
    }

    @Test
    @DisplayName("Test authenticate - Success")
    void authenticate_Success() {
        // Arrange
        SsoAuthenticationResponse response = SsoAuthenticationResponse.builder()
            .success(true)
            .provider("microsoft")
            .build();
        
        HttpServletRequest httpRequest = mock(HttpServletRequest.class);
        when(httpRequest.getContentType()).thenReturn("application/json");
        
        when(microsoftSsoAuthenticationService.authenticate(any(SsoAuthenticationRequest.class)))
            .thenReturn(response);

        // Act
        ResponseEntity<SsoAuthenticationResponse> result = controller.authenticate(authRequest, null, null, httpRequest);

        // Assert
        assertEquals(HttpStatus.OK, result.getStatusCode());
        assertNotNull(result.getBody());
        assertTrue(result.getBody().isSuccess());
        verify(microsoftSsoAuthenticationService).authenticate(any(SsoAuthenticationRequest.class));
    }

    @Test
    @DisplayName("Test authenticate - Configuration Exception")
    void authenticate_ConfigurationException() {
        // Arrange
        HttpServletRequest httpRequest = mock(HttpServletRequest.class);
        when(httpRequest.getContentType()).thenReturn("application/json");
        
        when(microsoftSsoAuthenticationService.authenticate(any(SsoAuthenticationRequest.class)))
            .thenThrow(new SsoConfigurationException("Configuration not found"));

        // Act
        ResponseEntity<SsoAuthenticationResponse> result = controller.authenticate(authRequest, null, null, httpRequest);

        // Assert
        assertEquals(HttpStatus.BAD_REQUEST, result.getStatusCode());
    }

    @Test
    @DisplayName("Test validateConfiguration - Configuration Exception")
    void validateConfiguration_ConfigurationException() {
        // Arrange
        when(microsoftSsoAuthenticationService.validateSsoConfiguration(any(SsoValidationRequest.class)))
            .thenThrow(new SsoConfigurationException("Invalid configuration"));

        // Act
        ResponseEntity<SsoValidationResponse> result = controller.validateConfiguration(validationRequest);

        // Assert
        assertEquals(HttpStatus.BAD_REQUEST, result.getStatusCode());
        assertNotNull(result.getBody());
        assertFalse(result.getBody().isValid());
        verify(microsoftSsoAuthenticationService).validateSsoConfiguration(any(SsoValidationRequest.class));
    }

    @Test
    @DisplayName("Test validateConfiguration - Internal Server Error")
    void validateConfiguration_InternalServerError() {
        // Arrange
        when(microsoftSsoAuthenticationService.validateSsoConfiguration(any(SsoValidationRequest.class)))
            .thenThrow(new RuntimeException("Unexpected error"));

        // Act
        ResponseEntity<SsoValidationResponse> result = controller.validateConfiguration(validationRequest);

        // Assert
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, result.getStatusCode());
        assertNotNull(result.getBody());
        assertFalse(result.getBody().isValid());
        verify(microsoftSsoAuthenticationService).validateSsoConfiguration(any(SsoValidationRequest.class));
    }

    @Test
    @DisplayName("Test authenticate - Authentication Exception")
    void authenticate_AuthenticationException() {
        // Arrange
        HttpServletRequest httpRequest = mock(HttpServletRequest.class);
        when(httpRequest.getContentType()).thenReturn("application/json");
        
        when(microsoftSsoAuthenticationService.authenticate(any(SsoAuthenticationRequest.class)))
            .thenThrow(new com.iqg.enplan.settings.configuration.exception.SsoAuthenticationException("Authentication failed"));

        // Act
        ResponseEntity<SsoAuthenticationResponse> result = controller.authenticate(authRequest, null, null, httpRequest);

        // Assert
        assertEquals(HttpStatus.UNAUTHORIZED, result.getStatusCode());
        assertNotNull(result.getBody());
        assertFalse(result.getBody().isSuccess());
        verify(microsoftSsoAuthenticationService).authenticate(any(SsoAuthenticationRequest.class));
    }

    @Test
    @DisplayName("Test authenticate - Internal Server Error")
    void authenticate_InternalServerError() {
        // Arrange
        HttpServletRequest httpRequest = mock(HttpServletRequest.class);
        when(httpRequest.getContentType()).thenReturn("application/json");
        
        when(microsoftSsoAuthenticationService.authenticate(any(SsoAuthenticationRequest.class)))
            .thenThrow(new RuntimeException("Unexpected error"));

        // Act
        ResponseEntity<SsoAuthenticationResponse> result = controller.authenticate(authRequest, null, null, httpRequest);

        // Assert
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, result.getStatusCode());
        assertNotNull(result.getBody());
        assertFalse(result.getBody().isSuccess());
        verify(microsoftSsoAuthenticationService).authenticate(any(SsoAuthenticationRequest.class));
    }

    @Test
    @DisplayName("Test authenticate - Invalid Request (null)")
    void authenticate_InvalidRequest() {
        // Arrange
        HttpServletRequest httpRequest = mock(HttpServletRequest.class);
        when(httpRequest.getContentType()).thenReturn("application/json");

        // Act
        ResponseEntity<SsoAuthenticationResponse> result = controller.authenticate(null, null, null, httpRequest);

        // Assert
        assertEquals(HttpStatus.BAD_REQUEST, result.getStatusCode());
        assertNotNull(result.getBody());
        assertFalse(result.getBody().isSuccess());
        verify(microsoftSsoAuthenticationService, never()).authenticate(any());
    }

    @Test
    @DisplayName("Test authenticate - SAML Form Data")
    void authenticate_SamlFormData() {
        // Arrange
        HttpServletRequest httpRequest = mock(HttpServletRequest.class);
        when(httpRequest.getContentType()).thenReturn("application/x-www-form-urlencoded");
        when(httpRequest.getRequestURI()).thenReturn("/api/sso/auth/authenticate");
        when(httpRequest.getParameter("provider")).thenReturn("microsoft");
        when(httpRequest.getHeader("User-Agent")).thenReturn("Mozilla/5.0");
        when(httpRequest.getHeader("X-Forwarded-For")).thenReturn(null);
        when(httpRequest.getHeader("X-Real-IP")).thenReturn(null);
        when(httpRequest.getRemoteAddr()).thenReturn("127.0.0.1");
        
        SsoAuthenticationResponse response = SsoAuthenticationResponse.builder()
            .success(true)
            .provider("microsoft")
            .build();
        when(microsoftSsoAuthenticationService.authenticate(any(SsoAuthenticationRequest.class)))
            .thenReturn(response);

        // Act
        // samlResponse parameter is provided, so extractSamlResponse returns it without calling httpRequest.getParameter
        ResponseEntity<SsoAuthenticationResponse> result = controller.authenticate(null, "base64-saml-response", "relay-state", httpRequest);

        // Assert
        assertEquals(HttpStatus.OK, result.getStatusCode());
        assertNotNull(result.getBody());
        assertTrue(result.getBody().isSuccess());
        verify(microsoftSsoAuthenticationService).authenticate(any(SsoAuthenticationRequest.class));
    }

    @Test
    @DisplayName("Test authenticate - SAML Form Data Missing Response")
    void authenticate_SamlFormDataMissingResponse() {
        // Arrange
        HttpServletRequest httpRequest = mock(HttpServletRequest.class);
        when(httpRequest.getContentType()).thenReturn("application/x-www-form-urlencoded");
        when(httpRequest.getParameter("SAMLResponse")).thenReturn(null);
        when(httpRequest.getParameter("samlResponse")).thenReturn(null);

        // Act
        ResponseEntity<SsoAuthenticationResponse> result = controller.authenticate(null, null, null, httpRequest);

        // Assert
        assertEquals(HttpStatus.BAD_REQUEST, result.getStatusCode());
        assertNotNull(result.getBody());
        assertFalse(result.getBody().isSuccess());
        verify(microsoftSsoAuthenticationService, never()).authenticate(any());
    }

    @Test
    @DisplayName("Test authenticate - Google Provider")
    void authenticate_GoogleProvider() {
        // Arrange
        authRequest.setProvider("google");
        HttpServletRequest httpRequest = mock(HttpServletRequest.class);
        when(httpRequest.getContentType()).thenReturn("application/json");
        
        SsoAuthenticationResponse response = SsoAuthenticationResponse.builder()
            .success(true)
            .provider("google")
            .build();
        when(googleSsoAuthenticationService.authenticate(any(SsoAuthenticationRequest.class)))
            .thenReturn(response);

        // Act
        ResponseEntity<SsoAuthenticationResponse> result = controller.authenticate(authRequest, null, null, httpRequest);

        // Assert
        assertEquals(HttpStatus.OK, result.getStatusCode());
        assertNotNull(result.getBody());
        assertTrue(result.getBody().isSuccess());
        verify(googleSsoAuthenticationService).authenticate(any(SsoAuthenticationRequest.class));
        verify(microsoftSsoAuthenticationService, never()).authenticate(any());
    }

    @Test
    @DisplayName("Test authenticate - Unsupported Provider")
    void authenticate_UnsupportedProvider() {
        // Arrange
        authRequest.setProvider("unsupported");
        HttpServletRequest httpRequest = mock(HttpServletRequest.class);
        when(httpRequest.getContentType()).thenReturn("application/json");

        // Act
        ResponseEntity<SsoAuthenticationResponse> result = controller.authenticate(authRequest, null, null, httpRequest);

        // Assert
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, result.getStatusCode());
        assertNotNull(result.getBody());
        assertFalse(result.getBody().isSuccess());
        verify(microsoftSsoAuthenticationService, never()).authenticate(any());
        verify(googleSsoAuthenticationService, never()).authenticate(any());
    }

    @Test
    @DisplayName("Test authenticate - Client IP from X-Forwarded-For")
    void authenticate_ClientIpFromXForwardedFor() {
        // Arrange
        HttpServletRequest httpRequest = mock(HttpServletRequest.class);
        when(httpRequest.getContentType()).thenReturn("application/json");
        when(httpRequest.getHeader("User-Agent")).thenReturn("Mozilla/5.0");
        when(httpRequest.getHeader("X-Forwarded-For")).thenReturn("192.168.1.1, 10.0.0.1");
        
        SsoAuthenticationResponse response = SsoAuthenticationResponse.builder()
            .success(true)
            .provider("microsoft")
            .build();
        when(microsoftSsoAuthenticationService.authenticate(any(SsoAuthenticationRequest.class)))
            .thenReturn(response);

        // Act
        ResponseEntity<SsoAuthenticationResponse> result = controller.authenticate(authRequest, null, null, httpRequest);

        // Assert
        assertEquals(HttpStatus.OK, result.getStatusCode());
        verify(microsoftSsoAuthenticationService).authenticate(argThat(req -> 
            "192.168.1.1".equals(req.getClientIpAddress())));
    }

    @Test
    @DisplayName("Test authenticate - Client IP from X-Real-IP")
    void authenticate_ClientIpFromXRealIp() {
        // Arrange
        HttpServletRequest httpRequest = mock(HttpServletRequest.class);
        when(httpRequest.getContentType()).thenReturn("application/json");
        when(httpRequest.getHeader("User-Agent")).thenReturn("Mozilla/5.0");
        when(httpRequest.getHeader("X-Forwarded-For")).thenReturn(null);
        when(httpRequest.getHeader("X-Real-IP")).thenReturn("192.168.1.2");
        
        SsoAuthenticationResponse response = SsoAuthenticationResponse.builder()
            .success(true)
            .provider("microsoft")
            .build();
        when(microsoftSsoAuthenticationService.authenticate(any(SsoAuthenticationRequest.class)))
            .thenReturn(response);

        // Act
        ResponseEntity<SsoAuthenticationResponse> result = controller.authenticate(authRequest, null, null, httpRequest);

        // Assert
        assertEquals(HttpStatus.OK, result.getStatusCode());
        verify(microsoftSsoAuthenticationService).authenticate(argThat(req -> 
            "192.168.1.2".equals(req.getClientIpAddress())));
    }

    @Test
    @DisplayName("Test authenticate - Client IP from RemoteAddr")
    void authenticate_ClientIpFromRemoteAddr() {
        // Arrange
        HttpServletRequest httpRequest = mock(HttpServletRequest.class);
        when(httpRequest.getContentType()).thenReturn("application/json");
        when(httpRequest.getHeader("User-Agent")).thenReturn("Mozilla/5.0");
        when(httpRequest.getHeader("X-Forwarded-For")).thenReturn(null);
        when(httpRequest.getHeader("X-Real-IP")).thenReturn(null);
        when(httpRequest.getRemoteAddr()).thenReturn("192.168.1.3");
        
        SsoAuthenticationResponse response = SsoAuthenticationResponse.builder()
            .success(true)
            .provider("microsoft")
            .build();
        when(microsoftSsoAuthenticationService.authenticate(any(SsoAuthenticationRequest.class)))
            .thenReturn(response);

        // Act
        ResponseEntity<SsoAuthenticationResponse> result = controller.authenticate(authRequest, null, null, httpRequest);

        // Assert
        assertEquals(HttpStatus.OK, result.getStatusCode());
        verify(microsoftSsoAuthenticationService).authenticate(argThat(req -> 
            "192.168.1.3".equals(req.getClientIpAddress())));
    }

    @Test
    @DisplayName("Test authenticate - Client IP from X-Forwarded-For with Empty String")
    void authenticate_ClientIpFromXForwardedForEmptyString() {
        // Arrange
        HttpServletRequest httpRequest = mock(HttpServletRequest.class);
        when(httpRequest.getContentType()).thenReturn("application/json");
        when(httpRequest.getHeader("User-Agent")).thenReturn("Mozilla/5.0");
        when(httpRequest.getHeader("X-Forwarded-For")).thenReturn("");
        when(httpRequest.getHeader("X-Real-IP")).thenReturn("192.168.1.2");
        
        SsoAuthenticationResponse response = SsoAuthenticationResponse.builder()
            .success(true)
            .provider("microsoft")
            .build();
        when(microsoftSsoAuthenticationService.authenticate(any(SsoAuthenticationRequest.class)))
            .thenReturn(response);

        // Act
        ResponseEntity<SsoAuthenticationResponse> result = controller.authenticate(authRequest, null, null, httpRequest);

        // Assert
        assertEquals(HttpStatus.OK, result.getStatusCode());
        verify(microsoftSsoAuthenticationService).authenticate(argThat(req -> 
            "192.168.1.2".equals(req.getClientIpAddress())));
    }

    @Test
    @DisplayName("Test authenticate - Client IP from X-Real-IP with Empty String")
    void authenticate_ClientIpFromXRealIpEmptyString() {
        // Arrange
        HttpServletRequest httpRequest = mock(HttpServletRequest.class);
        when(httpRequest.getContentType()).thenReturn("application/json");
        when(httpRequest.getHeader("User-Agent")).thenReturn("Mozilla/5.0");
        when(httpRequest.getHeader("X-Forwarded-For")).thenReturn(null);
        when(httpRequest.getHeader("X-Real-IP")).thenReturn("");
        when(httpRequest.getRemoteAddr()).thenReturn("192.168.1.3");
        
        SsoAuthenticationResponse response = SsoAuthenticationResponse.builder()
            .success(true)
            .provider("microsoft")
            .build();
        when(microsoftSsoAuthenticationService.authenticate(any(SsoAuthenticationRequest.class)))
            .thenReturn(response);

        // Act
        ResponseEntity<SsoAuthenticationResponse> result = controller.authenticate(authRequest, null, null, httpRequest);

        // Assert
        assertEquals(HttpStatus.OK, result.getStatusCode());
        verify(microsoftSsoAuthenticationService).authenticate(argThat(req -> 
            "192.168.1.3".equals(req.getClientIpAddress())));
    }

    @Test
    @DisplayName("Test authenticate - Authentication Failed Response")
    void authenticate_AuthenticationFailedResponse() {
        // Arrange
        HttpServletRequest httpRequest = mock(HttpServletRequest.class);
        when(httpRequest.getContentType()).thenReturn("application/json");
        
        SsoAuthenticationResponse failedResponse = SsoAuthenticationResponse.builder()
            .success(false)
            .errorCode("AUTH_FAILED")
            .errorMessage("Invalid authorization code")
            .build();
        when(microsoftSsoAuthenticationService.authenticate(any(SsoAuthenticationRequest.class)))
            .thenReturn(failedResponse);

        // Act
        ResponseEntity<SsoAuthenticationResponse> result = controller.authenticate(authRequest, null, null, httpRequest);

        // Assert
        assertEquals(HttpStatus.UNAUTHORIZED, result.getStatusCode());
        assertNotNull(result.getBody());
        assertFalse(result.getBody().isSuccess());
        verify(microsoftSsoAuthenticationService).authenticate(any(SsoAuthenticationRequest.class));
    }

    @Test
    @DisplayName("Test authenticate - SAML Form Data with Empty SAML Response")
    void authenticate_SamlFormDataEmptySamlResponse() {
        // Arrange
        HttpServletRequest httpRequest = mock(HttpServletRequest.class);
        when(httpRequest.getContentType()).thenReturn("application/x-www-form-urlencoded");
        when(httpRequest.getParameter("SAMLResponse")).thenReturn(null);
        when(httpRequest.getParameter("samlResponse")).thenReturn(null);

        // Act
        ResponseEntity<SsoAuthenticationResponse> result = controller.authenticate(null, "   ", null, httpRequest);

        // Assert
        assertEquals(HttpStatus.BAD_REQUEST, result.getStatusCode());
        assertNotNull(result.getBody());
        assertFalse(result.getBody().isSuccess());
        verify(microsoftSsoAuthenticationService, never()).authenticate(any());
    }

    @Test
    @DisplayName("Test authenticate - SAML Form Data with SAMLResponse from Request Parameter")
    void authenticate_SamlFormDataSamlResponseFromRequestParam() {
        // Arrange
        HttpServletRequest httpRequest = mock(HttpServletRequest.class);
        when(httpRequest.getContentType()).thenReturn("application/x-www-form-urlencoded");
        when(httpRequest.getRequestURI()).thenReturn("/api/sso/auth/authenticate");
        when(httpRequest.getParameter("provider")).thenReturn("microsoft");
        when(httpRequest.getParameter("SAMLResponse")).thenReturn("base64-saml-from-param");
        when(httpRequest.getHeader("User-Agent")).thenReturn("Mozilla/5.0");
        when(httpRequest.getHeader("X-Forwarded-For")).thenReturn(null);
        when(httpRequest.getHeader("X-Real-IP")).thenReturn(null);
        when(httpRequest.getRemoteAddr()).thenReturn("127.0.0.1");
        
        SsoAuthenticationResponse response = SsoAuthenticationResponse.builder()
            .success(true)
            .provider("microsoft")
            .build();
        when(microsoftSsoAuthenticationService.authenticate(any(SsoAuthenticationRequest.class)))
            .thenReturn(response);

        // Act - No samlResponse param, should get from request parameter
        ResponseEntity<SsoAuthenticationResponse> result = controller.authenticate(null, null, null, httpRequest);

        // Assert
        assertEquals(HttpStatus.OK, result.getStatusCode());
        assertNotNull(result.getBody());
        assertTrue(result.getBody().isSuccess());
        verify(microsoftSsoAuthenticationService).authenticate(any(SsoAuthenticationRequest.class));
    }

    @Test
    @DisplayName("Test authenticate - SAML Form Data with samlResponse from Request Parameter")
    void authenticate_SamlFormDataSamlResponseLowerCase() {
        // Arrange
        HttpServletRequest httpRequest = mock(HttpServletRequest.class);
        when(httpRequest.getContentType()).thenReturn("application/x-www-form-urlencoded");
        when(httpRequest.getRequestURI()).thenReturn("/api/sso/auth/authenticate");
        when(httpRequest.getParameter("provider")).thenReturn("microsoft");
        when(httpRequest.getParameter("SAMLResponse")).thenReturn(null);
        when(httpRequest.getParameter("samlResponse")).thenReturn("base64-saml-lowercase");
        when(httpRequest.getHeader("User-Agent")).thenReturn("Mozilla/5.0");
        when(httpRequest.getHeader("X-Forwarded-For")).thenReturn(null);
        when(httpRequest.getHeader("X-Real-IP")).thenReturn(null);
        when(httpRequest.getRemoteAddr()).thenReturn("127.0.0.1");
        
        SsoAuthenticationResponse response = SsoAuthenticationResponse.builder()
            .success(true)
            .provider("microsoft")
            .build();
        when(microsoftSsoAuthenticationService.authenticate(any(SsoAuthenticationRequest.class)))
            .thenReturn(response);

        // Act
        ResponseEntity<SsoAuthenticationResponse> result = controller.authenticate(null, null, null, httpRequest);

        // Assert
        assertEquals(HttpStatus.OK, result.getStatusCode());
        assertNotNull(result.getBody());
        assertTrue(result.getBody().isSuccess());
        verify(microsoftSsoAuthenticationService).authenticate(any(SsoAuthenticationRequest.class));
    }

    @Test
    @DisplayName("Test authenticate - SAML Form Data with Provider from Request")
    void authenticate_SamlFormDataProviderFromRequest() {
        // Arrange
        HttpServletRequest httpRequest = mock(HttpServletRequest.class);
        when(httpRequest.getContentType()).thenReturn("application/x-www-form-urlencoded");
        when(httpRequest.getRequestURI()).thenReturn("/api/sso/auth/authenticate");
        when(httpRequest.getParameter("provider")).thenReturn("google");
        when(httpRequest.getParameter("SAMLResponse")).thenReturn("base64-saml");
        when(httpRequest.getHeader("User-Agent")).thenReturn("Mozilla/5.0");
        when(httpRequest.getHeader("X-Forwarded-For")).thenReturn(null);
        when(httpRequest.getHeader("X-Real-IP")).thenReturn(null);
        when(httpRequest.getRemoteAddr()).thenReturn("127.0.0.1");
        
        SsoAuthenticationResponse response = SsoAuthenticationResponse.builder()
            .success(true)
            .provider("google")
            .build();
        when(googleSsoAuthenticationService.authenticate(any(SsoAuthenticationRequest.class)))
            .thenReturn(response);

        // Act
        ResponseEntity<SsoAuthenticationResponse> result = controller.authenticate(null, null, null, httpRequest);

        // Assert
        assertEquals(HttpStatus.OK, result.getStatusCode());
        assertNotNull(result.getBody());
        assertTrue(result.getBody().isSuccess());
        verify(googleSsoAuthenticationService).authenticate(any(SsoAuthenticationRequest.class));
    }

    @Test
    @DisplayName("Test authenticate - SAML Form Data with Default Provider")
    void authenticate_SamlFormDataDefaultProvider() {
        // Arrange
        HttpServletRequest httpRequest = mock(HttpServletRequest.class);
        when(httpRequest.getContentType()).thenReturn("application/x-www-form-urlencoded");
        when(httpRequest.getRequestURI()).thenReturn("/api/sso/auth/other");
        // Note: When URI doesn't contain "/authenticate", getParameter("provider") is never called
        when(httpRequest.getParameter("SAMLResponse")).thenReturn("base64-saml");
        when(httpRequest.getHeader("User-Agent")).thenReturn("Mozilla/5.0");
        when(httpRequest.getHeader("X-Forwarded-For")).thenReturn(null);
        when(httpRequest.getHeader("X-Real-IP")).thenReturn(null);
        when(httpRequest.getRemoteAddr()).thenReturn("127.0.0.1");
        
        SsoAuthenticationResponse response = SsoAuthenticationResponse.builder()
            .success(true)
            .provider("microsoft")
            .build();
        when(microsoftSsoAuthenticationService.authenticate(any(SsoAuthenticationRequest.class)))
            .thenReturn(response);

        // Act
        ResponseEntity<SsoAuthenticationResponse> result = controller.authenticate(null, null, null, httpRequest);

        // Assert
        assertEquals(HttpStatus.OK, result.getStatusCode());
        assertNotNull(result.getBody());
        assertTrue(result.getBody().isSuccess());
        verify(microsoftSsoAuthenticationService).authenticate(any(SsoAuthenticationRequest.class));
    }

    @Test
    @DisplayName("Test authenticate - SAML Form Data with Empty Provider Param")
    void authenticate_SamlFormDataEmptyProviderParam() {
        // Arrange
        HttpServletRequest httpRequest = mock(HttpServletRequest.class);
        when(httpRequest.getContentType()).thenReturn("application/x-www-form-urlencoded");
        when(httpRequest.getRequestURI()).thenReturn("/api/sso/auth/authenticate");
        when(httpRequest.getParameter("provider")).thenReturn("   ");
        when(httpRequest.getParameter("SAMLResponse")).thenReturn("base64-saml");
        when(httpRequest.getHeader("User-Agent")).thenReturn("Mozilla/5.0");
        when(httpRequest.getHeader("X-Forwarded-For")).thenReturn(null);
        when(httpRequest.getHeader("X-Real-IP")).thenReturn(null);
        when(httpRequest.getRemoteAddr()).thenReturn("127.0.0.1");
        
        SsoAuthenticationResponse response = SsoAuthenticationResponse.builder()
            .success(true)
            .provider("microsoft")
            .build();
        when(microsoftSsoAuthenticationService.authenticate(any(SsoAuthenticationRequest.class)))
            .thenReturn(response);

        // Act
        ResponseEntity<SsoAuthenticationResponse> result = controller.authenticate(null, null, null, httpRequest);

        // Assert
        assertEquals(HttpStatus.OK, result.getStatusCode());
        verify(microsoftSsoAuthenticationService).authenticate(any(SsoAuthenticationRequest.class));
    }

    @Test
    @DisplayName("Test authenticate - SAML Form Data with Relay State")
    void authenticate_SamlFormDataWithRelayState() {
        // Arrange
        HttpServletRequest httpRequest = mock(HttpServletRequest.class);
        when(httpRequest.getContentType()).thenReturn("application/x-www-form-urlencoded");
        when(httpRequest.getRequestURI()).thenReturn("/api/sso/auth/authenticate");
        when(httpRequest.getParameter("provider")).thenReturn("microsoft");
        when(httpRequest.getHeader("User-Agent")).thenReturn("Mozilla/5.0");
        when(httpRequest.getHeader("X-Forwarded-For")).thenReturn(null);
        when(httpRequest.getHeader("X-Real-IP")).thenReturn(null);
        when(httpRequest.getRemoteAddr()).thenReturn("127.0.0.1");
        
        SsoAuthenticationResponse response = SsoAuthenticationResponse.builder()
            .success(true)
            .provider("microsoft")
            .build();
        when(microsoftSsoAuthenticationService.authenticate(any(SsoAuthenticationRequest.class)))
            .thenReturn(response);

        // Act
        ResponseEntity<SsoAuthenticationResponse> result = controller.authenticate(null, "base64-saml", "relay-state-value", httpRequest);

        // Assert
        assertEquals(HttpStatus.OK, result.getStatusCode());
        assertNotNull(result.getBody());
        assertTrue(result.getBody().isSuccess());
        verify(microsoftSsoAuthenticationService).authenticate(argThat(req -> 
            req.getAdditionalParams() != null && 
            req.getAdditionalParams().containsKey("RelayState") &&
            "relay-state-value".equals(req.getAdditionalParams().get("RelayState"))));
    }

    @Test
    @DisplayName("Test authenticate - SAML Form Data without Relay State")
    void authenticate_SamlFormDataWithoutRelayState() {
        // Arrange
        HttpServletRequest httpRequest = mock(HttpServletRequest.class);
        when(httpRequest.getContentType()).thenReturn("application/x-www-form-urlencoded");
        when(httpRequest.getRequestURI()).thenReturn("/api/sso/auth/authenticate");
        when(httpRequest.getParameter("provider")).thenReturn("microsoft");
        when(httpRequest.getHeader("User-Agent")).thenReturn("Mozilla/5.0");
        when(httpRequest.getHeader("X-Forwarded-For")).thenReturn(null);
        when(httpRequest.getHeader("X-Real-IP")).thenReturn(null);
        when(httpRequest.getRemoteAddr()).thenReturn("127.0.0.1");
        
        SsoAuthenticationResponse response = SsoAuthenticationResponse.builder()
            .success(true)
            .provider("microsoft")
            .build();
        when(microsoftSsoAuthenticationService.authenticate(any(SsoAuthenticationRequest.class)))
            .thenReturn(response);

        // Act
        ResponseEntity<SsoAuthenticationResponse> result = controller.authenticate(null, "base64-saml", null, httpRequest);

        // Assert
        assertEquals(HttpStatus.OK, result.getStatusCode());
        verify(microsoftSsoAuthenticationService).authenticate(argThat(req -> 
            req.getAdditionalParams() != null && 
            !req.getAdditionalParams().containsKey("RelayState")));
    }

    @Test
    @DisplayName("Test authenticate - Content Type Null")
    void authenticate_ContentTypeNull() {
        // Arrange
        HttpServletRequest httpRequest = mock(HttpServletRequest.class);
        when(httpRequest.getContentType()).thenReturn(null);
        
        SsoAuthenticationResponse response = SsoAuthenticationResponse.builder()
            .success(true)
            .provider("microsoft")
            .build();
        when(microsoftSsoAuthenticationService.authenticate(any(SsoAuthenticationRequest.class)))
            .thenReturn(response);

        // Act
        ResponseEntity<SsoAuthenticationResponse> result = controller.authenticate(authRequest, null, null, httpRequest);

        // Assert
        assertEquals(HttpStatus.OK, result.getStatusCode());
        verify(microsoftSsoAuthenticationService).authenticate(any(SsoAuthenticationRequest.class));
    }

    @Test
    @DisplayName("Test getAuthorizationUrl - Success")
    void getAuthorizationUrl_Success() {
        // Arrange
        when(microsoftSsoAuthenticationService.getAuthorizationUrl("microsoft", null, null, null))
            .thenReturn("https://login.microsoftonline.com/authorize");

        // Act
        ResponseEntity<Map<String, String>> result = controller.getAuthorizationUrl("microsoft", null, null, null);

        // Assert
        assertEquals(HttpStatus.OK, result.getStatusCode());
        assertNotNull(result.getBody());
        assertEquals("https://login.microsoftonline.com/authorize", result.getBody().get("authorizationUrl"));
        assertEquals("microsoft", result.getBody().get("provider"));
        verify(microsoftSsoAuthenticationService).getAuthorizationUrl("microsoft", null, null, null);
    }

    @Test
    @DisplayName("Test getAuthorizationUrl - Success with Parameters")
    void getAuthorizationUrl_SuccessWithParameters() {
        // Arrange
        when(microsoftSsoAuthenticationService.getAuthorizationUrl("microsoft", "http://callback", "state123", "oauth2"))
            .thenReturn("https://login.microsoftonline.com/authorize?redirect_uri=callback&state=state123");

        // Act
        ResponseEntity<Map<String, String>> result = controller.getAuthorizationUrl("microsoft", "http://callback", "state123", "oauth2");

        // Assert
        assertEquals(HttpStatus.OK, result.getStatusCode());
        assertNotNull(result.getBody());
        assertTrue(result.getBody().get("authorizationUrl").contains("callback"));
        verify(microsoftSsoAuthenticationService).getAuthorizationUrl("microsoft", "http://callback", "state123", "oauth2");
    }

    @Test
    @DisplayName("Test getAuthorizationUrl - Google Provider")
    void getAuthorizationUrl_GoogleProvider() {
        // Arrange
        when(googleSsoAuthenticationService.getAuthorizationUrl("google", null, null, null))
            .thenReturn("https://accounts.google.com/o/oauth2/auth");

        // Act
        ResponseEntity<Map<String, String>> result = controller.getAuthorizationUrl("google", null, null, null);

        // Assert
        assertEquals(HttpStatus.OK, result.getStatusCode());
        assertNotNull(result.getBody());
        assertEquals("https://accounts.google.com/o/oauth2/auth", result.getBody().get("authorizationUrl"));
        verify(googleSsoAuthenticationService).getAuthorizationUrl("google", null, null, null);
    }

    @Test
    @DisplayName("Test getAuthorizationUrl - Configuration Exception")
    void getAuthorizationUrl_ConfigurationException() {
        // Arrange
        when(microsoftSsoAuthenticationService.getAuthorizationUrl("microsoft", null, null, null))
            .thenThrow(new SsoConfigurationException("Configuration not found"));

        // Act
        ResponseEntity<Map<String, String>> result = controller.getAuthorizationUrl("microsoft", null, null, null);

        // Assert
        assertEquals(HttpStatus.BAD_REQUEST, result.getStatusCode());
        assertNotNull(result.getBody());
        assertTrue(result.getBody().containsKey("error"));
        verify(microsoftSsoAuthenticationService).getAuthorizationUrl("microsoft", null, null, null);
    }

    @Test
    @DisplayName("Test getAuthorizationUrl - Generic Exception")
    void getAuthorizationUrl_GenericException() {
        // Arrange
        when(microsoftSsoAuthenticationService.getAuthorizationUrl("microsoft", null, null, null))
            .thenThrow(new RuntimeException("Unexpected error"));

        // Act
        ResponseEntity<Map<String, String>> result = controller.getAuthorizationUrl("microsoft", null, null, null);

        // Assert
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, result.getStatusCode());
        assertNotNull(result.getBody());
        assertTrue(result.getBody().containsKey("error"));
        verify(microsoftSsoAuthenticationService).getAuthorizationUrl("microsoft", null, null, null);
    }

    @Test
    @DisplayName("Test getAuthorizationUrl - Unsupported Provider")
    void getAuthorizationUrl_UnsupportedProvider() {
        // Act
        ResponseEntity<Map<String, String>> result = controller.getAuthorizationUrl("unsupported", null, null, null);

        // Assert
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, result.getStatusCode());
        assertNotNull(result.getBody());
        assertTrue(result.getBody().containsKey("error"));
        verify(microsoftSsoAuthenticationService, never()).getAuthorizationUrl(any(), any(), any(), any());
    }

    @Test
    @DisplayName("Test handleCallback - Success")
    void handleCallback_Success() {
        // Arrange
        SsoAuthenticationResponse response = SsoAuthenticationResponse.builder()
            .success(true)
            .provider("microsoft")
            .build();
        when(microsoftSsoAuthenticationService.handleOAuth2Callback("microsoft", "code123", "state123", "http://callback"))
            .thenReturn(response);

        // Act
        ResponseEntity<SsoAuthenticationResponse> result = controller.handleCallback("microsoft", "code123", "state123", "http://callback");

        // Assert
        assertEquals(HttpStatus.OK, result.getStatusCode());
        assertNotNull(result.getBody());
        assertTrue(result.getBody().isSuccess());
        verify(microsoftSsoAuthenticationService).handleOAuth2Callback("microsoft", "code123", "state123", "http://callback");
    }

    @Test
    @DisplayName("Test handleCallback - Failed Response")
    void handleCallback_FailedResponse() {
        // Arrange
        SsoAuthenticationResponse response = SsoAuthenticationResponse.builder()
            .success(false)
            .errorCode("AUTH_FAILED")
            .build();
        when(microsoftSsoAuthenticationService.handleOAuth2Callback("microsoft", "code123", null, "http://callback"))
            .thenReturn(response);

        // Act
        ResponseEntity<SsoAuthenticationResponse> result = controller.handleCallback("microsoft", "code123", null, "http://callback");

        // Assert
        assertEquals(HttpStatus.UNAUTHORIZED, result.getStatusCode());
        assertNotNull(result.getBody());
        assertFalse(result.getBody().isSuccess());
        verify(microsoftSsoAuthenticationService).handleOAuth2Callback("microsoft", "code123", null, "http://callback");
    }

    @Test
    @DisplayName("Test handleCallback - Authentication Exception")
    void handleCallback_AuthenticationException() {
        // Arrange
        when(microsoftSsoAuthenticationService.handleOAuth2Callback("microsoft", "code123", null, "http://callback"))
            .thenThrow(new SsoAuthenticationException("Invalid code"));

        // Act
        ResponseEntity<SsoAuthenticationResponse> result = controller.handleCallback("microsoft", "code123", null, "http://callback");

        // Assert
        assertEquals(HttpStatus.UNAUTHORIZED, result.getStatusCode());
        assertNotNull(result.getBody());
        assertFalse(result.getBody().isSuccess());
        assertEquals("CALLBACK_FAILED", result.getBody().getErrorCode());
        verify(microsoftSsoAuthenticationService).handleOAuth2Callback("microsoft", "code123", null, "http://callback");
    }

    @Test
    @DisplayName("Test handleCallback - Configuration Exception")
    void handleCallback_ConfigurationException() {
        // Arrange
        when(microsoftSsoAuthenticationService.handleOAuth2Callback("microsoft", "code123", null, "http://callback"))
            .thenThrow(new SsoConfigurationException("Configuration not found"));

        // Act
        ResponseEntity<SsoAuthenticationResponse> result = controller.handleCallback("microsoft", "code123", null, "http://callback");

        // Assert
        assertEquals(HttpStatus.BAD_REQUEST, result.getStatusCode());
        assertNotNull(result.getBody());
        assertFalse(result.getBody().isSuccess());
        verify(microsoftSsoAuthenticationService).handleOAuth2Callback("microsoft", "code123", null, "http://callback");
    }

    @Test
    @DisplayName("Test handleCallback - Generic Exception")
    void handleCallback_GenericException() {
        // Arrange
        when(microsoftSsoAuthenticationService.handleOAuth2Callback("microsoft", "code123", null, "http://callback"))
            .thenThrow(new RuntimeException("Unexpected error"));

        // Act
        ResponseEntity<SsoAuthenticationResponse> result = controller.handleCallback("microsoft", "code123", null, "http://callback");

        // Assert
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, result.getStatusCode());
        assertNotNull(result.getBody());
        assertFalse(result.getBody().isSuccess());
        verify(microsoftSsoAuthenticationService).handleOAuth2Callback("microsoft", "code123", null, "http://callback");
    }

    @Test
    @DisplayName("Test handleCallback - Google Provider")
    void handleCallback_GoogleProvider() {
        // Arrange
        SsoAuthenticationResponse response = SsoAuthenticationResponse.builder()
            .success(true)
            .provider("google")
            .build();
        when(googleSsoAuthenticationService.handleOAuth2Callback("google", "code456", "state456", "http://callback"))
            .thenReturn(response);

        // Act
        ResponseEntity<SsoAuthenticationResponse> result = controller.handleCallback("google", "code456", "state456", "http://callback");

        // Assert
        assertEquals(HttpStatus.OK, result.getStatusCode());
        verify(googleSsoAuthenticationService).handleOAuth2Callback("google", "code456", "state456", "http://callback");
    }

    @Test
    @DisplayName("Test handleCallback - Unsupported Provider")
    void handleCallback_UnsupportedProvider() {
        // Act
        ResponseEntity<SsoAuthenticationResponse> result = controller.handleCallback("unsupported", "code123", null, "http://callback");

        // Assert
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, result.getStatusCode());
        assertNotNull(result.getBody());
        assertFalse(result.getBody().isSuccess());
    }

    @Test
    @DisplayName("Test handleSamlCallback - Success")
    void handleSamlCallback_Success() {
        // Arrange
        HttpServletRequest httpRequest = mock(HttpServletRequest.class);
        when(httpRequest.getHeader("User-Agent")).thenReturn("Mozilla/5.0");
        when(httpRequest.getHeader("X-Forwarded-For")).thenReturn(null);
        when(httpRequest.getHeader("X-Real-IP")).thenReturn(null);
        when(httpRequest.getRemoteAddr()).thenReturn("127.0.0.1");
        
        SsoAuthenticationResponse response = SsoAuthenticationResponse.builder()
            .success(true)
            .provider("microsoft")
            .build();
        when(microsoftSsoAuthenticationService.authenticate(any(SsoAuthenticationRequest.class)))
            .thenReturn(response);

        // Act
        ResponseEntity<SsoAuthenticationResponse> result = controller.handleSamlCallback("microsoft", "base64-saml", "relay-state", httpRequest);

        // Assert
        assertEquals(HttpStatus.OK, result.getStatusCode());
        assertNotNull(result.getBody());
        assertTrue(result.getBody().isSuccess());
        verify(microsoftSsoAuthenticationService).authenticate(any(SsoAuthenticationRequest.class));
    }

    @Test
    @DisplayName("Test handleSamlCallback - Success with SAMLResponse from Request Parameter")
    void handleSamlCallback_SuccessFromRequestParam() {
        // Arrange
        HttpServletRequest httpRequest = mock(HttpServletRequest.class);
        when(httpRequest.getParameter("SAMLResponse")).thenReturn("base64-saml-from-param");
        when(httpRequest.getHeader("User-Agent")).thenReturn("Mozilla/5.0");
        when(httpRequest.getHeader("X-Forwarded-For")).thenReturn(null);
        when(httpRequest.getHeader("X-Real-IP")).thenReturn(null);
        when(httpRequest.getRemoteAddr()).thenReturn("127.0.0.1");
        
        SsoAuthenticationResponse response = SsoAuthenticationResponse.builder()
            .success(true)
            .provider("microsoft")
            .build();
        when(microsoftSsoAuthenticationService.authenticate(any(SsoAuthenticationRequest.class)))
            .thenReturn(response);

        // Act
        ResponseEntity<SsoAuthenticationResponse> result = controller.handleSamlCallback("microsoft", null, null, httpRequest);

        // Assert
        assertEquals(HttpStatus.OK, result.getStatusCode());
        assertNotNull(result.getBody());
        assertTrue(result.getBody().isSuccess());
        verify(microsoftSsoAuthenticationService).authenticate(any(SsoAuthenticationRequest.class));
    }

    @Test
    @DisplayName("Test handleSamlCallback - Success with samlResponse from Request Parameter")
    void handleSamlCallback_SuccessFromRequestParamLowerCase() {
        // Arrange
        HttpServletRequest httpRequest = mock(HttpServletRequest.class);
        when(httpRequest.getParameter("SAMLResponse")).thenReturn(null);
        when(httpRequest.getParameter("samlResponse")).thenReturn("base64-saml-lowercase");
        when(httpRequest.getHeader("User-Agent")).thenReturn("Mozilla/5.0");
        when(httpRequest.getHeader("X-Forwarded-For")).thenReturn(null);
        when(httpRequest.getHeader("X-Real-IP")).thenReturn(null);
        when(httpRequest.getRemoteAddr()).thenReturn("127.0.0.1");
        
        SsoAuthenticationResponse response = SsoAuthenticationResponse.builder()
            .success(true)
            .provider("microsoft")
            .build();
        when(microsoftSsoAuthenticationService.authenticate(any(SsoAuthenticationRequest.class)))
            .thenReturn(response);

        // Act
        ResponseEntity<SsoAuthenticationResponse> result = controller.handleSamlCallback("microsoft", null, null, httpRequest);

        // Assert
        assertEquals(HttpStatus.OK, result.getStatusCode());
        assertNotNull(result.getBody());
        assertTrue(result.getBody().isSuccess());
        verify(microsoftSsoAuthenticationService).authenticate(any(SsoAuthenticationRequest.class));
    }

    @Test
    @DisplayName("Test handleSamlCallback - Missing SAML Response")
    void handleSamlCallback_MissingSamlResponse() {
        // Arrange
        HttpServletRequest httpRequest = mock(HttpServletRequest.class);
        when(httpRequest.getParameter("SAMLResponse")).thenReturn(null);
        when(httpRequest.getParameter("samlResponse")).thenReturn(null);

        // Act
        ResponseEntity<SsoAuthenticationResponse> result = controller.handleSamlCallback("microsoft", null, null, httpRequest);

        // Assert
        assertEquals(HttpStatus.BAD_REQUEST, result.getStatusCode());
        assertNotNull(result.getBody());
        assertFalse(result.getBody().isSuccess());
        assertEquals("MISSING_SAML_RESPONSE", result.getBody().getErrorCode());
        verify(microsoftSsoAuthenticationService, never()).authenticate(any());
    }

    @Test
    @DisplayName("Test handleSamlCallback - Empty SAML Response")
    void handleSamlCallback_EmptySamlResponse() {
        // Arrange
        HttpServletRequest httpRequest = mock(HttpServletRequest.class);
        when(httpRequest.getParameter("SAMLResponse")).thenReturn(null);
        when(httpRequest.getParameter("samlResponse")).thenReturn(null);

        // Act
        ResponseEntity<SsoAuthenticationResponse> result = controller.handleSamlCallback("microsoft", "   ", null, httpRequest);

        // Assert
        assertEquals(HttpStatus.BAD_REQUEST, result.getStatusCode());
        assertNotNull(result.getBody());
        assertFalse(result.getBody().isSuccess());
        verify(microsoftSsoAuthenticationService, never()).authenticate(any());
    }

    @Test
    @DisplayName("Test handleSamlCallback - Failed Response")
    void handleSamlCallback_FailedResponse() {
        // Arrange
        HttpServletRequest httpRequest = mock(HttpServletRequest.class);
        when(httpRequest.getHeader("User-Agent")).thenReturn("Mozilla/5.0");
        when(httpRequest.getHeader("X-Forwarded-For")).thenReturn(null);
        when(httpRequest.getHeader("X-Real-IP")).thenReturn(null);
        when(httpRequest.getRemoteAddr()).thenReturn("127.0.0.1");
        
        SsoAuthenticationResponse response = SsoAuthenticationResponse.builder()
            .success(false)
            .errorCode("AUTH_FAILED")
            .build();
        when(microsoftSsoAuthenticationService.authenticate(any(SsoAuthenticationRequest.class)))
            .thenReturn(response);

        // Act
        ResponseEntity<SsoAuthenticationResponse> result = controller.handleSamlCallback("microsoft", "base64-saml", null, httpRequest);

        // Assert
        assertEquals(HttpStatus.UNAUTHORIZED, result.getStatusCode());
        assertNotNull(result.getBody());
        assertFalse(result.getBody().isSuccess());
        verify(microsoftSsoAuthenticationService).authenticate(any(SsoAuthenticationRequest.class));
    }

    @Test
    @DisplayName("Test handleSamlCallback - Authentication Exception")
    void handleSamlCallback_AuthenticationException() {
        // Arrange
        HttpServletRequest httpRequest = mock(HttpServletRequest.class);
        when(httpRequest.getHeader("User-Agent")).thenReturn("Mozilla/5.0");
        when(httpRequest.getHeader("X-Forwarded-For")).thenReturn(null);
        when(httpRequest.getHeader("X-Real-IP")).thenReturn(null);
        when(httpRequest.getRemoteAddr()).thenReturn("127.0.0.1");
        
        when(microsoftSsoAuthenticationService.authenticate(any(SsoAuthenticationRequest.class)))
            .thenThrow(new SsoAuthenticationException("SAML validation failed"));

        // Act
        ResponseEntity<SsoAuthenticationResponse> result = controller.handleSamlCallback("microsoft", "base64-saml", null, httpRequest);

        // Assert
        assertEquals(HttpStatus.UNAUTHORIZED, result.getStatusCode());
        assertNotNull(result.getBody());
        assertFalse(result.getBody().isSuccess());
        assertEquals("SAML_AUTH_FAILED", result.getBody().getErrorCode());
        verify(microsoftSsoAuthenticationService).authenticate(any(SsoAuthenticationRequest.class));
    }

    @Test
    @DisplayName("Test handleSamlCallback - Configuration Exception")
    void handleSamlCallback_ConfigurationException() {
        // Arrange
        HttpServletRequest httpRequest = mock(HttpServletRequest.class);
        when(httpRequest.getHeader("User-Agent")).thenReturn("Mozilla/5.0");
        when(httpRequest.getHeader("X-Forwarded-For")).thenReturn(null);
        when(httpRequest.getHeader("X-Real-IP")).thenReturn(null);
        when(httpRequest.getRemoteAddr()).thenReturn("127.0.0.1");
        
        when(microsoftSsoAuthenticationService.authenticate(any(SsoAuthenticationRequest.class)))
            .thenThrow(new SsoConfigurationException("Configuration not found"));

        // Act
        ResponseEntity<SsoAuthenticationResponse> result = controller.handleSamlCallback("microsoft", "base64-saml", null, httpRequest);

        // Assert
        assertEquals(HttpStatus.BAD_REQUEST, result.getStatusCode());
        assertNotNull(result.getBody());
        assertFalse(result.getBody().isSuccess());
        verify(microsoftSsoAuthenticationService).authenticate(any(SsoAuthenticationRequest.class));
    }

    @Test
    @DisplayName("Test handleSamlCallback - Generic Exception")
    void handleSamlCallback_GenericException() {
        // Arrange
        HttpServletRequest httpRequest = mock(HttpServletRequest.class);
        when(httpRequest.getHeader("User-Agent")).thenReturn("Mozilla/5.0");
        when(httpRequest.getHeader("X-Forwarded-For")).thenReturn(null);
        when(httpRequest.getHeader("X-Real-IP")).thenReturn(null);
        when(httpRequest.getRemoteAddr()).thenReturn("127.0.0.1");
        
        when(microsoftSsoAuthenticationService.authenticate(any(SsoAuthenticationRequest.class)))
            .thenThrow(new RuntimeException("Unexpected error"));

        // Act
        ResponseEntity<SsoAuthenticationResponse> result = controller.handleSamlCallback("microsoft", "base64-saml", null, httpRequest);

        // Assert
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, result.getStatusCode());
        assertNotNull(result.getBody());
        assertFalse(result.getBody().isSuccess());
        verify(microsoftSsoAuthenticationService).authenticate(any(SsoAuthenticationRequest.class));
    }

    @Test
    @DisplayName("Test handleSamlCallback - Google Provider")
    void handleSamlCallback_GoogleProvider() {
        // Arrange
        HttpServletRequest httpRequest = mock(HttpServletRequest.class);
        when(httpRequest.getHeader("User-Agent")).thenReturn("Mozilla/5.0");
        when(httpRequest.getHeader("X-Forwarded-For")).thenReturn(null);
        when(httpRequest.getHeader("X-Real-IP")).thenReturn(null);
        when(httpRequest.getRemoteAddr()).thenReturn("127.0.0.1");
        
        SsoAuthenticationResponse response = SsoAuthenticationResponse.builder()
            .success(true)
            .provider("google")
            .build();
        when(googleSsoAuthenticationService.authenticate(any(SsoAuthenticationRequest.class)))
            .thenReturn(response);

        // Act
        ResponseEntity<SsoAuthenticationResponse> result = controller.handleSamlCallback("google", "base64-saml", null, httpRequest);

        // Assert
        assertEquals(HttpStatus.OK, result.getStatusCode());
        verify(googleSsoAuthenticationService).authenticate(any(SsoAuthenticationRequest.class));
    }

    @Test
    @DisplayName("Test handleSamlCallback - With Relay State")
    void handleSamlCallback_WithRelayState() {
        // Arrange
        HttpServletRequest httpRequest = mock(HttpServletRequest.class);
        when(httpRequest.getHeader("User-Agent")).thenReturn("Mozilla/5.0");
        when(httpRequest.getHeader("X-Forwarded-For")).thenReturn(null);
        when(httpRequest.getHeader("X-Real-IP")).thenReturn(null);
        when(httpRequest.getRemoteAddr()).thenReturn("127.0.0.1");
        
        SsoAuthenticationResponse response = SsoAuthenticationResponse.builder()
            .success(true)
            .provider("microsoft")
            .build();
        when(microsoftSsoAuthenticationService.authenticate(any(SsoAuthenticationRequest.class)))
            .thenReturn(response);

        // Act
        ResponseEntity<SsoAuthenticationResponse> result = controller.handleSamlCallback("microsoft", "base64-saml", "relay-state-value", httpRequest);

        // Assert
        assertEquals(HttpStatus.OK, result.getStatusCode());
        verify(microsoftSsoAuthenticationService).authenticate(argThat(req -> 
            req.getAdditionalParams() != null && 
            req.getAdditionalParams().containsKey("RelayState") &&
            "relay-state-value".equals(req.getAdditionalParams().get("RelayState"))));
    }

    @Test
    @DisplayName("Test handleSamlCallback - Empty Relay State")
    void handleSamlCallback_EmptyRelayState() {
        // Arrange
        HttpServletRequest httpRequest = mock(HttpServletRequest.class);
        when(httpRequest.getHeader("User-Agent")).thenReturn("Mozilla/5.0");
        when(httpRequest.getHeader("X-Forwarded-For")).thenReturn(null);
        when(httpRequest.getHeader("X-Real-IP")).thenReturn(null);
        when(httpRequest.getRemoteAddr()).thenReturn("127.0.0.1");
        
        SsoAuthenticationResponse response = SsoAuthenticationResponse.builder()
            .success(true)
            .provider("microsoft")
            .build();
        when(microsoftSsoAuthenticationService.authenticate(any(SsoAuthenticationRequest.class)))
            .thenReturn(response);

        // Act
        ResponseEntity<SsoAuthenticationResponse> result = controller.handleSamlCallback("microsoft", "base64-saml", "   ", httpRequest);

        // Assert
        assertEquals(HttpStatus.OK, result.getStatusCode());
        verify(microsoftSsoAuthenticationService).authenticate(argThat(req -> 
            req.getAdditionalParams() != null && 
            !req.getAdditionalParams().containsKey("RelayState")));
    }

    @Test
    @DisplayName("Test handleSamlCallback - Unsupported Provider")
    void handleSamlCallback_UnsupportedProvider() {
        // Arrange
        HttpServletRequest httpRequest = mock(HttpServletRequest.class);
        when(httpRequest.getHeader("User-Agent")).thenReturn("Mozilla/5.0");
        when(httpRequest.getHeader("X-Forwarded-For")).thenReturn(null);
        when(httpRequest.getHeader("X-Real-IP")).thenReturn(null);
        when(httpRequest.getRemoteAddr()).thenReturn("127.0.0.1");

        // Act
        ResponseEntity<SsoAuthenticationResponse> result = controller.handleSamlCallback("unsupported", "base64-saml", null, httpRequest);

        // Assert
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, result.getStatusCode());
        assertNotNull(result.getBody());
        assertFalse(result.getBody().isSuccess());
    }

    @Test
    @DisplayName("Test refreshToken - Success")
    void refreshToken_Success() {
        // Arrange
        SsoAuthenticationResponse response = SsoAuthenticationResponse.builder()
            .success(true)
            .provider("microsoft")
            .accessToken("new-access-token")
            .build();
        when(microsoftSsoAuthenticationService.refreshToken("microsoft", "refresh-token"))
            .thenReturn(response);

        // Act
        ResponseEntity<SsoAuthenticationResponse> result = controller.refreshToken("microsoft", "refresh-token");

        // Assert
        assertEquals(HttpStatus.OK, result.getStatusCode());
        assertNotNull(result.getBody());
        assertTrue(result.getBody().isSuccess());
        verify(microsoftSsoAuthenticationService).refreshToken("microsoft", "refresh-token");
    }

    @Test
    @DisplayName("Test refreshToken - Authentication Exception")
    void refreshToken_AuthenticationException() {
        // Arrange
        when(microsoftSsoAuthenticationService.refreshToken("microsoft", "refresh-token"))
            .thenThrow(new SsoAuthenticationException("Invalid refresh token"));

        // Act
        ResponseEntity<SsoAuthenticationResponse> result = controller.refreshToken("microsoft", "refresh-token");

        // Assert
        assertEquals(HttpStatus.UNAUTHORIZED, result.getStatusCode());
        assertNotNull(result.getBody());
        assertFalse(result.getBody().isSuccess());
        assertEquals("REFRESH_FAILED", result.getBody().getErrorCode());
        verify(microsoftSsoAuthenticationService).refreshToken("microsoft", "refresh-token");
    }

    @Test
    @DisplayName("Test refreshToken - Generic Exception")
    void refreshToken_GenericException() {
        // Arrange
        when(microsoftSsoAuthenticationService.refreshToken("microsoft", "refresh-token"))
            .thenThrow(new RuntimeException("Unexpected error"));

        // Act
        ResponseEntity<SsoAuthenticationResponse> result = controller.refreshToken("microsoft", "refresh-token");

        // Assert
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, result.getStatusCode());
        assertNotNull(result.getBody());
        assertFalse(result.getBody().isSuccess());
        verify(microsoftSsoAuthenticationService).refreshToken("microsoft", "refresh-token");
    }

    @Test
    @DisplayName("Test refreshToken - Google Provider")
    void refreshToken_GoogleProvider() {
        // Arrange
        SsoAuthenticationResponse response = SsoAuthenticationResponse.builder()
            .success(true)
            .provider("google")
            .build();
        when(googleSsoAuthenticationService.refreshToken("google", "refresh-token"))
            .thenReturn(response);

        // Act
        ResponseEntity<SsoAuthenticationResponse> result = controller.refreshToken("google", "refresh-token");

        // Assert
        assertEquals(HttpStatus.OK, result.getStatusCode());
        verify(googleSsoAuthenticationService).refreshToken("google", "refresh-token");
    }

    @Test
    @DisplayName("Test refreshToken - Unsupported Provider")
    void refreshToken_UnsupportedProvider() {
        // Act
        ResponseEntity<SsoAuthenticationResponse> result = controller.refreshToken("unsupported", "refresh-token");

        // Assert
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, result.getStatusCode());
        assertNotNull(result.getBody());
        assertFalse(result.getBody().isSuccess());
    }

    @Test
    @DisplayName("Test revokeToken - Success True")
    void revokeToken_SuccessTrue() {
        // Arrange
        when(microsoftSsoAuthenticationService.revokeToken("microsoft", "access-token"))
            .thenReturn(true);

        // Act
        ResponseEntity<Map<String, Object>> result = controller.revokeToken("microsoft", "access-token");

        // Assert
        assertEquals(HttpStatus.OK, result.getStatusCode());
        assertNotNull(result.getBody());
        assertEquals(true, result.getBody().get("revoked"));
        assertEquals("microsoft", result.getBody().get("provider"));
        assertTrue(result.getBody().get("message").toString().contains("revoked successfully"));
        verify(microsoftSsoAuthenticationService).revokeToken("microsoft", "access-token");
    }

    @Test
    @DisplayName("Test revokeToken - Success False")
    void revokeToken_SuccessFalse() {
        // Arrange
        when(microsoftSsoAuthenticationService.revokeToken("microsoft", "access-token"))
            .thenReturn(false);

        // Act
        ResponseEntity<Map<String, Object>> result = controller.revokeToken("microsoft", "access-token");

        // Assert
        assertEquals(HttpStatus.OK, result.getStatusCode());
        assertNotNull(result.getBody());
        assertEquals(false, result.getBody().get("revoked"));
        assertEquals("microsoft", result.getBody().get("provider"));
        assertTrue(result.getBody().get("message").toString().contains("not supported"));
        verify(microsoftSsoAuthenticationService).revokeToken("microsoft", "access-token");
    }

    @Test
    @DisplayName("Test revokeToken - Generic Exception")
    void revokeToken_GenericException() {
        // Arrange
        when(microsoftSsoAuthenticationService.revokeToken("microsoft", "access-token"))
            .thenThrow(new RuntimeException("Unexpected error"));

        // Act
        ResponseEntity<Map<String, Object>> result = controller.revokeToken("microsoft", "access-token");

        // Assert
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, result.getStatusCode());
        assertNotNull(result.getBody());
        assertTrue(result.getBody().containsKey("error"));
        assertTrue(result.getBody().containsKey("message"));
        verify(microsoftSsoAuthenticationService).revokeToken("microsoft", "access-token");
    }

    @Test
    @DisplayName("Test revokeToken - Google Provider")
    void revokeToken_GoogleProvider() {
        // Arrange
        when(googleSsoAuthenticationService.revokeToken("google", "access-token"))
            .thenReturn(true);

        // Act
        ResponseEntity<Map<String, Object>> result = controller.revokeToken("google", "access-token");

        // Assert
        assertEquals(HttpStatus.OK, result.getStatusCode());
        verify(googleSsoAuthenticationService).revokeToken("google", "access-token");
    }

    @Test
    @DisplayName("Test revokeToken - Unsupported Provider")
    void revokeToken_UnsupportedProvider() {
        // Act
        ResponseEntity<Map<String, Object>> result = controller.revokeToken("unsupported", "access-token");

        // Assert
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, result.getStatusCode());
        assertNotNull(result.getBody());
        assertTrue(result.getBody().containsKey("error"));
    }

    @Test
    @DisplayName("Test validateToken - Success True")
    void validateToken_SuccessTrue() {
        // Arrange
        when(microsoftSsoAuthenticationService.validateToken("microsoft", "access-token"))
            .thenReturn(true);

        // Act
        ResponseEntity<Map<String, Object>> result = controller.validateToken("microsoft", "access-token");

        // Assert
        assertEquals(HttpStatus.OK, result.getStatusCode());
        assertNotNull(result.getBody());
        assertEquals(true, result.getBody().get("valid"));
        assertEquals("microsoft", result.getBody().get("provider"));
        verify(microsoftSsoAuthenticationService).validateToken("microsoft", "access-token");
    }

    @Test
    @DisplayName("Test validateToken - Success False")
    void validateToken_SuccessFalse() {
        // Arrange
        when(microsoftSsoAuthenticationService.validateToken("microsoft", "access-token"))
            .thenReturn(false);

        // Act
        ResponseEntity<Map<String, Object>> result = controller.validateToken("microsoft", "access-token");

        // Assert
        assertEquals(HttpStatus.OK, result.getStatusCode());
        assertNotNull(result.getBody());
        assertEquals(false, result.getBody().get("valid"));
        assertEquals("microsoft", result.getBody().get("provider"));
        verify(microsoftSsoAuthenticationService).validateToken("microsoft", "access-token");
    }

    @Test
    @DisplayName("Test validateToken - Generic Exception")
    void validateToken_GenericException() {
        // Arrange
        when(microsoftSsoAuthenticationService.validateToken("microsoft", "access-token"))
            .thenThrow(new RuntimeException("Unexpected error"));

        // Act
        ResponseEntity<Map<String, Object>> result = controller.validateToken("microsoft", "access-token");

        // Assert
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, result.getStatusCode());
        assertNotNull(result.getBody());
        assertTrue(result.getBody().containsKey("error"));
        assertTrue(result.getBody().containsKey("message"));
        verify(microsoftSsoAuthenticationService).validateToken("microsoft", "access-token");
    }

    @Test
    @DisplayName("Test validateToken - Google Provider")
    void validateToken_GoogleProvider() {
        // Arrange
        when(googleSsoAuthenticationService.validateToken("google", "access-token"))
            .thenReturn(true);

        // Act
        ResponseEntity<Map<String, Object>> result = controller.validateToken("google", "access-token");

        // Assert
        assertEquals(HttpStatus.OK, result.getStatusCode());
        verify(googleSsoAuthenticationService).validateToken("google", "access-token");
    }

    @Test
    @DisplayName("Test validateToken - Unsupported Provider")
    void validateToken_UnsupportedProvider() {
        // Act
        ResponseEntity<Map<String, Object>> result = controller.validateToken("unsupported", "access-token");

        // Assert
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, result.getStatusCode());
        assertNotNull(result.getBody());
        assertTrue(result.getBody().containsKey("error"));
    }

    @Test
    @DisplayName("Test validateConfiguration - Google Provider")
    void validateConfiguration_GoogleProvider() {
        // Arrange
        validationRequest.setProvider("google");
        SsoValidationResponse response = SsoValidationResponse.builder()
            .provider("google")
            .build();
        
        when(googleSsoAuthenticationService.validateSsoConfiguration(any(SsoValidationRequest.class)))
            .thenReturn(response);

        // Act
        ResponseEntity<SsoValidationResponse> result = controller.validateConfiguration(validationRequest);

        // Assert
        assertEquals(HttpStatus.OK, result.getStatusCode());
        assertNotNull(result.getBody());
        assertTrue(result.getBody().isValid());
        verify(googleSsoAuthenticationService).validateSsoConfiguration(any(SsoValidationRequest.class));
        verify(microsoftSsoAuthenticationService, never()).validateSsoConfiguration(any());
    }

    @Test
    @DisplayName("Test validateConfiguration - Unsupported Provider")
    void validateConfiguration_UnsupportedProvider() {
        // Arrange
        validationRequest.setProvider("unsupported");

        // Act
        ResponseEntity<SsoValidationResponse> result = controller.validateConfiguration(validationRequest);

        // Assert
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, result.getStatusCode());
        assertNotNull(result.getBody());
        assertFalse(result.getBody().isValid());
        verify(microsoftSsoAuthenticationService, never()).validateSsoConfiguration(any());
    }
}

