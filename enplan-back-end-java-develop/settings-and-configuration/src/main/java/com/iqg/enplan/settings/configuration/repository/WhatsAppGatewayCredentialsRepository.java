package com.iqg.enplan.settings.configuration.repository;

import com.iqg.enplan.settings.configuration.model.WhatsAppGatewayCredentials;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface WhatsAppGatewayCredentialsRepository extends JpaRepository<WhatsAppGatewayCredentials, Long> {
    Optional<WhatsAppGatewayCredentials> findByGatewayNameAndIsActiveTrue(String gatewayName);
    Optional<WhatsAppGatewayCredentials> findByGatewayName(String gatewayName);
}

