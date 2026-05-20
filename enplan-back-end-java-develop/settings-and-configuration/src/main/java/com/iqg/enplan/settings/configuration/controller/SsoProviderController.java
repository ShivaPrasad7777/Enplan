package com.iqg.enplan.settings.configuration.controller;


import com.iqg.enplan.settings.configuration.model.SsoProvider;
import com.iqg.enplan.settings.configuration.repository.SsoProviderRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/providers")

public class SsoProviderController {
    
    private final SsoProviderRepository ssoProviderRepository;
    
    public SsoProviderController(SsoProviderRepository ssoProviderRepository) {
        this.ssoProviderRepository = ssoProviderRepository;
    }

        @GetMapping
        public List<SsoProvider> getAllProviders() {
            return ssoProviderRepository.findAll();
        }
    }


