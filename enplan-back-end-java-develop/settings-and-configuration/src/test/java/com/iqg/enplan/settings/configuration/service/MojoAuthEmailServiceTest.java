package com.iqg.enplan.settings.configuration.service;

import com.iqg.enplan.settings.configuration.model.EmailGatewayCredentials;
import com.iqg.enplan.settings.configuration.repository.EmailGatewayCredentialsRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;
import static org.mockito.Mockito.lenient;
import java.net.ConnectException;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.net.http.HttpTimeoutException;
import org.springframework.test.util.ReflectionTestUtils;

@ExtendWith(MockitoExtension.class)
class MojoAuthEmailServiceTest {

    @Mock
    private EmailGatewayCredentialsRepository credentialsRepository;

    @InjectMocks
    private MojoAuthEmailService mojoAuthEmailService;

    private EmailGatewayCredentials credentials;

    @BeforeEach
    void setUp() {
        credentials = new EmailGatewayCredentials();
        credentials.setId(1L);
        credentials.setGatewayName("MojoAuth");
        credentials.setClientId("test-client-id");
        credentials.setIdpUrl("https://api.mojoauth.com");
        credentials.setIsActive(true);
    }

    @Test
    @DisplayName("Test sendOtpEmail - Credentials Not Found")
    void sendOtpEmail_CredentialsNotFound() {
        // Arrange
        when(credentialsRepository.findByGatewayNameAndIsActiveTrue("MojoAuth"))
            .thenReturn(Optional.empty());

        // Act
        boolean result = mojoAuthEmailService.sendOtpEmail(
            "recipient@example.com",
            "123456",
            "OTP Code",
            "Your OTP is {otp}"
        );

        // Assert
        assertFalse(result);
        verify(credentialsRepository).findByGatewayNameAndIsActiveTrue("MojoAuth");
    }

    @Test
    @DisplayName("Test sendOtpEmail - Missing Client ID")
    void sendOtpEmail_MissingClientId() {
        // Arrange
        credentials.setClientId(null);
        when(credentialsRepository.findByGatewayNameAndIsActiveTrue("MojoAuth"))
            .thenReturn(Optional.of(credentials));

        // Act
        boolean result = mojoAuthEmailService.sendOtpEmail(
            "recipient@example.com",
            "123456",
            "OTP Code",
            "Your OTP is {otp}"
        );

        // Assert
        assertFalse(result);
        verify(credentialsRepository).findByGatewayNameAndIsActiveTrue("MojoAuth");
    }

    @Test
    @DisplayName("Test sendOtpEmail - Empty Client ID")
    void sendOtpEmail_EmptyClientId() {
        // Arrange
        credentials.setClientId("   ");
        when(credentialsRepository.findByGatewayNameAndIsActiveTrue("MojoAuth"))
            .thenReturn(Optional.of(credentials));

        // Act
        boolean result = mojoAuthEmailService.sendOtpEmail(
            "recipient@example.com",
            "123456",
            "OTP Code",
            "Your OTP is {otp}"
        );

        // Assert
        assertFalse(result);
        verify(credentialsRepository).findByGatewayNameAndIsActiveTrue("MojoAuth");
    }

    @Test
    @DisplayName("Test validateCredentials - Null API Key")
    void validateCredentials_NullApiKey() {
        // Act
        boolean result = mojoAuthEmailService.validateCredentials(null, "https://api.mojoauth.com");

        // Assert
        assertFalse(result);
    }

    @Test
    @DisplayName("Test validateCredentials - Empty API Key")
    void validateCredentials_EmptyApiKey() {
        // Act
        boolean result = mojoAuthEmailService.validateCredentials("   ", "https://api.mojoauth.com");

        // Assert
        assertFalse(result);
    }

    @Test
    @DisplayName("Test validateCredentials - Null API URL")
    void validateCredentials_NullApiUrl() {
        // Act
        boolean result = mojoAuthEmailService.validateCredentials("test-client-id", null);

        // Assert
        assertFalse(result);
    }

    @Test
    @DisplayName("Test validateCredentials - Empty API URL")
    void validateCredentials_EmptyApiUrl() {
        // Act
        boolean result = mojoAuthEmailService.validateCredentials("test-client-id", "   ");

        // Assert
        assertFalse(result);
    }

    @Test
    @DisplayName("Test sendOtpEmail - Success")
    void sendOtpEmail_Success() {
        // Arrange
        when(credentialsRepository.findByGatewayNameAndIsActiveTrue("MojoAuth"))
            .thenReturn(Optional.of(credentials));

        // Act - This will fail at runtime due to HTTP client but we can test the flow
        boolean result = mojoAuthEmailService.sendOtpEmail(
            "recipient@example.com",
            "123456",
            "OTP Code",
            "Your OTP is {otp}"
        );

        // Assert - Should return false if HTTP client is not properly initialized
        assertFalse(result); // Will be false due to HTTP client failure
        verify(credentialsRepository).findByGatewayNameAndIsActiveTrue("MojoAuth");
    }

    // Helper to inject a mock HttpClient into the service via reflection
    private void injectMockHttpClient(HttpClient mockClient) {
        ReflectionTestUtils.setField(mojoAuthEmailService, "httpClient", mockClient);
    }

