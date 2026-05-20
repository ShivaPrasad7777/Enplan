package com.iqg.enplan.settings.configuration.repository;

import com.iqg.enplan.settings.configuration.model.TwoFactorAuthAuthenticatorDetails;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TwoFactorAuthAuthenticatorDetailsRepository extends JpaRepository<TwoFactorAuthAuthenticatorDetails, Long> {}
