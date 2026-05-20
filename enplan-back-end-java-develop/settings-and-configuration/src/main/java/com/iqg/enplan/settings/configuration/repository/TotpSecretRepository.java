package com.iqg.enplan.settings.configuration.repository;

import com.iqg.enplan.settings.configuration.model.TotpSecret;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface TotpSecretRepository extends JpaRepository<TotpSecret, Long> {
    Optional<TotpSecret> findByUserId(String userId);
    
    Optional<TotpSecret> findByUserEmail(String userEmail);
    
    Optional<TotpSecret> findByUserIdAndIsEnabledTrue(String userId);
    
    boolean existsByUserId(String userId);
}

