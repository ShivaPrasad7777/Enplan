package com.iqg.enplan.settings.configuration.repository;


import com.iqg.enplan.settings.configuration.model.SsoProvider;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface SsoProviderRepository extends JpaRepository<SsoProvider, Long> {
    /**
     * Find SSO provider by name.
     *
     * @param name the provider name (e.g., "microsoft", "google")
     * @return Optional containing the SsoProvider if found
     */
    Optional<SsoProvider> findByNameIgnoreCase(String name);
}

