package com.iqg.enplan.commons.controller;

import com.iqg.enplan.commons.service.AuthenticationService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * REST controller responsible for handling authentication-related endpoints.
 * <p>
 * This controller provides an endpoint to retrieve a JWT token by calling
 * the {@link AuthenticationService}.
 * </p>
 */
@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {
    private final AuthenticationService authenticationService;

    /**
     * Constructs the {@code AuthController} with the provided authentication service.
     *
     * @param authenticationService the service responsible for authenticating and retrieving the token
     */
    public AuthController(AuthenticationService authenticationService) {
        this.authenticationService = authenticationService;
    }

    /**
     * Retrieves a valid JWT token.
     * <p>
     * This endpoint calls the authentication service. If the token is not available or expired,
     * the service will perform authentication and return a fresh token.
     * </p>
     *
     * @return a {@link ResponseEntity} containing the JWT token
     */
    @GetMapping("/token")
    public ResponseEntity<String> getToken() {
        String token = authenticationService.getJwtToken();
        return ResponseEntity.ok(token);
    }
}
