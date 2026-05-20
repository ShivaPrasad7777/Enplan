package com.iqg.enplan.settings.configuration.repository;

import com.iqg.enplan.settings.configuration.model.SmtpConfig;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface SmtpConfigRepository extends JpaRepository<SmtpConfig, Long> {
    Optional<SmtpConfig> findByProviderAndIsActiveTrue(String provider);
    Optional<SmtpConfig> findByProvider(String provider);
}

