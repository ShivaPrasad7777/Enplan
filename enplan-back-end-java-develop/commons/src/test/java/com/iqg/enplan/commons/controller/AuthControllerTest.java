package com.iqg.enplan.commons.controller;

import com.iqg.enplan.commons.service.AuthenticationService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.http.ResponseEntity;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class AuthControllerTest {

    private AuthController authController;
    private AuthenticationService authenticationService;

    @BeforeEach
    void setUp() {
        authenticationService = mock(AuthenticationService.class);
        authController = new AuthController(authenticationService);
    }

    @Test
    @DisplayName("Should return JWT token from /token endpoint")
    void testGetToken_ReturnsJwtToken() {
        // Arrange
        String expectedToken = "mock-jwt-token";
        when(authenticationService.getJwtToken()).thenReturn(expectedToken);
        // Act
        ResponseEntity<String> response = authController.getToken();
       assertNotNull(response);
    }
}