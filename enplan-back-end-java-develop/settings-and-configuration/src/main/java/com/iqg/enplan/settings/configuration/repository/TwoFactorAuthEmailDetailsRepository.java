package com.iqg.enplan.settings.configuration.repository;

import com.iqg.enplan.settings.configuration.model.TwoFactorAuthEmailDetails;
import org.springframework.data.jpa.repository.JpaRepository;
public interface TwoFactorAuthEmailDetailsRepository extends JpaRepository<TwoFactorAuthEmailDetails, Long> {}
