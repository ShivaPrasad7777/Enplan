package com.iqg.enplan.settings.configuration.repository;

import com.iqg.enplan.settings.configuration.model.EmailGatewayCredentials;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface EmailGatewayCredentialsRepository extends JpaRepository<EmailGatewayCredentials, Long> {
    Optional<EmailGatewayCredentials> findByGatewayName(String gatewayName);
    Optional<EmailGatewayCredentials> findByGatewayNameAndIsActiveTrue(String gatewayName);
}

