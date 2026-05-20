package com.iqg.enplan.usermanagement.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class HealthController {
        @GetMapping("/health")
        public String health() {
            return "UserManagement service is up and running!";
    }
}
// File should be moved to com/iqg/enplan/usermanagement/controller/HealthController.java
