package com.iqg.eplan.admin.service;

import com.iqg.eplan.admin.dto.AdminAuthResponse;
import com.iqg.eplan.admin.exception.AuthenticationException;
import com.iqg.eplan.admin.model.AdminAuthRequest;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

@Service
public class AuthService {
    private final RestTemplate restTemplate;
    public AuthService(RestTemplate restTemplate) {
        this.restTemplate = restTemplate;
    }

    public String authenticate() {
        String url = "testAuth";

        AdminAuthRequest adminAuthRequest = new AdminAuthRequest("admin", "admin", true);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        HttpEntity<AdminAuthRequest> request = new HttpEntity<>(adminAuthRequest, headers);

        ResponseEntity<AdminAuthResponse> response = restTemplate.exchange(
                url, HttpMethod.POST, request, AdminAuthResponse.class
        );

        AdminAuthResponse responseBody = response.getBody();
        
        if (response.getStatusCode().is2xxSuccessful()
                && responseBody != null
                && "Ok".equalsIgnoreCase(responseBody.getStatus())
                && responseBody.getData() != null) {
            return responseBody.getData().getJwtToken();
        } else {
            String errorMessage = responseBody != null ? responseBody.getMessage() : "Unknown error";
            throw new AuthenticationException("Authentication failed: " + errorMessage);
        }
    }

    public String fetchUsers(String jwtToken) {
        if (jwtToken == null || jwtToken.trim().isEmpty()) {
            throw new IllegalArgumentException("JWT token cannot be null or empty");
        }
        
        String url = "testUser";

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.setBearerAuth(jwtToken);

        HttpEntity<String> request = new HttpEntity<>("{}", headers);

        ResponseEntity<String> response = restTemplate.exchange(
                url, HttpMethod.POST, request, String.class
        );

        String responseBody = response.getBody();
        return responseBody != null ? responseBody : "";
    }
}
