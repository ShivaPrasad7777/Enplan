package com.iqg.enplan.settings.configuration.repository;

import com.iqg.enplan.settings.configuration.model.SmsGatewayCredentials;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface SmsGatewayCredentialsRepository extends JpaRepository<SmsGatewayCredentials, Long> {
    Optional<SmsGatewayCredentials> findByGatewayNameAndIsActiveTrue(String gatewayName);
    Optional<SmsGatewayCredentials> findByGatewayName(String gatewayName);
}

