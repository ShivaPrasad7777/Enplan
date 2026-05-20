package com.iqg.enplan.commons.dto;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.util.*;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Unit tests for the {@link ViewNameResponse} DTO class.
 * These tests validate all constructors, getters, and setters,
 * ensuring correct handling of null and non-null inputs.
 */
class ViewNameResponseTest {

    /**
     * Test default constructor and manual property setting via setters.
     */
    @Test
    @DisplayName("Should correctly set and get properties using default constructor and setters")
    void testDefaultConstructorAndSetters() {
        ViewNameResponse response = new ViewNameResponse();

        List<Map<String, Object>> views = new ArrayList<>();
        Map<String, Object> view = new HashMap<>();
        view.put("view_id", "abc123");
        view.put("view_name", "SampleView");
        views.add(view);

        response.setViews(views);
        response.setStatus("success");

        assertEquals(1, response.getTotal(), "Total should match number of views");
        assertEquals("success", response.getStatus());
        assertEquals(views, response.getViews());
    }

    /**
     * Test all-args constructor with non-null list of views.
     */
    @Test
    @DisplayName("Should initialize correctly with non-null views list in constructor")
    void testAllArgsConstructorWithViews() {
        List<Map<String, Object>> views = List.of(
                Map.of("view_id", "id1", "view_name", "ViewOne"),
                Map.of("view_id", "id2", "view_name", "ViewTwo")
        );

        ViewNameResponse response = new ViewNameResponse(views, "ok");

        assertEquals(2, response.getTotal(), "Total should reflect number of views");
        assertEquals("ok", response.getStatus());
        assertEquals(views, response.getViews());
    }

    /**
     * Test constructor and setters when null is passed for the views list.
     */
    @Test
    @DisplayName("Should handle null views gracefully")
    void testConstructorAndSettersWithNullViews() {
        ViewNameResponse response = new ViewNameResponse(null, "no data");

        assertEquals(0, response.getTotal(), "Total should be 0 when views is null");
        assertNull(response.getViews());
        assertEquals("no data", response.getStatus());

        // Now test setter with null
        response.setViews(null);
        assertEquals(0, response.getTotal(), "Total should remain 0 when setting null again");
    }

    /**
     * Test updating views with new list updates the total.
     */
    @Test
    @DisplayName("Should update total correctly when views are updated via setter")
    void testSetViewsUpdatesTotal() {
        ViewNameResponse response = new ViewNameResponse();

        List<Map<String, Object>> views = new ArrayList<>();
        views.add(Map.of("view_id", "v1", "view_name", "Alpha"));

        response.setViews(views);
        assertEquals(1, response.getTotal());

        views.add(Map.of("view_id", "v2", "view_name", "Beta"));
        response.setViews(views);
        assertEquals(2, response.getTotal(), "Total should update to reflect new list size");
    }
}
