package com.iqg.enplan.entitysetup.controller.rest;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.util.HashMap;
import java.util.Map;

/**
 * Simple REST controller to test the application.
 */
@RestController
@RequestMapping("/api/hello")
@CrossOrigin(origins = {
    "http://localhost:3000", 
    "http://localhost:3001", 
    "http://localhost:8080", 
    "http://127.0.0.1:3000", 
    "http://127.0.0.1:3001", 
    "http://127.0.0.1:8080",
    "http://172.16.20.116:3000",  // NOSONAR: Hardcoded IP addresses are safe - these are internal network IPs for test/prod environments
    "http://172.16.20.116:*",     // NOSONAR: Hardcoded IP addresses are safe - these are internal network IPs for test/prod environments
    "http://172.16.20.118:3000",  // NOSONAR: Hardcoded IP addresses are safe - these are internal network IPs for test/prod environments
    "http://172.16.20.118:*"      // NOSONAR: Hardcoded IP addresses are safe - these are internal network IPs for test/prod environments
}, allowCredentials = "true")
public class SimpleRestController {

    private static final Logger logger = LoggerFactory.getLogger(SimpleRestController.class);

    @GetMapping("/{name}")
    public Map<String, String> sayHello(@PathVariable String name) {
        if (name == null || name.isBlank()) {
            logger.warn("Received empty or null name parameter");
            name = "World";
        }
        
        logger.info("Processing hello request for name: {}", name);
        
        Map<String, String> response = new HashMap<>();
        response.put("message", "Hello, " + name + "!");
        response.put("timestamp", java.time.LocalDateTime.now().toString());
        
        return response;
    }
}
