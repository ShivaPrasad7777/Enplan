package com.iqg.enplan.commons.controller;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.iqg.enplan.commons.service.PageLockService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/locks")
public class PageLockController {

    private final PageLockService service;

    public PageLockController(PageLockService service) {
        this.service = service;
    }

    /**
     * Toggles the lock state of a page based on its ID and custom parameters.
     *
     * <p>If the page is currently unlocked, this will lock it.
     * If it is currently locked, this will unlock it.</p>
     *
     * @param pageId     the unique identifier of the page
     * @param parameters additional parameters as a JSON map (e.g., user, workflow context)
     * @return HTTP 200 with a message indicating the new lock status
     * @throws Exception if any error occurs during processing
     */
    @PostMapping("/toggle")
    public ResponseEntity<String> toggleLock(
            @RequestParam String pageId,
            @RequestBody Map<String, String> parameters) throws JsonProcessingException  {
        boolean isLocked = service.toggleLock(pageId, parameters);
        return ResponseEntity.ok("Toggle status is now: " + (isLocked ? "Locked" : "Unlocked"));
    }
    /**
     * Retrieves the current lock state of a page.
     *
     * @param pageId     the unique identifier of the page
     * @param parameters additional parameters as a JSON map
     * @return HTTP 200 with a message indicating whether the page is currently locked
     * @throws Exception if any error occurs during processing
     */
    @PostMapping("/status")
    public ResponseEntity<String> getLockStatus(
            @RequestParam String pageId,
            @RequestBody Map<String, String> parameters) throws JsonProcessingException  {
        boolean isLocked = service.getLockState(pageId, parameters);
        return ResponseEntity.ok("Current status: " + (isLocked ? "Locked" : "Unlocked"));
    }
}
