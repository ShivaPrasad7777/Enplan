package com.iqg.enplan.settings.configuration.repository;

import com.iqg.enplan.settings.configuration.model.SamlResponse;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface SamlResponseRepository extends JpaRepository<SamlResponse, Long> {

}
