package com.iqg.enplan.home.controller;

import com.iqg.enplan.home.service.HomeService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

/**
 * REST controller for Home service sample endpoints.
 * Provides basic endpoints for home service functionality.
 */
@RestController
@RequestMapping("/api/v1/home")
public class HomeController {

    private final HomeService homeService;

    /**
     * Constructs the HomeController with the provided HomeService.
     *
     * @param homeService the service for home-related operations
     */
    public HomeController(HomeService homeService) {
        this.homeService = homeService;
    }

    /**
     * Welcome endpoint for the home service.
     *
     * @return a welcome message
     */
    @GetMapping("/welcome")
    public String welcome() {
        return "🏠 Welcome to EnPlan Home Service!";
    }

    /**
     * Health check endpoint for the home service.
     *
     * @return a simple status message
     */
    @GetMapping("/health")
    public String health() {
        return "✅ Home service is healthy!";
    }

    /**
     * Status endpoint with detailed information.
     *
     * @return a map containing service status and timestamp
     */
    @GetMapping("/status")
    public Map<String, Object> status() {
        Map<String, Object> status = new HashMap<>();
        status.put("service", "home-service");
        status.put("status", "UP");
        status.put("timestamp", LocalDateTime.now());
        status.put("message", homeService.sayHello());
        return status;
    }

    /**
     * Dashboard endpoint providing basic service information.
     *
     * @return a map containing dashboard data
     */
    @GetMapping("/dashboard")
    public Map<String, Object> dashboard() {
        Map<String, Object> dashboard = new HashMap<>();
        dashboard.put("service", "home-service");
        dashboard.put("version", "1.0.0");
        dashboard.put("description", "Home service for EnPlan application");
        dashboard.put("greeting", homeService.sayHello());
        dashboard.put("timestamp", LocalDateTime.now());
        return dashboard;
    }
}
