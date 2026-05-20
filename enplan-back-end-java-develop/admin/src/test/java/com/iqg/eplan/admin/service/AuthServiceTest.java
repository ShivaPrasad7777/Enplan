package com.iqg.eplan.admin.service;

import com.iqg.eplan.admin.dto.AdminAuthResponse;
import com.iqg.eplan.admin.dto.AdminAuthData;
import com.iqg.eplan.admin.exception.AuthenticationException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.mockito.*;
import org.springframework.http.*;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

/**
 * Comprehensive test suite for AuthService to achieve >95% code coverage.
 * Tests all code paths including edge cases and error scenarios.
 */
@DisplayName("AuthService Tests")
class AuthServiceTest {

    @Mock
    private RestTemplate restTemplate;

    @InjectMocks
    private AuthService authService;

    @Captor
    private ArgumentCaptor<HttpEntity<Object>> httpEntityCaptor;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
    }

    // ==================== AUTHENTICATE METHOD TESTS ====================

    @Test
    @DisplayName("Should successfully authenticate and return JWT token")
    void testAuthenticateSuccess() {
        // Arrange
        AdminAuthData authData = new AdminAuthData();
        authData.setJwtToken("mock-jwt-token-123");

        AdminAuthResponse mockResponse = new AdminAuthResponse();
        mockResponse.setStatus("Ok");
        mockResponse.setMessage("Success");
        mockResponse.setData(authData);

        ResponseEntity<AdminAuthResponse> responseEntity =
                new ResponseEntity<>(mockResponse, HttpStatus.OK);

        when(restTemplate.exchange(
                eq("testAuth"),
                eq(HttpMethod.POST),
                any(HttpEntity.class),
                eq(AdminAuthResponse.class))
        ).thenReturn(responseEntity);

        // Act
        String token = authService.authenticate();

        // Assert
        assertEquals("mock-jwt-token-123", token);
        verify(restTemplate).exchange(
                eq("testAuth"),
                eq(HttpMethod.POST),
                httpEntityCaptor.capture(),
                eq(AdminAuthResponse.class)
        );
        
        HttpEntity<Object> capturedEntity = httpEntityCaptor.getValue();
        assertNotNull(capturedEntity);
        assertNotNull(capturedEntity.getHeaders());
        assertEquals(MediaType.APPLICATION_JSON, capturedEntity.getHeaders().getContentType());
    }

    @Test
    @DisplayName("Should throw AuthenticationException when response status is not 2xx")
    void testAuthenticateFailureWithNon2xxStatus() {
        // Arrange
        AdminAuthResponse mockResponse = new AdminAuthResponse();
        mockResponse.setStatus("Failed");
        mockResponse.setMessage("Server error");

        ResponseEntity<AdminAuthResponse> responseEntity =
                new ResponseEntity<>(mockResponse, HttpStatus.INTERNAL_SERVER_ERROR);

        when(restTemplate.exchange(
                eq("testAuth"),
                eq(HttpMethod.POST),
                any(HttpEntity.class),
                eq(AdminAuthResponse.class))
        ).thenReturn(responseEntity);

        // Act & Assert
        AuthenticationException ex = assertThrows(AuthenticationException.class,
                () -> authService.authenticate());

        assertTrue(ex.getMessage().contains("Authentication failed: Server error"));
    }

    @Test
    @DisplayName("Should throw AuthenticationException when response body is null")
    void testAuthenticateFailureWithNullBody() {
        // Arrange
        ResponseEntity<AdminAuthResponse> responseEntity =
                new ResponseEntity<>(null, HttpStatus.OK);

        when(restTemplate.exchange(
                eq("testAuth"),
                eq(HttpMethod.POST),
                any(HttpEntity.class),
                eq(AdminAuthResponse.class))
        ).thenReturn(responseEntity);

        // Act & Assert
        AuthenticationException ex = assertThrows(AuthenticationException.class,
                () -> authService.authenticate());

        assertTrue(ex.getMessage().contains("Authentication failed: Unknown error"));
    }

    @Test
    @DisplayName("Should throw AuthenticationException when response status is not 'Ok'")
    void testAuthenticateFailureWithNonOkStatus() {
        // Arrange
        AdminAuthResponse mockResponse = new AdminAuthResponse();
        mockResponse.setStatus("Error");
        mockResponse.setMessage("Invalid credentials");

        ResponseEntity<AdminAuthResponse> responseEntity =
                new ResponseEntity<>(mockResponse, HttpStatus.OK);

        when(restTemplate.exchange(
                eq("testAuth"),
                eq(HttpMethod.POST),
                any(HttpEntity.class),
                eq(AdminAuthResponse.class))
        ).thenReturn(responseEntity);

        // Act & Assert
        AuthenticationException ex = assertThrows(AuthenticationException.class,
                () -> authService.authenticate());

        assertTrue(ex.getMessage().contains("Authentication failed: Invalid credentials"));
    }

    @Test
    @DisplayName("Should throw AuthenticationException when response data is null")
    void testAuthenticateFailureWithNullData() {
        // Arrange
        AdminAuthResponse mockResponse = new AdminAuthResponse();
        mockResponse.setStatus("Ok");
        mockResponse.setMessage("Success");
        mockResponse.setData(null); // Null data

        ResponseEntity<AdminAuthResponse> responseEntity =
                new ResponseEntity<>(mockResponse, HttpStatus.OK);

        when(restTemplate.exchange(
                eq("testAuth"),
                eq(HttpMethod.POST),
                any(HttpEntity.class),
                eq(AdminAuthResponse.class))
        ).thenReturn(responseEntity);

        // Act & Assert
        AuthenticationException ex = assertThrows(AuthenticationException.class,
                () -> authService.authenticate());

        assertTrue(ex.getMessage().contains("Authentication failed: Success"));
    }

    @Test
    @DisplayName("Should handle case-insensitive status comparison")
    void testAuthenticateSuccessWithCaseInsensitiveStatus() {
        // Arrange
        AdminAuthData authData = new AdminAuthData();
        authData.setJwtToken("mock-jwt-token");

        AdminAuthResponse mockResponse = new AdminAuthResponse();
        mockResponse.setStatus("OK"); // Uppercase
        mockResponse.setMessage("Success");
        mockResponse.setData(authData);

        ResponseEntity<AdminAuthResponse> responseEntity =
                new ResponseEntity<>(mockResponse, HttpStatus.OK);

        when(restTemplate.exchange(
                eq("testAuth"),
                eq(HttpMethod.POST),
                any(HttpEntity.class),
                eq(AdminAuthResponse.class))
        ).thenReturn(responseEntity);

        // Act
        String token = authService.authenticate();

        // Assert
        assertEquals("mock-jwt-token", token);
    }

    @Test
    @DisplayName("Should handle lowercase status comparison")
    void testAuthenticateSuccessWithLowercaseStatus() {
        // Arrange
        AdminAuthData authData = new AdminAuthData();
        authData.setJwtToken("mock-jwt-token");

        AdminAuthResponse mockResponse = new AdminAuthResponse();
        mockResponse.setStatus("ok"); // Lowercase
        mockResponse.setMessage("Success");
        mockResponse.setData(authData);

        ResponseEntity<AdminAuthResponse> responseEntity =
                new ResponseEntity<>(mockResponse, HttpStatus.OK);

        when(restTemplate.exchange(
                eq("testAuth"),
                eq(HttpMethod.POST),
                any(HttpEntity.class),
                eq(AdminAuthResponse.class))
        ).thenReturn(responseEntity);

        // Act
        String token = authService.authenticate();

        // Assert
        assertEquals("mock-jwt-token", token);
    }

    @Test
    @DisplayName("Should throw AuthenticationException when response body is null in error case")
    void testAuthenticateFailureWithNullBodyInErrorCase() {
        // Arrange
        ResponseEntity<AdminAuthResponse> responseEntity =
                new ResponseEntity<>(null, HttpStatus.BAD_REQUEST);

        when(restTemplate.exchange(
                eq("testAuth"),
                eq(HttpMethod.POST),
                any(HttpEntity.class),
                eq(AdminAuthResponse.class))
        ).thenReturn(responseEntity);

        // Act & Assert
        AuthenticationException ex = assertThrows(AuthenticationException.class,
                () -> authService.authenticate());

        assertTrue(ex.getMessage().contains("Authentication failed: Unknown error"));
    }

    // ==================== FETCH USERS METHOD TESTS ====================

    @Test
    @DisplayName("Should successfully fetch users and return response body")
    void testFetchUsersSuccess() {
        // Arrange
        String mockToken = "abc.jwt.token.xyz";
        String mockResponse = "[{\"id\":1,\"name\":\"John Doe\"},{\"id\":2,\"name\":\"Jane Smith\"}]";

        ResponseEntity<String> responseEntity =
                new ResponseEntity<>(mockResponse, HttpStatus.OK);

        when(restTemplate.exchange(
                eq("testUser"),
                eq(HttpMethod.POST),
                any(HttpEntity.class),
                eq(String.class))
        ).thenReturn(responseEntity);

        // Act
        String response = authService.fetchUsers(mockToken);

        // Assert
        assertEquals(mockResponse, response);
        verify(restTemplate).exchange(
                eq("testUser"),
                eq(HttpMethod.POST),
                httpEntityCaptor.capture(),
                eq(String.class)
        );
        
        HttpEntity<Object> capturedEntity = httpEntityCaptor.getValue();
        assertNotNull(capturedEntity);
        assertNotNull(capturedEntity.getHeaders());
        assertEquals(MediaType.APPLICATION_JSON, capturedEntity.getHeaders().getContentType());
        assertEquals("Bearer " + mockToken, capturedEntity.getHeaders().getFirst("Authorization"));
    }

    @Test
    @DisplayName("Should return empty string when response body is null")
    void testFetchUsersWithNullResponseBody() {
        // Arrange
        String mockToken = "valid.jwt.token";
        ResponseEntity<String> responseEntity =
                new ResponseEntity<>(null, HttpStatus.OK);

        when(restTemplate.exchange(
                eq("testUser"),
                eq(HttpMethod.POST),
                any(HttpEntity.class),
                eq(String.class))
        ).thenReturn(responseEntity);

        // Act
        String response = authService.fetchUsers(mockToken);

        // Assert
        assertEquals("", response);
    }

    @Test
    @DisplayName("Should return empty string when response body is empty")
    void testFetchUsersWithEmptyResponseBody() {
        // Arrange
        String mockToken = "valid.jwt.token";
        ResponseEntity<String> responseEntity =
                new ResponseEntity<>("", HttpStatus.OK);

        when(restTemplate.exchange(
                eq("testUser"),
                eq(HttpMethod.POST),
                any(HttpEntity.class),
                eq(String.class))
        ).thenReturn(responseEntity);

        // Act
        String response = authService.fetchUsers(mockToken);

        // Assert
        assertEquals("", response);
    }

    @ParameterizedTest
    @ValueSource(strings = {"", "   ", "\t", "\n"})
    @DisplayName("Should throw IllegalArgumentException for null or empty JWT tokens")
    void testFetchUsersWithInvalidTokens(String invalidToken) {
        // Act & Assert
        IllegalArgumentException ex = assertThrows(IllegalArgumentException.class,
                () -> authService.fetchUsers(invalidToken));

        assertEquals("JWT token cannot be null or empty", ex.getMessage());
    }

    @Test
    @DisplayName("Should throw IllegalArgumentException for null JWT token")
    void testFetchUsersWithNullToken() {
        // Act & Assert
        IllegalArgumentException ex = assertThrows(IllegalArgumentException.class,
                () -> authService.fetchUsers(null));

        assertEquals("JWT token cannot be null or empty", ex.getMessage());
    }

    @Test
    @DisplayName("Should handle JWT token with only whitespace")
    void testFetchUsersWithWhitespaceOnlyToken() {
        // Act & Assert
        IllegalArgumentException ex = assertThrows(IllegalArgumentException.class,
                () -> authService.fetchUsers("   \t  \n  "));

        assertEquals("JWT token cannot be null or empty", ex.getMessage());
    }

    @Test
    @DisplayName("Should handle valid JWT token with leading/trailing whitespace")
    void testFetchUsersWithTrimmedToken() {
        // Arrange
        String mockToken = "  valid.jwt.token  ";
        String mockResponse = "{\"users\":[{\"id\":1}]}";

        ResponseEntity<String> responseEntity =
                new ResponseEntity<>(mockResponse, HttpStatus.OK);

        when(restTemplate.exchange(
                eq("testUser"),
                eq(HttpMethod.POST),
                any(HttpEntity.class),
                eq(String.class))
        ).thenReturn(responseEntity);

        // Act
        String response = authService.fetchUsers(mockToken);

        // Assert
        assertEquals(mockResponse, response);
        verify(restTemplate).exchange(
                eq("testUser"),
                eq(HttpMethod.POST),
                httpEntityCaptor.capture(),
                eq(String.class)
        );
        
        HttpEntity<Object> capturedEntity = httpEntityCaptor.getValue();
        assertEquals("Bearer   valid.jwt.token  ", capturedEntity.getHeaders().getFirst("Authorization"));
    }

    // ==================== CONSTRUCTOR TESTS ====================

    @Test
    @DisplayName("Should create AuthService with RestTemplate dependency")
    void testConstructor() {
        // Arrange
        RestTemplate mockRestTemplate = mock(RestTemplate.class);
        
        // Act
        AuthService service = new AuthService(mockRestTemplate);
        
        // Assert
        assertNotNull(service);
    }

    // ==================== INTEGRATION TESTS ====================

    @Test
    @DisplayName("Should handle RestTemplate exception during authentication")
    void testAuthenticateWithRestTemplateException() {
        // Arrange
        when(restTemplate.exchange(
                eq("testAuth"),
                eq(HttpMethod.POST),
                any(HttpEntity.class),
                eq(AdminAuthResponse.class))
        ).thenThrow(new RestClientException("Connection failed"));

        // Act & Assert
        assertThrows(RestClientException.class, () -> authService.authenticate());
    }

    @Test
    @DisplayName("Should handle RestTemplate exception during fetchUsers")
    void testFetchUsersWithRestTemplateException() {
        // Arrange
        String mockToken = "valid.jwt.token";
        
        when(restTemplate.exchange(
                eq("testUser"),
                eq(HttpMethod.POST),
                any(HttpEntity.class),
                eq(String.class))
        ).thenThrow(new RestClientException("Connection failed"));

        // Act & Assert
        assertThrows(RestClientException.class, () -> authService.fetchUsers(mockToken));
    }
}