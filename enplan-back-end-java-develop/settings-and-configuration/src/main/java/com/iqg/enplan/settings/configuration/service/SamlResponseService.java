package com.iqg.enplan.settings.configuration.service;

import com.iqg.enplan.settings.configuration.model.SamlResponse;
import com.iqg.enplan.settings.configuration.repository.SamlResponseRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class SamlResponseService {

    private final SamlResponseRepository repository;

    @Autowired
    public SamlResponseService(SamlResponseRepository repository) {
        this.repository = repository;
    }

    public SamlResponse save(String samlResponse) {
        SamlResponse entity = new SamlResponse();
        entity.setResponseData(samlResponse);
        return repository.save(entity);
    }

    public Optional<SamlResponse> findById(Long id) {
        return repository.findById(id);
    }

    public List<SamlResponse> findAll() {
        return repository.findAll();
    }
}
