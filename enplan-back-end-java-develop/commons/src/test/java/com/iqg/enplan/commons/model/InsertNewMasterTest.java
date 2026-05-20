package com.iqg.enplan.commons.model;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

/**
 * Unit tests for {@link InsertNewMaster}.
 *
 * <p>These tests verify the correct behavior of constructors,
 * getters, and setters for the InsertNewMaster model class.</p>
 */
 class InsertNewMasterTest {

    /**
     * Tests that values can be correctly set using the no-args constructor and setters.
     */
    @Test
    void testNoArgsConstructorAndSetters() {
        InsertNewMaster insert = new InsertNewMaster();
        insert.setParentViewName("parent_view");
        insert.setNewViewName("middle_view");
        insert.setChildViewName("child_view");

        assertEquals("parent_view", insert.getParentViewName(), "Parent view name should be set correctly");
        assertEquals("middle_view", insert.getNewViewName(), "New view name should be set correctly");
        assertEquals("child_view", insert.getChildViewName(), "Child view name should be set correctly");
    }

    /**
     * Tests that all fields are initialized correctly via the all-arguments constructor.
     */
    @Test
    void testAllArgsConstructor() {
        InsertNewMaster insert = new InsertNewMaster("P1", "N1", "C1");

        assertEquals("P1", insert.getParentViewName(), "Parent view name should be initialized correctly");
        assertEquals("N1", insert.getNewViewName(), "New view name should be initialized correctly");
        assertEquals("C1", insert.getChildViewName(), "Child view name should be initialized correctly");
    }

    /**
     * Tests updating the values after object creation.
     */
    @Test
    void testUpdateValues() {
        InsertNewMaster insert = new InsertNewMaster("P", "N", "C");
        insert.setNewViewName("UpdatedNewView");
        insert.setParentViewName("UpdatedParent");
        insert.setChildViewName("UpdatedChild");

        assertEquals("UpdatedNewView", insert.getNewViewName());
        assertEquals("UpdatedParent", insert.getParentViewName());
        assertEquals("UpdatedChild", insert.getChildViewName());
    }
}
