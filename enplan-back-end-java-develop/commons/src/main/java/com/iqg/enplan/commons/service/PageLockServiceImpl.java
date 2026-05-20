package com.iqg.enplan.commons.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.iqg.enplan.commons.model.PageLock;
import com.iqg.enplan.commons.repository.PageLockRepository;
import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.Optional;
import java.util.TreeMap;

@Service
public class PageLockServiceImpl implements PageLockService {
    private final PageLockRepository repository;
    private final ObjectMapper objectMapper;

    public PageLockServiceImpl(PageLockRepository repository) {
        this.repository = repository;
        this.objectMapper = new ObjectMapper();
    }

    private String toJson(Map<String, String> params) throws JsonProcessingException {
        return objectMapper.writeValueAsString(new TreeMap<>(params));
    }

    @Override
    public boolean toggleLock(String pageId, Map<String, String> params) throws JsonProcessingException {
        String json = toJson(params);
        Optional<PageLock> optionalLock = repository.findByPageIdAndParametersJson(pageId, json);

        if (optionalLock.isPresent()) {
            boolean newLockState = !optionalLock.get().isLocked();
            repository.updateLockStatus(pageId, json, newLockState);
            return newLockState;
        } else {
            PageLock newLock = new PageLock();
            newLock.setPageId(pageId);
            newLock.setParametersJson(json);
            newLock.setLocked(false);
            repository.insert(newLock);
            return false;
        }
    }

    @Override
    public boolean getLockState(String pageId, Map<String, String> params) throws JsonProcessingException {
        String json = toJson(params);
        Optional<PageLock> optionalLock = repository.findByPageIdAndParametersJson(pageId, json);

        if (optionalLock.isPresent()) {
            return optionalLock.get().isLocked();
        } else {
            PageLock newLock = new PageLock();
            newLock.setPageId(pageId);
            newLock.setParametersJson(json);
            newLock.setLocked(false);
            repository.insert(newLock);
            return false;
        }
    }
}
