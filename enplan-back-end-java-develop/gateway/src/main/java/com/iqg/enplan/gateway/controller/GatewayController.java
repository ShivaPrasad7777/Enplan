package com.iqg.enplan.gateway.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

/**
 * REST controller for Gateway service sample endpoints.
 * Provides basic health check and status endpoints.
 */
@RestController
@RequestMapping("/api/v1/gateway")
public class GatewayController {

    /**
     * Health check endpoint for the gateway service.
     *
     * @return a simple status message
     */
    @GetMapping("/health")
    public String health() {
        return "✅ Gateway service is healthy!";
    }

    /**
     * Status endpoint with detailed information.
     *
     * @return a map containing service status and timestamp
     */
    @GetMapping("/status")
    public Map<String, Object> status() {
        Map<String, Object> status = new HashMap<>();
        status.put("service", "gateway-service");
        status.put("status", "UP");
        status.put("timestamp", LocalDateTime.now());
        status.put("message", "Gateway service is running successfully");
        return status;
    }

    /**
     * Simple info endpoint.
     *
     * @return basic service information
     */
    @GetMapping("/info")
    public Map<String, String> info() {
        Map<String, String> info = new HashMap<>();
        info.put("service", "gateway-service");
        info.put("version", "1.0.0");
        info.put("description", "Spring Cloud Gateway for EnPlan application");
        return info;
    }
}
