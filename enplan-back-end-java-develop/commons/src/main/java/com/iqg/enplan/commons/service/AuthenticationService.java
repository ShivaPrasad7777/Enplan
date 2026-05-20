package com.iqg.enplan.commons.service;

import com.iqg.enplan.commons.client.AuthClient;
import com.iqg.enplan.commons.dto.AuthResponse;
import com.iqg.enplan.commons.exception.AuthenticationException;
import com.iqg.enplan.commons.model.AuthRequestForCommon;
import jakarta.annotation.PostConstruct;
import org.springframework.stereotype.Service;

/**
 * Service responsible for handling authentication with an external service using {@link AuthClient}.
 * <p>
 * Retrieves and caches a JWT token for use across other components.
 */
@Service
public class AuthenticationService {

    private final AuthClient authClient;
    private String jwtToken;

    /**
     * Hardcoded username for authentication.
     */
    private static final String USER_NAME = "admin";

    /**
     * Hardcoded password for authentication.
     */
    private static final String PASS_WORD = "admin";

    public AuthenticationService(AuthClient authClient) {
        this.authClient = authClient;
    }

    /**
     * Performs the authentication using the hardcoded credentials.
     * If successful, caches the JWT token.
     * If unsuccessful or response is malformed, throws a {@link AuthenticationException}.
     */
    public synchronized void authenticate() {
        try {
            AuthRequestForCommon authRequestForCommon =
                    new AuthRequestForCommon(USER_NAME, PASS_WORD, true);

            AuthResponse response = authClient.authenticate(authRequestForCommon);

            if (response != null &&
                    "Ok".equalsIgnoreCase(response.getStatus()) &&
                    response.getData() != null) {
                this.jwtToken = response.getData().getJwtToken();
            } else {
                throw new AuthenticationException("Authentication failed: " +
                        (response != null ? response.getMessage() : "Unknown error"));
            }
        } catch (Exception e) {
            throw new AuthenticationException("Unable to reach authentication service", e);
        }
    }

    /**
     * Returns the cached JWT token. If the token is not already available,
     * triggers authentication to retrieve it.
     *
     * @return a valid JWT token string
     */
    public String getJwtToken() {
        if (jwtToken == null || jwtToken.isEmpty()) {
            authenticate();
        }
        return jwtToken;
    }
}