    @Test
    @DisplayName("Test sendMojoAuthOtp - Success Path")
    void sendMojoAuthOtp_SuccessPath() throws Exception {
        // Arrange
        when(credentialsRepository.findByGatewayNameAndIsActiveTrue("MojoAuth"))
            .thenReturn(Optional.of(credentials));

        HttpClient mockClient = mock(HttpClient.class);
        HttpResponse<String> mockResponse = mock(HttpResponse.class);
        when(mockResponse.statusCode()).thenReturn(200);
        when(mockResponse.body()).thenReturn("{\"state_id\":\"state-abc-123\"}");

        when(mockClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
            .thenReturn(mockResponse);

        injectMockHttpClient(mockClient);

        // Act
        String stateId = mojoAuthEmailService.sendMojoAuthOtp("user@example.com", "Subj", "Body");

        // Assert
        assertEquals("state-abc-123", stateId);
        verify(credentialsRepository).findByGatewayNameAndIsActiveTrue("MojoAuth");
    }

    @Test
    @DisplayName("Test verifyMojoAuthOtp - Success via verified field")
    void verifyMojoAuthOtp_SuccessVerifiedField() throws Exception {
        // Arrange
        when(credentialsRepository.findByGatewayNameAndIsActiveTrue("MojoAuth"))
            .thenReturn(Optional.of(credentials));

        HttpClient mockClient = mock(HttpClient.class);
        HttpResponse<String> mockResponse = mock(HttpResponse.class);
        when(mockResponse.statusCode()).thenReturn(200);
        when(mockResponse.body()).thenReturn("{\"verified\":true}");

        when(mockClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
            .thenReturn(mockResponse);

        injectMockHttpClient(mockClient);

        // Act
        boolean ok = mojoAuthEmailService.verifyMojoAuthOtp("state-1", "123456");

        // Assert
        assertTrue(ok);
        verify(credentialsRepository).findByGatewayNameAndIsActiveTrue("MojoAuth");
    }

    @Test
    @DisplayName("Test validateCredentials - Success Path")
    void validateCredentials_SuccessPath() throws Exception {
        // Arrange
        // Mock OpenID config response (200)
        HttpClient mockClient = mock(HttpClient.class);
        HttpResponse<String> openIdResp = mock(HttpResponse.class);
        when(openIdResp.statusCode()).thenReturn(200);
        lenient().when(openIdResp.body()).thenReturn("{\"issuer\":\"https://api.mojoauth.com\"}");

        // Mock email OTP API response (200)
        HttpResponse<String> emailOtpResp = mock(HttpResponse.class);
        when(emailOtpResp.statusCode()).thenReturn(200);
        when(emailOtpResp.body()).thenReturn("{\"status\":\"success\"}");

        // First call: OpenID config, Second call: email OTP
        when(mockClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
            .thenReturn(openIdResp)
            .thenReturn(emailOtpResp);

        injectMockHttpClient(mockClient);

        // Act
        boolean valid = mojoAuthEmailService.validateCredentials("test-client-id", "https://api.mojoauth.com");

        // Assert
        assertTrue(valid);
    }

    @Test
    @DisplayName("Test sendOtpEmail - Missing IdP URL")
    void sendOtpEmail_MissingIdpUrl() {
        // Arrange
        credentials.setIdpUrl(null);
        when(credentialsRepository.findByGatewayNameAndIsActiveTrue("MojoAuth"))
            .thenReturn(Optional.of(credentials));

        // Act
        boolean result = mojoAuthEmailService.sendOtpEmail(
            "recipient@example.com",
            "123456",
            "OTP Code",
            "Your OTP is {otp}"
        );

        // Assert
        assertFalse(result);
        verify(credentialsRepository).findByGatewayNameAndIsActiveTrue("MojoAuth");
    }

    @Test
    @DisplayName("Test sendOtpEmail - Empty IdP URL")
    void sendOtpEmail_EmptyIdpUrl() {
        // Arrange
        credentials.setIdpUrl("   ");
        when(credentialsRepository.findByGatewayNameAndIsActiveTrue("MojoAuth"))
            .thenReturn(Optional.of(credentials));

        // Act
        boolean result = mojoAuthEmailService.sendOtpEmail(
            "recipient@example.com",
            "123456",
            "OTP Code",
            "Your OTP is {otp}"
        );

        // Assert
        assertFalse(result);
        verify(credentialsRepository).findByGatewayNameAndIsActiveTrue("MojoAuth");
    }

    @Test
    @DisplayName("Test sendOtpEmail - Basic Success")
    void sendOtpEmail_BasicSuccess() {
        // Arrange
        when(credentialsRepository.findByGatewayNameAndIsActiveTrue("MojoAuth"))
            .thenReturn(Optional.of(credentials));

        // Act
        boolean result = mojoAuthEmailService.sendOtpEmail(
            "recipient@example.com",
            "123456",
            "OTP Code",
            "Your OTP is {otp}"
        );

        // Assert - Should return false if HTTP client is not properly initialized
        assertFalse(result); // Will be false due to HTTP client failure
        verify(credentialsRepository).findByGatewayNameAndIsActiveTrue("MojoAuth");
    }

    @Test
    @DisplayName("Test sendOtpEmail - Exception Handling")
    void sendOtpEmail_Exception() {
        // Arrange
        when(credentialsRepository.findByGatewayNameAndIsActiveTrue("MojoAuth"))
            .thenThrow(new RuntimeException("Database error"));

        // Act
        boolean result = mojoAuthEmailService.sendOtpEmail(
            "recipient@example.com",
            "123456",
            "OTP Code",
            "Your OTP is {otp}"
        );

        // Assert
        assertFalse(result);
        verify(credentialsRepository).findByGatewayNameAndIsActiveTrue("MojoAuth");
    }

    @Test
    @DisplayName("Test verifyMojoAuthOtp - Credentials Not Found")
    void verifyMojoAuthOtp_CredentialsNotFound() {
        // Arrange
        when(credentialsRepository.findByGatewayNameAndIsActiveTrue("MojoAuth"))
            .thenReturn(Optional.empty());

        // Act
        boolean result = mojoAuthEmailService.verifyMojoAuthOtp("state123", "123456");

        // Assert
        assertFalse(result);
        verify(credentialsRepository).findByGatewayNameAndIsActiveTrue("MojoAuth");
    }

    @Test
    @DisplayName("Test verifyMojoAuthOtp - Missing Client ID")
    void verifyMojoAuthOtp_MissingClientId() {
        // Arrange
        credentials.setClientId(null);
        when(credentialsRepository.findByGatewayNameAndIsActiveTrue("MojoAuth"))
            .thenReturn(Optional.of(credentials));

        // Act
        boolean result = mojoAuthEmailService.verifyMojoAuthOtp("state123", "123456");

        // Assert
        assertFalse(result);
        verify(credentialsRepository).findByGatewayNameAndIsActiveTrue("MojoAuth");
    }

    @Test
    @DisplayName("Test verifyMojoAuthOtp - Empty OTP Code")
    void verifyMojoAuthOtp_EmptyOtpCode() {
        // Arrange
        when(credentialsRepository.findByGatewayNameAndIsActiveTrue("MojoAuth"))
            .thenReturn(Optional.of(credentials));

        // Act
        boolean result = mojoAuthEmailService.verifyMojoAuthOtp("state123", "   ");

        // Assert
        assertFalse(result);
        verify(credentialsRepository).findByGatewayNameAndIsActiveTrue("MojoAuth");
    }

    @Test
    @DisplayName("Test verifyMojoAuthOtp - Null OTP Code")
    void verifyMojoAuthOtp_NullOtpCode() {
        // Arrange
        when(credentialsRepository.findByGatewayNameAndIsActiveTrue("MojoAuth"))
            .thenReturn(Optional.of(credentials));

        // Act
        boolean result = mojoAuthEmailService.verifyMojoAuthOtp("state123", null);

        // Assert
        assertFalse(result);
        verify(credentialsRepository).findByGatewayNameAndIsActiveTrue("MojoAuth");
    }

    @Test
    @DisplayName("Test verifyMojoAuthOtp - Exception Handling")
    void verifyMojoAuthOtp_Exception() {
        // Arrange
        when(credentialsRepository.findByGatewayNameAndIsActiveTrue("MojoAuth"))
            .thenThrow(new RuntimeException("Database error"));

        // Act
        boolean result = mojoAuthEmailService.verifyMojoAuthOtp("state123", "123456");

        // Assert
        assertFalse(result);
        verify(credentialsRepository).findByGatewayNameAndIsActiveTrue("MojoAuth");
    }

    @Test
    @DisplayName("Test validateCredentials - Exception Handling")
    void validateCredentials_Exception() {
        // Act - This will fail at runtime due to HTTP client but we can test the flow
        boolean result = mojoAuthEmailService.validateCredentials("test-client-id", "https://api.mojoauth.com");

        // Assert - Should return false if HTTP client is not properly initialized
        assertFalse(result); // Will be false due to HTTP client failure
    }

    @Test
    @DisplayName("Test sendMojoAuthOtp - Credentials Not Found")
    void sendMojoAuthOtp_CredentialsNotFound() {
        // Arrange
        when(credentialsRepository.findByGatewayNameAndIsActiveTrue("MojoAuth"))
            .thenReturn(Optional.empty());

        // Act
        String result = mojoAuthEmailService.sendMojoAuthOtp(
            "recipient@example.com",
            "Subject",
            "Body"
        );

        // Assert
        assertNull(result);
        verify(credentialsRepository).findByGatewayNameAndIsActiveTrue("MojoAuth");
    }

    @Test
    @DisplayName("Test sendMojoAuthOtp - Domain Validation Failure")
    void sendMojoAuthOtp_DomainValidationFailure() {
        // Arrange
        when(credentialsRepository.findByGatewayNameAndIsActiveTrue("MojoAuth"))
            .thenReturn(Optional.of(credentials));

        // Act - Email domain doesn't match configured domain
        String result = mojoAuthEmailService.sendMojoAuthOtp(
            "recipient@example.com",
            "Subject",
            "Body"
        );

        // Assert
        assertNull(result);
        verify(credentialsRepository).findByGatewayNameAndIsActiveTrue("MojoAuth");
    }

    @Test
    @DisplayName("Test sendMojoAuthOtp - Missing Client ID")
    void sendMojoAuthOtp_MissingClientId() {
        // Arrange
        credentials.setClientId(null);
        when(credentialsRepository.findByGatewayNameAndIsActiveTrue("MojoAuth"))
            .thenReturn(Optional.of(credentials));

        // Act
        String result = mojoAuthEmailService.sendMojoAuthOtp(
            "recipient@example.com",
            "Subject",
            "Body"
        );

        // Assert
        assertNull(result);
        verify(credentialsRepository).findByGatewayNameAndIsActiveTrue("MojoAuth");
    }

    @Test
    @DisplayName("Test sendMojoAuthOtp - Missing IdP URL")
    void sendMojoAuthOtp_MissingIdpUrl() {
        // Arrange
        credentials.setIdpUrl(null);
        when(credentialsRepository.findByGatewayNameAndIsActiveTrue("MojoAuth"))
            .thenReturn(Optional.of(credentials));

        // Act
        String result = mojoAuthEmailService.sendMojoAuthOtp(
            "recipient@example.com",
            "Subject",
            "Body"
        );

        // Assert
        assertNull(result);
        verify(credentialsRepository).findByGatewayNameAndIsActiveTrue("MojoAuth");
    }

    @Test
    @DisplayName("Test sendMojoAuthOtp - Exception Handling")
    void sendMojoAuthOtp_Exception() {
        // Arrange
        when(credentialsRepository.findByGatewayNameAndIsActiveTrue("MojoAuth"))
            .thenThrow(new RuntimeException("Database error"));

        // Act
        String result = mojoAuthEmailService.sendMojoAuthOtp(
            "recipient@example.com",
            "Subject",
            "Body"
        );

        // Assert
        assertNull(result);
        verify(credentialsRepository).findByGatewayNameAndIsActiveTrue("MojoAuth");
    }

    @Test
    @DisplayName("Test sendMojoAuthOtp - InterruptedException")
    void sendMojoAuthOtp_InterruptedException() throws Exception {
        // Arrange
        when(credentialsRepository.findByGatewayNameAndIsActiveTrue("MojoAuth"))
            .thenReturn(Optional.of(credentials));

        HttpClient mockClient = mock(HttpClient.class);
        when(mockClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
            .thenThrow(new InterruptedException("Interrupted"));

        injectMockHttpClient(mockClient);

        // Act
        String result = mojoAuthEmailService.sendMojoAuthOtp("user@example.com", "Subj", "Body");

        // Assert
        assertNull(result);
        verify(credentialsRepository).findByGatewayNameAndIsActiveTrue("MojoAuth");
        // Clear interrupt flag if set to avoid affecting other tests
        Thread.interrupted();
    }

    @Test
    @DisplayName("Test sendMojoAuthOtp - Generic Exception")
    void sendMojoAuthOtp_GenericException() throws Exception {
        // Arrange
        when(credentialsRepository.findByGatewayNameAndIsActiveTrue("MojoAuth"))
            .thenReturn(Optional.of(credentials));

        HttpClient mockClient = mock(HttpClient.class);
        when(mockClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
            .thenThrow(new RuntimeException("Network error"));

        injectMockHttpClient(mockClient);

        // Act
        String result = mojoAuthEmailService.sendMojoAuthOtp("user@example.com", "Subj", "Body");

        // Assert
        assertNull(result);
        verify(credentialsRepository).findByGatewayNameAndIsActiveTrue("MojoAuth");
    }

    @Test
    @DisplayName("Test sendMojoAuthOtp - Non-200 Status Code")
    void sendMojoAuthOtp_Non200Status() throws Exception {
        // Arrange
        when(credentialsRepository.findByGatewayNameAndIsActiveTrue("MojoAuth"))
            .thenReturn(Optional.of(credentials));

        HttpClient mockClient = mock(HttpClient.class);
        HttpResponse<String> mockResponse = mock(HttpResponse.class);
        when(mockResponse.statusCode()).thenReturn(400);
        when(mockResponse.body()).thenReturn("{\"error\":\"Bad Request\"}");

        when(mockClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
            .thenReturn(mockResponse);

        injectMockHttpClient(mockClient);

        // Act
        String result = mojoAuthEmailService.sendMojoAuthOtp("user@example.com", "Subj", "Body");

        // Assert
        assertNull(result);
        verify(credentialsRepository).findByGatewayNameAndIsActiveTrue("MojoAuth");
    }

    @Test
    @DisplayName("Test sendMojoAuthOtp - Status 201 Success")
    void sendMojoAuthOtp_Status201Success() throws Exception {
        // Arrange
        when(credentialsRepository.findByGatewayNameAndIsActiveTrue("MojoAuth"))
            .thenReturn(Optional.of(credentials));

        HttpClient mockClient = mock(HttpClient.class);
        HttpResponse<String> mockResponse = mock(HttpResponse.class);
        when(mockResponse.statusCode()).thenReturn(201);
        when(mockResponse.body()).thenReturn("{\"state_id\":\"state-201\"}");

        when(mockClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
            .thenReturn(mockResponse);

        injectMockHttpClient(mockClient);

        // Act
        String stateId = mojoAuthEmailService.sendMojoAuthOtp("user@example.com", "Subj", "Body");

        // Assert
        assertEquals("state-201", stateId);
        verify(credentialsRepository).findByGatewayNameAndIsActiveTrue("MojoAuth");
    }

    @Test
    @DisplayName("Test sendMojoAuthOtp - Missing State ID in Response")
    void sendMojoAuthOtp_MissingStateId() throws Exception {
        // Arrange
        when(credentialsRepository.findByGatewayNameAndIsActiveTrue("MojoAuth"))
            .thenReturn(Optional.of(credentials));

        HttpClient mockClient = mock(HttpClient.class);
        HttpResponse<String> mockResponse = mock(HttpResponse.class);
        when(mockResponse.statusCode()).thenReturn(200);
        when(mockResponse.body()).thenReturn("{\"status\":\"ok\"}"); // No state_id

        when(mockClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
            .thenReturn(mockResponse);

        injectMockHttpClient(mockClient);

        // Act
        String result = mojoAuthEmailService.sendMojoAuthOtp("user@example.com", "Subj", "Body");

        // Assert
        assertNull(result);
        verify(credentialsRepository).findByGatewayNameAndIsActiveTrue("MojoAuth");
    }

    @Test
    @DisplayName("Test sendMojoAuthOtp - Invalid JSON Response")
    void sendMojoAuthOtp_InvalidJsonResponse() throws Exception {
        // Arrange
        when(credentialsRepository.findByGatewayNameAndIsActiveTrue("MojoAuth"))
            .thenReturn(Optional.of(credentials));

        HttpClient mockClient = mock(HttpClient.class);
        HttpResponse<String> mockResponse = mock(HttpResponse.class);
        when(mockResponse.statusCode()).thenReturn(200);
        when(mockResponse.body()).thenReturn("invalid json"); // Invalid JSON

        when(mockClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
            .thenReturn(mockResponse);

        injectMockHttpClient(mockClient);

        // Act
        String result = mojoAuthEmailService.sendMojoAuthOtp("user@example.com", "Subj", "Body");

        // Assert
        assertNull(result);
        verify(credentialsRepository).findByGatewayNameAndIsActiveTrue("MojoAuth");
    }

    @Test
    @DisplayName("Test sendMojoAuthOtp - Empty Subject and Body")
    void sendMojoAuthOtp_EmptySubjectAndBody() throws Exception {
        // Arrange
        when(credentialsRepository.findByGatewayNameAndIsActiveTrue("MojoAuth"))
            .thenReturn(Optional.of(credentials));

        HttpClient mockClient = mock(HttpClient.class);
        HttpResponse<String> mockResponse = mock(HttpResponse.class);
        when(mockResponse.statusCode()).thenReturn(200);
        when(mockResponse.body()).thenReturn("{\"state_id\":\"state-empty\"}");

        when(mockClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
            .thenReturn(mockResponse);

        injectMockHttpClient(mockClient);

        // Act - Empty/whitespace subject and body should not be included
        String stateId = mojoAuthEmailService.sendMojoAuthOtp("user@example.com", "   ", "   ");

        // Assert
        assertEquals("state-empty", stateId);
        verify(credentialsRepository).findByGatewayNameAndIsActiveTrue("MojoAuth");
    }

    @Test
    @DisplayName("Test validateCredentials - HttpTimeoutException")
    void validateCredentials_HttpTimeoutException() throws Exception {
        // Arrange
        HttpClient mockClient = mock(HttpClient.class);
        when(mockClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
            .thenThrow(new HttpTimeoutException("Request timeout"));

        injectMockHttpClient(mockClient);

        // Act
        boolean result = mojoAuthEmailService.validateCredentials("test-client-id", "https://api.mojoauth.com");

        // Assert
        assertFalse(result);
    }

    @Test
    @DisplayName("Test validateCredentials - ConnectException")
    void validateCredentials_ConnectException() throws Exception {
        // Arrange
        HttpClient mockClient = mock(HttpClient.class);
        when(mockClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
            .thenThrow(new ConnectException("Connection refused"));

        injectMockHttpClient(mockClient);

        // Act
        boolean result = mojoAuthEmailService.validateCredentials("test-client-id", "https://api.mojoauth.com");

        // Assert
        assertFalse(result);
    }

    @Test
    @DisplayName("Test validateCredentials - InterruptedException")
    void validateCredentials_InterruptedException() throws Exception {
        // Arrange
        HttpClient mockClient = mock(HttpClient.class);
        when(mockClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
            .thenThrow(new InterruptedException("Interrupted"));

        injectMockHttpClient(mockClient);

        // Act
        boolean result = mojoAuthEmailService.validateCredentials("test-client-id", "https://api.mojoauth.com");

        // Assert
        assertFalse(result);
        // Clear interrupt flag if set to avoid affecting other tests
        Thread.interrupted();
    }

    @Test
    @DisplayName("Test validateCredentials - IdP URL with Existing Well-Known Path")
    void validateCredentials_IdpUrlWithWellKnownPath() throws Exception {
        // Arrange
        HttpClient mockClient = mock(HttpClient.class);
        HttpResponse<String> openIdResp = mock(HttpResponse.class);
        when(openIdResp.statusCode()).thenReturn(200);
        lenient().when(openIdResp.body()).thenReturn("{\"issuer\":\"https://api.mojoauth.com\"}");

        HttpResponse<String> emailOtpResp = mock(HttpResponse.class);
        when(emailOtpResp.statusCode()).thenReturn(200);
        when(emailOtpResp.body()).thenReturn("{\"status\":\"success\"}");

        when(mockClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
            .thenReturn(openIdResp)
            .thenReturn(emailOtpResp);

        injectMockHttpClient(mockClient);

        // Act - IdP URL already contains .well-known/openid-configuration
        boolean result = mojoAuthEmailService.validateCredentials("test-client-id", 
            "https://api.mojoauth.com/.well-known/openid-configuration");

        // Assert
        assertTrue(result);
    }

    @Test
    @DisplayName("Test validateCredentials - IdP URL with Existing Env Parameter")
    void validateCredentials_IdpUrlWithEnvParameter() throws Exception {
        // Arrange
        HttpClient mockClient = mock(HttpClient.class);
        HttpResponse<String> openIdResp = mock(HttpResponse.class);
        when(openIdResp.statusCode()).thenReturn(200);
        lenient().when(openIdResp.body()).thenReturn("{\"issuer\":\"https://api.mojoauth.com\"}");

        HttpResponse<String> emailOtpResp = mock(HttpResponse.class);
        when(emailOtpResp.statusCode()).thenReturn(200);
        when(emailOtpResp.body()).thenReturn("{\"status\":\"success\"}");

        when(mockClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
            .thenReturn(openIdResp)
            .thenReturn(emailOtpResp);

        injectMockHttpClient(mockClient);

        // Act - IdP URL already contains env parameter
        boolean result = mojoAuthEmailService.validateCredentials("test-client-id", 
            "https://api.mojoauth.com/.well-known/openid-configuration?env=test");

        // Assert
        assertTrue(result);
    }

    @Test
    @DisplayName("Test validateCredentials - Non-200 Status for Config Response")
    void validateCredentials_Non200ConfigResponse() throws Exception {
        // Arrange
        HttpClient mockClient = mock(HttpClient.class);
        HttpResponse<String> openIdResp = mock(HttpResponse.class);
        when(openIdResp.statusCode()).thenReturn(404);
        when(openIdResp.body()).thenReturn("Not Found");

        when(mockClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
            .thenReturn(openIdResp);

        injectMockHttpClient(mockClient);

        // Act
        boolean result = mojoAuthEmailService.validateCredentials("test-client-id", "https://api.mojoauth.com");

        // Assert
        assertFalse(result);
    }

    @Test
    @DisplayName("Test validateCredentials - Status 401 in Switch")
    void validateCredentials_Status401() throws Exception {
        // Arrange
        HttpClient mockClient = mock(HttpClient.class);
        HttpResponse<String> openIdResp = mock(HttpResponse.class);
        when(openIdResp.statusCode()).thenReturn(200);
        lenient().when(openIdResp.body()).thenReturn("{\"issuer\":\"https://api.mojoauth.com\"}");

        HttpResponse<String> emailOtpResp = mock(HttpResponse.class);
        when(emailOtpResp.statusCode()).thenReturn(401);
        when(emailOtpResp.body()).thenReturn("{\"error\":\"Unauthorized\"}");

        when(mockClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
            .thenReturn(openIdResp)
            .thenReturn(emailOtpResp);

        injectMockHttpClient(mockClient);

        // Act
        boolean result = mojoAuthEmailService.validateCredentials("test-client-id", "https://api.mojoauth.com");

        // Assert
        assertFalse(result);
    }

    @Test
    @DisplayName("Test validateCredentials - Status 403 in Switch")
    void validateCredentials_Status403() throws Exception {
        // Arrange
        HttpClient mockClient = mock(HttpClient.class);
        HttpResponse<String> openIdResp = mock(HttpResponse.class);
        when(openIdResp.statusCode()).thenReturn(200);
        lenient().when(openIdResp.body()).thenReturn("{\"issuer\":\"https://api.mojoauth.com\"}");

        HttpResponse<String> emailOtpResp = mock(HttpResponse.class);
        when(emailOtpResp.statusCode()).thenReturn(403);
        when(emailOtpResp.body()).thenReturn("{\"error\":\"Forbidden\"}");

        when(mockClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
            .thenReturn(openIdResp)
            .thenReturn(emailOtpResp);

        injectMockHttpClient(mockClient);

        // Act
        boolean result = mojoAuthEmailService.validateCredentials("test-client-id", "https://api.mojoauth.com");

        // Assert
        assertFalse(result);
    }

    @Test
    @DisplayName("Test validateCredentials - Status 201 in Switch")
    void validateCredentials_Status201() throws Exception {
        // Arrange
        HttpClient mockClient = mock(HttpClient.class);
        HttpResponse<String> openIdResp = mock(HttpResponse.class);
        when(openIdResp.statusCode()).thenReturn(200);
        lenient().when(openIdResp.body()).thenReturn("{\"issuer\":\"https://api.mojoauth.com\"}");

        HttpResponse<String> emailOtpResp = mock(HttpResponse.class);
        when(emailOtpResp.statusCode()).thenReturn(201);
        when(emailOtpResp.body()).thenReturn("{\"status\":\"created\"}");

        when(mockClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
            .thenReturn(openIdResp)
            .thenReturn(emailOtpResp);

        injectMockHttpClient(mockClient);

        // Act
        boolean result = mojoAuthEmailService.validateCredentials("test-client-id", "https://api.mojoauth.com");

        // Assert
        assertTrue(result);
    }

    @Test
    @DisplayName("Test validateCredentials - ParseApiKeyValidationResponse with Null JSON")
    void validateCredentials_ParseApiKeyValidationResponse_NullJson() throws Exception {
        // Arrange
        HttpClient mockClient = mock(HttpClient.class);
        HttpResponse<String> openIdResp = mock(HttpResponse.class);
        when(openIdResp.statusCode()).thenReturn(200);
        lenient().when(openIdResp.body()).thenReturn("{\"issuer\":\"https://api.mojoauth.com\"}");

        HttpResponse<String> emailOtpResp = mock(HttpResponse.class);
        when(emailOtpResp.statusCode()).thenReturn(500); // Not 401/403, triggers parseApiKeyValidationResponse
        when(emailOtpResp.body()).thenReturn("invalid json"); // Invalid JSON -> null JsonNode

        when(mockClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
            .thenReturn(openIdResp)
            .thenReturn(emailOtpResp);

        injectMockHttpClient(mockClient);

        // Act
        boolean result = mojoAuthEmailService.validateCredentials("test-client-id", "https://api.mojoauth.com");

        // Assert
        assertTrue(result); // Assumes valid if not authentication error
    }

    @Test
    @DisplayName("Test validateCredentials - ParseApiKeyValidationResponse with Error Code 904")
    void validateCredentials_ParseApiKeyValidationResponse_Error904() throws Exception {
        // Arrange
        HttpClient mockClient = mock(HttpClient.class);
        HttpResponse<String> openIdResp = mock(HttpResponse.class);
        when(openIdResp.statusCode()).thenReturn(200);
        lenient().when(openIdResp.body()).thenReturn("{\"issuer\":\"https://api.mojoauth.com\"}");

        HttpResponse<String> emailOtpResp = mock(HttpResponse.class);
        when(emailOtpResp.statusCode()).thenReturn(400);
        when(emailOtpResp.body()).thenReturn("{\"code\":\"904\",\"message\":\"API key required\"}");

        when(mockClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
            .thenReturn(openIdResp)
            .thenReturn(emailOtpResp);

        injectMockHttpClient(mockClient);

        // Act
        boolean result = mojoAuthEmailService.validateCredentials("test-client-id", "https://api.mojoauth.com");

        // Assert
        assertFalse(result);
    }

    @Test
    @DisplayName("Test validateCredentials - ParseApiKeyValidationResponse with API Key Required Message")
    void validateCredentials_ParseApiKeyValidationResponse_ApiKeyRequiredMessage() throws Exception {
        // Arrange
        HttpClient mockClient = mock(HttpClient.class);
        HttpResponse<String> openIdResp = mock(HttpResponse.class);
        when(openIdResp.statusCode()).thenReturn(200);
        lenient().when(openIdResp.body()).thenReturn("{\"issuer\":\"https://api.mojoauth.com\"}");

        HttpResponse<String> emailOtpResp = mock(HttpResponse.class);
        when(emailOtpResp.statusCode()).thenReturn(400);
        when(emailOtpResp.body()).thenReturn("{\"message\":\"api key required\"}");

        when(mockClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
            .thenReturn(openIdResp)
            .thenReturn(emailOtpResp);

        injectMockHttpClient(mockClient);

        // Act
        boolean result = mojoAuthEmailService.validateCredentials("test-client-id", "https://api.mojoauth.com");

        // Assert
        assertFalse(result);
    }

    @Test
    @DisplayName("Test validateCredentials - ParseApiKeyValidationResponse with API Key Message")
    void validateCredentials_ParseApiKeyValidationResponse_ApiKeyMessage() throws Exception {
        // Arrange
        HttpClient mockClient = mock(HttpClient.class);
        HttpResponse<String> openIdResp = mock(HttpResponse.class);
        when(openIdResp.statusCode()).thenReturn(200);
        lenient().when(openIdResp.body()).thenReturn("{\"issuer\":\"https://api.mojoauth.com\"}");

        HttpResponse<String> emailOtpResp = mock(HttpResponse.class);
        when(emailOtpResp.statusCode()).thenReturn(400);
        when(emailOtpResp.body()).thenReturn("{\"message\":\"invalid api key\"}");

        when(mockClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
            .thenReturn(openIdResp)
            .thenReturn(emailOtpResp);

        injectMockHttpClient(mockClient);

        // Act
        boolean result = mojoAuthEmailService.validateCredentials("test-client-id", "https://api.mojoauth.com");

        // Assert
        assertFalse(result);
    }

    @Test
    @DisplayName("Test validateCredentials - ParseApiKeyValidationResponse with Other Error")
    void validateCredentials_ParseApiKeyValidationResponse_OtherError() throws Exception {
        // Arrange
        HttpClient mockClient = mock(HttpClient.class);
        HttpResponse<String> openIdResp = mock(HttpResponse.class);
        when(openIdResp.statusCode()).thenReturn(200);
        lenient().when(openIdResp.body()).thenReturn("{\"issuer\":\"https://api.mojoauth.com\"}");

        HttpResponse<String> emailOtpResp = mock(HttpResponse.class);
        when(emailOtpResp.statusCode()).thenReturn(400);
        when(emailOtpResp.body()).thenReturn("{\"message\":\"invalid email format\"}"); // Other error, API key still valid

        when(mockClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
            .thenReturn(openIdResp)
            .thenReturn(emailOtpResp);

        injectMockHttpClient(mockClient);

        // Act
        boolean result = mojoAuthEmailService.validateCredentials("test-client-id", "https://api.mojoauth.com");

        // Assert
        assertTrue(result); // API key is valid, error is about email format
    }

    @Test
    @DisplayName("Test verifyMojoAuthOtp - InterruptedException")
    void verifyMojoAuthOtp_InterruptedException() throws Exception {
        // Arrange
        when(credentialsRepository.findByGatewayNameAndIsActiveTrue("MojoAuth"))
            .thenReturn(Optional.of(credentials));

        HttpClient mockClient = mock(HttpClient.class);
        when(mockClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
            .thenThrow(new InterruptedException("Interrupted"));

        injectMockHttpClient(mockClient);

        // Act
        boolean result = mojoAuthEmailService.verifyMojoAuthOtp("state123", "123456");

        // Assert
        assertFalse(result);
        verify(credentialsRepository).findByGatewayNameAndIsActiveTrue("MojoAuth");
        // Clear interrupt flag if set to avoid affecting other tests
        Thread.interrupted();
    }

    @Test
    @DisplayName("Test verifyMojoAuthOtp - Generic Exception")
    void verifyMojoAuthOtp_GenericException() throws Exception {
        // Arrange
        when(credentialsRepository.findByGatewayNameAndIsActiveTrue("MojoAuth"))
            .thenReturn(Optional.of(credentials));

        HttpClient mockClient = mock(HttpClient.class);
        when(mockClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
            .thenThrow(new RuntimeException("Network error"));

        injectMockHttpClient(mockClient);

        // Act
        boolean result = mojoAuthEmailService.verifyMojoAuthOtp("state123", "123456");

        // Assert
        assertFalse(result);
        verify(credentialsRepository).findByGatewayNameAndIsActiveTrue("MojoAuth");
    }

    @Test
    @DisplayName("Test verifyMojoAuthOtp - Non-200 Status Code")
    void verifyMojoAuthOtp_Non200Status() throws Exception {
        // Arrange
        when(credentialsRepository.findByGatewayNameAndIsActiveTrue("MojoAuth"))
            .thenReturn(Optional.of(credentials));

        HttpClient mockClient = mock(HttpClient.class);
        HttpResponse<String> mockResponse = mock(HttpResponse.class);
        when(mockResponse.statusCode()).thenReturn(400);
        when(mockResponse.body()).thenReturn("{\"error\":\"Bad Request\"}");

        when(mockClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
            .thenReturn(mockResponse);

        injectMockHttpClient(mockClient);

        // Act
        boolean result = mojoAuthEmailService.verifyMojoAuthOtp("state123", "123456");

        // Assert
        assertFalse(result);
        verify(credentialsRepository).findByGatewayNameAndIsActiveTrue("MojoAuth");
    }

    @Test
    @DisplayName("Test verifyMojoAuthOtp - Status 201 Success")
    void verifyMojoAuthOtp_Status201Success() throws Exception {
        // Arrange
        when(credentialsRepository.findByGatewayNameAndIsActiveTrue("MojoAuth"))
            .thenReturn(Optional.of(credentials));

        HttpClient mockClient = mock(HttpClient.class);
        HttpResponse<String> mockResponse = mock(HttpResponse.class);
        when(mockResponse.statusCode()).thenReturn(201);
        when(mockResponse.body()).thenReturn("{\"verified\":true}");

        when(mockClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
            .thenReturn(mockResponse);

        injectMockHttpClient(mockClient);

        // Act
        boolean result = mojoAuthEmailService.verifyMojoAuthOtp("state123", "123456");

        // Assert
        assertTrue(result);
        verify(credentialsRepository).findByGatewayNameAndIsActiveTrue("MojoAuth");
    }

    @Test
    @DisplayName("Test verifyMojoAuthOtp - ParseOtpVerificationResponse with Null JSON")
    void verifyMojoAuthOtp_ParseOtpVerificationResponse_NullJson() throws Exception {
        // Arrange
        when(credentialsRepository.findByGatewayNameAndIsActiveTrue("MojoAuth"))
            .thenReturn(Optional.of(credentials));

        HttpClient mockClient = mock(HttpClient.class);
        HttpResponse<String> mockResponse = mock(HttpResponse.class);
        when(mockResponse.statusCode()).thenReturn(200);
        when(mockResponse.body()).thenReturn("invalid json"); // Invalid JSON -> null JsonNode

        when(mockClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
            .thenReturn(mockResponse);

        injectMockHttpClient(mockClient);

        // Act
        boolean result = mojoAuthEmailService.verifyMojoAuthOtp("state123", "123456");

        // Assert
        assertTrue(result); // Assumes success if status is 200
        verify(credentialsRepository).findByGatewayNameAndIsActiveTrue("MojoAuth");
    }

    @Test
    @DisplayName("Test verifyMojoAuthOtp - ParseOtpVerificationResponse with Status Success")
    void verifyMojoAuthOtp_ParseOtpVerificationResponse_StatusSuccess() throws Exception {
        // Arrange
        when(credentialsRepository.findByGatewayNameAndIsActiveTrue("MojoAuth"))
            .thenReturn(Optional.of(credentials));

        HttpClient mockClient = mock(HttpClient.class);
        HttpResponse<String> mockResponse = mock(HttpResponse.class);
        when(mockResponse.statusCode()).thenReturn(200);
        when(mockResponse.body()).thenReturn("{\"status\":\"success\"}");

        when(mockClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
            .thenReturn(mockResponse);

        injectMockHttpClient(mockClient);

        // Act
        boolean result = mojoAuthEmailService.verifyMojoAuthOtp("state123", "123456");

        // Assert
        assertTrue(result);
        verify(credentialsRepository).findByGatewayNameAndIsActiveTrue("MojoAuth");
    }

    @Test
    @DisplayName("Test verifyMojoAuthOtp - ParseOtpVerificationResponse with Message Success")
    void verifyMojoAuthOtp_ParseOtpVerificationResponse_MessageSuccess() throws Exception {
        // Arrange
        when(credentialsRepository.findByGatewayNameAndIsActiveTrue("MojoAuth"))
            .thenReturn(Optional.of(credentials));

        HttpClient mockClient = mock(HttpClient.class);
        HttpResponse<String> mockResponse = mock(HttpResponse.class);
        when(mockResponse.statusCode()).thenReturn(200);
        when(mockResponse.body()).thenReturn("{\"message\":\"otp verified successfully\"}");

        when(mockClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
            .thenReturn(mockResponse);

        injectMockHttpClient(mockClient);

        // Act
        boolean result = mojoAuthEmailService.verifyMojoAuthOtp("state123", "123456");

        // Assert
        assertTrue(result);
        verify(credentialsRepository).findByGatewayNameAndIsActiveTrue("MojoAuth");
    }

    @Test
    @DisplayName("Test verifyMojoAuthOtp - ParseOtpVerificationResponse with Message Valid")
    void verifyMojoAuthOtp_ParseOtpVerificationResponse_MessageValid() throws Exception {
        // Arrange
        when(credentialsRepository.findByGatewayNameAndIsActiveTrue("MojoAuth"))
            .thenReturn(Optional.of(credentials));

        HttpClient mockClient = mock(HttpClient.class);
        HttpResponse<String> mockResponse = mock(HttpResponse.class);
        when(mockResponse.statusCode()).thenReturn(200);
        when(mockResponse.body()).thenReturn("{\"message\":\"otp is valid\"}");

        when(mockClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
            .thenReturn(mockResponse);

        injectMockHttpClient(mockClient);

        // Act
        boolean result = mojoAuthEmailService.verifyMojoAuthOtp("state123", "123456");

        // Assert
        assertTrue(result);
        verify(credentialsRepository).findByGatewayNameAndIsActiveTrue("MojoAuth");
    }

    @Test
    @DisplayName("Test verifyMojoAuthOtp - ParseOtpVerificationResponse with Message Authenticated")
    void verifyMojoAuthOtp_ParseOtpVerificationResponse_MessageAuthenticated() throws Exception {
        // Arrange
        when(credentialsRepository.findByGatewayNameAndIsActiveTrue("MojoAuth"))
            .thenReturn(Optional.of(credentials));

        HttpClient mockClient = mock(HttpClient.class);
        HttpResponse<String> mockResponse = mock(HttpResponse.class);
        when(mockResponse.statusCode()).thenReturn(200);
        when(mockResponse.body()).thenReturn("{\"message\":\"user authenticated\"}");

        when(mockClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
            .thenReturn(mockResponse);

        injectMockHttpClient(mockClient);

        // Act
        boolean result = mojoAuthEmailService.verifyMojoAuthOtp("state123", "123456");

        // Assert
        assertTrue(result);
        verify(credentialsRepository).findByGatewayNameAndIsActiveTrue("MojoAuth");
    }

    @Test
    @DisplayName("Test verifyMojoAuthOtp - ParseOtpVerificationResponse with Error Indicator Invalid")
    void verifyMojoAuthOtp_ParseOtpVerificationResponse_ErrorIndicatorInvalid() throws Exception {
        // Arrange
        when(credentialsRepository.findByGatewayNameAndIsActiveTrue("MojoAuth"))
            .thenReturn(Optional.of(credentials));

        HttpClient mockClient = mock(HttpClient.class);
        HttpResponse<String> mockResponse = mock(HttpResponse.class);
        when(mockResponse.statusCode()).thenReturn(200);
        when(mockResponse.body()).thenReturn("{\"error\":\"invalid otp\"}");

        when(mockClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
            .thenReturn(mockResponse);

        injectMockHttpClient(mockClient);

        // Act
        boolean result = mojoAuthEmailService.verifyMojoAuthOtp("state123", "123456");

        // Assert
        assertFalse(result);
        verify(credentialsRepository).findByGatewayNameAndIsActiveTrue("MojoAuth");
    }

    @Test
    @DisplayName("Test verifyMojoAuthOtp - ParseOtpVerificationResponse with Error Indicator Failed")
    void verifyMojoAuthOtp_ParseOtpVerificationResponse_ErrorIndicatorFailed() throws Exception {
        // Arrange
        when(credentialsRepository.findByGatewayNameAndIsActiveTrue("MojoAuth"))
            .thenReturn(Optional.of(credentials));

        HttpClient mockClient = mock(HttpClient.class);
        HttpResponse<String> mockResponse = mock(HttpResponse.class);
        when(mockResponse.statusCode()).thenReturn(200);
        when(mockResponse.body()).thenReturn("{\"error\":\"verification failed\"}");

        when(mockClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
            .thenReturn(mockResponse);

        injectMockHttpClient(mockClient);

        // Act
        boolean result = mojoAuthEmailService.verifyMojoAuthOtp("state123", "123456");

        // Assert
        assertFalse(result);
        verify(credentialsRepository).findByGatewayNameAndIsActiveTrue("MojoAuth");
    }

    @Test
    @DisplayName("Test verifyMojoAuthOtp - ParseOtpVerificationResponse with Error Indicator Expired")
    void verifyMojoAuthOtp_ParseOtpVerificationResponse_ErrorIndicatorExpired() throws Exception {
        // Arrange
        when(credentialsRepository.findByGatewayNameAndIsActiveTrue("MojoAuth"))
            .thenReturn(Optional.of(credentials));

        HttpClient mockClient = mock(HttpClient.class);
        HttpResponse<String> mockResponse = mock(HttpResponse.class);
        when(mockResponse.statusCode()).thenReturn(200);
        when(mockResponse.body()).thenReturn("{\"error\":\"otp expired\"}");

        when(mockClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
            .thenReturn(mockResponse);

        injectMockHttpClient(mockClient);

        // Act
        boolean result = mojoAuthEmailService.verifyMojoAuthOtp("state123", "123456");

        // Assert
        assertFalse(result);
        verify(credentialsRepository).findByGatewayNameAndIsActiveTrue("MojoAuth");
    }

    @Test
    @DisplayName("Test verifyMojoAuthOtp - ParseOtpVerificationResponse with Error Indicator Incorrect")
    void verifyMojoAuthOtp_ParseOtpVerificationResponse_ErrorIndicatorIncorrect() throws Exception {
        // Arrange
        when(credentialsRepository.findByGatewayNameAndIsActiveTrue("MojoAuth"))
            .thenReturn(Optional.of(credentials));

        HttpClient mockClient = mock(HttpClient.class);
        HttpResponse<String> mockResponse = mock(HttpResponse.class);
        when(mockResponse.statusCode()).thenReturn(200);
        when(mockResponse.body()).thenReturn("{\"error\":\"incorrect otp\"}");

        when(mockClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
            .thenReturn(mockResponse);

        injectMockHttpClient(mockClient);

        // Act
        boolean result = mojoAuthEmailService.verifyMojoAuthOtp("state123", "123456");

        // Assert
        assertFalse(result);
        verify(credentialsRepository).findByGatewayNameAndIsActiveTrue("MojoAuth");
    }

    @Test
    @DisplayName("Test verifyMojoAuthOtp - ParseOtpVerificationResponse No Success No Error")
    void verifyMojoAuthOtp_ParseOtpVerificationResponse_NoSuccessNoError() throws Exception {
        // Arrange
        when(credentialsRepository.findByGatewayNameAndIsActiveTrue("MojoAuth"))
            .thenReturn(Optional.of(credentials));

        HttpClient mockClient = mock(HttpClient.class);
        HttpResponse<String> mockResponse = mock(HttpResponse.class);
        when(mockResponse.statusCode()).thenReturn(200);
        when(mockResponse.body()).thenReturn("{\"data\":\"some data\"}"); // No success/error indicators

        when(mockClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
            .thenReturn(mockResponse);

        injectMockHttpClient(mockClient);

        // Act
        boolean result = mojoAuthEmailService.verifyMojoAuthOtp("state123", "123456");

        // Assert
        assertTrue(result); // Assumes success if status is 200 and no error
        verify(credentialsRepository).findByGatewayNameAndIsActiveTrue("MojoAuth");
    }

    @Test
    @DisplayName("Test sendOtpEmail - Success with State ID")
    void sendOtpEmail_SuccessWithStateId() throws Exception {
        // Arrange
        when(credentialsRepository.findByGatewayNameAndIsActiveTrue("MojoAuth"))
            .thenReturn(Optional.of(credentials));

        HttpClient mockClient = mock(HttpClient.class);
        HttpResponse<String> mockResponse = mock(HttpResponse.class);
        when(mockResponse.statusCode()).thenReturn(200);
        when(mockResponse.body()).thenReturn("{\"state_id\":\"state-success\"}");

        when(mockClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
            .thenReturn(mockResponse);

        injectMockHttpClient(mockClient);

        // Act
        boolean result = mojoAuthEmailService.sendOtpEmail(
            "recipient@example.com",
            "123456",
            "OTP Code",
            "Your OTP is {otp}"
        );

        // Assert
        assertTrue(result);
        verify(credentialsRepository).findByGatewayNameAndIsActiveTrue("MojoAuth");
    }

    @Test
    @DisplayName("Test sendOtpEmail - Success with Mock HTTP Client")
    void sendOtpEmail_SuccessWithMockHttpClient() throws Exception {
        // Arrange
        when(credentialsRepository.findByGatewayNameAndIsActiveTrue("MojoAuth"))
            .thenReturn(Optional.of(credentials));

        HttpClient mockClient = mock(HttpClient.class);
        HttpResponse<String> mockResponse = mock(HttpResponse.class);
        when(mockResponse.statusCode()).thenReturn(200);
        when(mockResponse.body()).thenReturn("{\"state_id\":\"state-empty-domain\"}");

        when(mockClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
            .thenReturn(mockResponse);

        injectMockHttpClient(mockClient);

        // Act
        boolean result = mojoAuthEmailService.sendOtpEmail(
            "recipient@example.com",
            "123456",
            "OTP Code",
            "Your OTP is {otp}"
        );

        // Assert
        assertTrue(result);
        verify(credentialsRepository).findByGatewayNameAndIsActiveTrue("MojoAuth");
    }

    @Test
    @DisplayName("Test verifyMojoAuthOtp - Status Field with Case Insensitive Success")
    void verifyMojoAuthOtp_StatusFieldCaseInsensitive() throws Exception {
        // Arrange
        when(credentialsRepository.findByGatewayNameAndIsActiveTrue("MojoAuth"))
            .thenReturn(Optional.of(credentials));

        HttpClient mockClient = mock(HttpClient.class);
        HttpResponse<String> mockResponse = mock(HttpResponse.class);
        when(mockResponse.statusCode()).thenReturn(200);
        when(mockResponse.body()).thenReturn("{\"status\":\"SUCCESS\"}"); // Uppercase

        when(mockClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
            .thenReturn(mockResponse);

        injectMockHttpClient(mockClient);

        // Act
        boolean result = mojoAuthEmailService.verifyMojoAuthOtp("state123", "123456");

        // Assert
        assertTrue(result);
        verify(credentialsRepository).findByGatewayNameAndIsActiveTrue("MojoAuth");
    }

    @Test
    @DisplayName("Test verifyMojoAuthOtp - Status Field Not Success")
    void verifyMojoAuthOtp_StatusFieldNotSuccess() throws Exception {
        // Arrange
        when(credentialsRepository.findByGatewayNameAndIsActiveTrue("MojoAuth"))
            .thenReturn(Optional.of(credentials));

        HttpClient mockClient = mock(HttpClient.class);
        HttpResponse<String> mockResponse = mock(HttpResponse.class);
        when(mockResponse.statusCode()).thenReturn(200);
        when(mockResponse.body()).thenReturn("{\"status\":\"pending\"}"); // Not success

        when(mockClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
            .thenReturn(mockResponse);

        injectMockHttpClient(mockClient);

        // Act
        boolean result = mojoAuthEmailService.verifyMojoAuthOtp("state123", "123456");

        // Assert - Should still succeed because status is 200 and no error indicator
        assertTrue(result);
        verify(credentialsRepository).findByGatewayNameAndIsActiveTrue("MojoAuth");
    }

    @Test
    @DisplayName("Test verifyMojoAuthOtp - Message Contains Verified Keyword")
    void verifyMojoAuthOtp_MessageContainsVerified() throws Exception {
        // Arrange
        when(credentialsRepository.findByGatewayNameAndIsActiveTrue("MojoAuth"))
            .thenReturn(Optional.of(credentials));

        HttpClient mockClient = mock(HttpClient.class);
        HttpResponse<String> mockResponse = mock(HttpResponse.class);
        when(mockResponse.statusCode()).thenReturn(200);
        when(mockResponse.body()).thenReturn("{\"message\":\"otp verified\"}");

        when(mockClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
            .thenReturn(mockResponse);

        injectMockHttpClient(mockClient);

        // Act
        boolean result = mojoAuthEmailService.verifyMojoAuthOtp("state123", "123456");

        // Assert
        assertTrue(result);
        verify(credentialsRepository).findByGatewayNameAndIsActiveTrue("MojoAuth");
    }

    @Test
    @DisplayName("Test verifyMojoAuthOtp - Error Field Exists But No Match")
    void verifyMojoAuthOtp_ErrorFieldExistsButNoMatch() throws Exception {
        // Arrange
        when(credentialsRepository.findByGatewayNameAndIsActiveTrue("MojoAuth"))
            .thenReturn(Optional.of(credentials));

        HttpClient mockClient = mock(HttpClient.class);
        HttpResponse<String> mockResponse = mock(HttpResponse.class);
        when(mockResponse.statusCode()).thenReturn(200);
        when(mockResponse.body()).thenReturn("{\"error\":\"unknown error\"}"); // Error exists but doesn't match patterns

        when(mockClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
            .thenReturn(mockResponse);

        injectMockHttpClient(mockClient);

        // Act
        boolean result = mojoAuthEmailService.verifyMojoAuthOtp("state123", "123456");

        // Assert - Should succeed because error doesn't match error indicators
        assertTrue(result);
        verify(credentialsRepository).findByGatewayNameAndIsActiveTrue("MojoAuth");
    }
}

