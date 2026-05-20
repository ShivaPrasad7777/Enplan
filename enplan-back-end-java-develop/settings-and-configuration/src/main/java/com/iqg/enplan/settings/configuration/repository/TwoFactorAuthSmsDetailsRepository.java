package com.iqg.enplan.settings.configuration.repository;

import com.iqg.enplan.settings.configuration.model.TwoFactorAuthSmsDetails;
import org.springframework.data.jpa.repository.JpaRepository;
public interface TwoFactorAuthSmsDetailsRepository extends JpaRepository<TwoFactorAuthSmsDetails, Long> {}