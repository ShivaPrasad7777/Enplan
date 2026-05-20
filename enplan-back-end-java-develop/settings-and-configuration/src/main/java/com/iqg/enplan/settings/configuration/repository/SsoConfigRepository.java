package com.iqg.enplan.settings.configuration.repository;

import com.iqg.enplan.settings.configuration.model.SsoConfig;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SsoConfigRepository extends JpaRepository<SsoConfig, Long> {

    /**
     * Find SSO configuration by provider name.
     * This method joins with the sso_provider table to get configuration by provider name.
     * Returns the most recently updated configuration if multiple exist.
     *
     * @param providerName the name of the SSO provider (e.g., "microsoft", "google")
     * @return an Optional containing the SsoConfig if found (most recent if multiple exist)
     */
    @Query(value = "SELECT sc.* FROM sso_config sc WHERE sc.provider_id IN (SELECT sp.provider_id FROM sso_provider sp WHERE LOWER(sp.name) = LOWER(:providerName)) ORDER BY sc.updated_at DESC, sc.config_id DESC LIMIT 1", nativeQuery = true)
    Optional<SsoConfig> findFirstByProviderName(@Param("providerName") String providerName);
    
    /**
     * Find all SSO configurations by provider name.
     * This method joins with the sso_provider table to get all configurations by provider name.
     *
     * @param providerName the name of the SSO provider (e.g., "microsoft", "google")
     * @return a List of SsoConfig for the provider
     */
    @Query(value = "SELECT sc.* FROM sso_config sc WHERE sc.provider_id IN (SELECT sp.provider_id FROM sso_provider sp WHERE LOWER(sp.name) = LOWER(:providerName)) ORDER BY sc.updated_at DESC, sc.config_id DESC", nativeQuery = true)
    List<SsoConfig> findAllByProviderName(@Param("providerName") String providerName);
    
    /**
     * Find SSO configuration by provider name and authentication protocol.
     * This allows multiple configurations for the same provider (e.g., OAuth 2.0 and SAML 2.0).
     * Returns the most recently updated configuration matching the protocol.
     *
     * @param providerName the name of the SSO provider (e.g., "microsoft", "google")
     * @param authProtocol the authentication protocol (e.g., "oauth2", "saml", "oidc")
     * @return an Optional containing the SsoConfig if found (most recent if multiple exist)
     */
    @Query(value = "SELECT sc.* FROM sso_config sc WHERE sc.provider_id IN (SELECT sp.provider_id FROM sso_provider sp WHERE LOWER(sp.name) = LOWER(:providerName)) AND LOWER(sc.auth_protocol) = LOWER(:authProtocol) ORDER BY sc.updated_at DESC, sc.config_id DESC LIMIT 1", nativeQuery = true)
    Optional<SsoConfig> findFirstByProviderNameAndAuthProtocol(@Param("providerName") String providerName, @Param("authProtocol") String authProtocol);
    
    /**
     * Find SSO configuration by provider name and authentication protocol (alias for backward compatibility).
     * @param providerName the name of the SSO provider
     * @param authProtocol the authentication protocol
     * @return an Optional containing the SsoConfig if found
     */
    default Optional<SsoConfig> findByProviderNameAndAuthProtocol(String providerName, String authProtocol) {
        return findFirstByProviderNameAndAuthProtocol(providerName, authProtocol);
    }
}
