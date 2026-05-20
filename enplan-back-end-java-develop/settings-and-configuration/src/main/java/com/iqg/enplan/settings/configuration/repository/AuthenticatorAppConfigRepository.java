package com.iqg.enplan.settings.configuration.repository;

import com.iqg.enplan.settings.configuration.model.AuthenticatorAppConfig;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface AuthenticatorAppConfigRepository extends JpaRepository<AuthenticatorAppConfig, Long> {
    
    /**
     * Find Authenticator App configuration by provider ID.
     *
     * @param providerId the ID of the provider
     * @return an Optional containing the AuthenticatorAppConfig if found
     */
    Optional<AuthenticatorAppConfig> findByProviderId(Long providerId);
}

