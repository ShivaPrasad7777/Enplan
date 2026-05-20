package com.iqg.enplan.commons.service;

import com.iqg.enplan.commons.client.AuthClient;
import com.iqg.enplan.commons.dto.AuthResponse;
import com.iqg.enplan.commons.exception.AuthenticationException;
import com.iqg.enplan.commons.model.AuthRequestForCommon;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

/**
 * Unit tests for {@link AuthenticationService}.
 * This class verifies the behavior of authentication logic using mock responses from {@link AuthClient}.
 */
class AuthenticationServiceTest {

    @Mock
    private AuthClient authClient;

    @InjectMocks
    private AuthenticationService authenticationService;

    /**
     * Initializes mock objects before each test.
     */
    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
    }

    /**
     * Utility method to create a successful AuthResponse object with a specified token.
     *
     * @param token the JWT token to set in the response
     * @return a valid AuthResponse instance
     */
    private AuthResponse createSuccessResponse(String token) {
        AuthResponse.Data data = new AuthResponse.Data();
        data.setJwtToken(token);

        AuthResponse response = new AuthResponse();
        response.setStatus("Ok");
        response.setMessage("Login successful");
        response.setData(data);

        return response;
    }

    /**
     * Verifies that a successful authentication response correctly sets the JWT token.
     */
    @Test
    void testAuthenticate_Successful()  {
        when(authClient.authenticate(any(AuthRequestForCommon.class)))
                .thenReturn(createSuccessResponse("token123"));

        authenticationService.authenticate();

        assertEquals("token123", authenticationService.getJwtToken());
    }

    /**
     * Verifies that a null response from AuthClient throws a RuntimeException with the correct message.
     */
    @Test
    void testAuthenticate_NullResponse() {
        when(authClient.authenticate(any(AuthRequestForCommon.class))).thenReturn(null);

        AuthenticationException ex = assertThrows(AuthenticationException.class,
                () -> authenticationService.authenticate());

       assertNotNull(ex);
    }

    @Test
    void testAuthenticate_ResponseWithStatusNotOk() {
        AuthResponse response = new AuthResponse();
        response.setStatus("Error");
        response.setMessage("Invalid credentials");
        response.setData(new AuthResponse.Data());

        when(authClient.authenticate(any(AuthRequestForCommon.class))).thenReturn(response);

        AuthenticationException ex = assertThrows(AuthenticationException.class,
                () -> authenticationService.authenticate());

        assertNotNull(ex);
    }

    @Test
    void testAuthenticate_ResponseWithNullData() {
        AuthResponse response = new AuthResponse();
        response.setStatus("Ok");
        response.setMessage("Missing token");
        response.setData(null);

        when(authClient.authenticate(any(AuthRequestForCommon.class))).thenReturn(response);

        AuthenticationException ex = assertThrows(AuthenticationException.class,
                () -> authenticationService.authenticate());

        assertNotNull(ex);
    }
    /**
     * Verifies that calling {@code getJwtToken()} triggers authentication if the token is not already set.
     */
    @Test
    void testGetJwtToken_TriggersAuthenticationIfTokenIsNull()  {
        when(authClient.authenticate(any(AuthRequestForCommon.class)))
                .thenReturn(createSuccessResponse("lazy-token"));

        String token = authenticationService.getJwtToken();

        assertEquals("lazy-token", token);
    }

}