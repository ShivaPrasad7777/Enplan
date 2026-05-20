
package com.iqg.enplan.commons.service;


import com.fasterxml.jackson.core.JsonProcessingException;
import com.iqg.enplan.commons.model.PageLock;
import com.iqg.enplan.commons.repository.PageLockRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.*;

import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(org.mockito.junit.jupiter.MockitoExtension.class)
class PageLockServiceTest {

    @Mock
    private PageLockRepository repository;

    @InjectMocks
    private PageLockServiceImpl service;

    private Map<String, String> params;
    private String sortedJson;

    @BeforeEach
    void setUp() throws JsonProcessingException {
        // TreeMap ensures consistent JSON ordering
        params = Map.of("b", "2", "a", "1");
        sortedJson = new com.fasterxml.jackson.databind.ObjectMapper()
                .writeValueAsString(new java.util.TreeMap<>(params));
    }

    @Test
    void toggleLock_shouldInsertWhenNotFound() throws JsonProcessingException {
        String pageId = "page1";

        when(repository.findByPageIdAndParametersJson(pageId, sortedJson)).thenReturn(Optional.empty());

        boolean result = service.toggleLock(pageId, params);

        assertFalse(result);
        verify(repository).insert(argThat(lock ->
                lock.getPageId().equals(pageId) &&
                        lock.getParametersJson().equals(sortedJson) &&
                        !lock.isLocked()));
    }

    @Test
    void toggleLock_shouldToggleWhenFound() throws JsonProcessingException {
        String pageId = "page1";
        PageLock existingLock = new PageLock();
        existingLock.setPageId(pageId);
        existingLock.setParametersJson(sortedJson);
        existingLock.setLocked(false);

        when(repository.findByPageIdAndParametersJson(pageId, sortedJson)).thenReturn(Optional.of(existingLock));

        boolean result = service.toggleLock(pageId, params);

        assertTrue(result); // lock flipped from false to true
        verify(repository, never()).insert(any());
    }

    @Test
    void getLockState_shouldInsertWhenNotFound() throws JsonProcessingException {
        String pageId = "page2";

        when(repository.findByPageIdAndParametersJson(pageId, sortedJson)).thenReturn(Optional.empty());

        boolean result = service.getLockState(pageId, params);

        assertFalse(result);
        verify(repository).insert(argThat(lock ->
                lock.getPageId().equals(pageId) &&
                        lock.getParametersJson().equals(sortedJson) &&
                        !lock.isLocked()));
    }

    @Test
    void getLockState_shouldReturnWhenFound() throws JsonProcessingException {
        String pageId = "page2";

        PageLock existing = new PageLock();
        existing.setLocked(true);
        existing.setPageId(pageId);
        existing.setParametersJson(sortedJson);

        when(repository.findByPageIdAndParametersJson(pageId, sortedJson)).thenReturn(Optional.of(existing));

        boolean result = service.getLockState(pageId, params);

        assertTrue(result);
        verify(repository, never()).insert(any());
    }
}
