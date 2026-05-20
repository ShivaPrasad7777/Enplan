package com.iqg.enplan.commons.service;

import com.fasterxml.jackson.core.JsonProcessingException;

import java.util.Map;

public interface PageLockService {
    boolean toggleLock(String pageId, Map<String, String> params) throws JsonProcessingException;

    boolean getLockState(String pageId, Map<String, String> params) throws JsonProcessingException;
}
