package com.iqg.enplan.authentication.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class AuthenticationController {
    @GetMapping("/")
    public String index() {
        return "✅ Authentication service is running!";
    }

    @GetMapping("/checking")
    public String testSchedulers() {
        return "Testing Checking testSchedulers For Authentication Service is up and running Currently in Update Mode";
    }
    @GetMapping("/checkingUpdate")
    public String checkingUpdate() {
        return "Testing  Authentication Service is up and running Currently in Update Mode";
    }
}


