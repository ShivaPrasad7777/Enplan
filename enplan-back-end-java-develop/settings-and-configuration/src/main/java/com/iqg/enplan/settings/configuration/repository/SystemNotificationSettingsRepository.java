package com.iqg.enplan.settings.configuration.repository;

import com.iqg.enplan.settings.configuration.model.SystemNotificationSettings;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface SystemNotificationSettingsRepository extends JpaRepository<SystemNotificationSettings, Long> {
    // Find the first (and typically only) notification settings record
    Optional<SystemNotificationSettings> findFirstByOrderByIdAsc();
}

