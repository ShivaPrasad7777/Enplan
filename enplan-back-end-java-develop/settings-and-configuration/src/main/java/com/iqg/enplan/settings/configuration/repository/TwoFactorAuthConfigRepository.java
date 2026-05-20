package com.iqg.enplan.settings.configuration.repository;

import com.iqg.enplan.settings.configuration.model.TwoFactorAuthConfig;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface TwoFactorAuthConfigRepository extends JpaRepository<TwoFactorAuthConfig, Long> {
    
    /**
     * Find 2FA config by authentication method with email details eagerly loaded
     * Returns the most recent config (highest ID) if multiple exist
     */
    @EntityGraph(attributePaths = {"emailDetails"})
    @Query("SELECT c FROM TwoFactorAuthConfig c WHERE c.authenticationMethod = :method ORDER BY c.id DESC")
    java.util.List<TwoFactorAuthConfig> findByAuthenticationMethodWithEmailDetails(@Param("method") String method);
    
    /**
     * Find 2FA config by authentication method with authenticator details eagerly loaded
     * Returns the most recent config (highest ID) if multiple exist
     */
    @EntityGraph(attributePaths = {"authenticatorDetails"})
    @Query("SELECT c FROM TwoFactorAuthConfig c WHERE c.authenticationMethod = :method ORDER BY c.id DESC")
    java.util.List<TwoFactorAuthConfig> findByAuthenticationMethodWithAuthenticatorDetails(@Param("method") String method);
}

