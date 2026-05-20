package com.iqg.enplan.settings.configuration.repository;

import com.iqg.enplan.settings.configuration.model.ChannelIntegrationConfig;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ChannelIntegrationConfigRepository extends JpaRepository<ChannelIntegrationConfig, Long> {
    Optional<ChannelIntegrationConfig> findByProviderAndIsActiveTrue(String provider);
    Optional<ChannelIntegrationConfig> findByProvider(String provider);
    List<ChannelIntegrationConfig> findByIsActiveTrue();
    List<ChannelIntegrationConfig> findByProviderAndIsActiveTrueOrderByCreatedAtDesc(String provider);
}

