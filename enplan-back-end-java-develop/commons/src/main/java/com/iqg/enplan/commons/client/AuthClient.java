package com.iqg.enplan.commons.client;

import com.iqg.enplan.commons.dto.AuthResponse;
import com.iqg.enplan.commons.model.AuthRequestForCommon;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PostMapping;

/**
 * Feign client interface for invoking the external authentication API.
 *
 * <p>
 * This interface uses Spring Cloud OpenFeign to declaratively define
 * HTTP requests to the remote authentication service.
 * </p>
 *
 * <p>
 * The client calls the authentication endpoint using HTTP POST,
 * sending an {@link AuthRequestForCommon} object and expecting an {@link AuthResponse} in return.
 * </p>
 */
@FeignClient(name = "authClient", url = "${app.external.auth.url}")
public interface AuthClient {

    /**
     * Sends a POST request to the external authentication service's Authenticate endpoint
     * to validate user credentials and obtain authentication details.
     *
     * @param authRequestForCommonForCommons the {@link AuthRequestForCommon} containing user authentication credentials
     * @return the {@link AuthResponse} containing authentication status, tokens, or error information
     */
    @PostMapping("/api/v1/auth/Authentication/Authenticate")
    AuthResponse authenticate(AuthRequestForCommon authRequestForCommonForCommons);
}


