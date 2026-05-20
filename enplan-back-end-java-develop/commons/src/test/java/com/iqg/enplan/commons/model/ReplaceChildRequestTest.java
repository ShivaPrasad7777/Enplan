package com.iqg.enplan.commons.model;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Unit tests for {@link ReplaceChildRequest} model class.
 */
class ReplaceChildRequestTest {

    /**
     * Test default constructor and default values.
     * Ensures fields are initialized as null.
     */
    @Test
    void testDefaultConstructor() {
        ReplaceChildRequest request = new ReplaceChildRequest();
        assertNull(request.getParentMaster(), "Parent master should be null by default");
        assertNull(request.getOldChildMaster(), "Old child master should be null by default");
        assertNull(request.getNewChildMaster(), "New child master should be null by default");
    }

    /**
     * Test all-arguments constructor.
     * Ensures values are set correctly via constructor.
     */
    @Test
    void testAllArgsConstructor() {
        ReplaceChildRequest request = new ReplaceChildRequest("ViewA", "ViewB", "ViewZ");

        assertEquals("ViewA", request.getParentMaster());
        assertEquals("ViewB", request.getOldChildMaster());
        assertEquals("ViewZ", request.getNewChildMaster());
    }

    /**
     * Test setter and getter for parentMaster.
     */
    @Test
    void testSetAndGetParentMaster() {
        ReplaceChildRequest request = new ReplaceChildRequest();
        request.setParentMaster("ViewX");

        assertEquals("ViewX", request.getParentMaster());
    }

    /**
     * Test setter and getter for oldChildMaster.
     */
    @Test
    void testSetAndGetOldChildMaster() {
        ReplaceChildRequest request = new ReplaceChildRequest();
        request.setOldChildMaster("ViewY");

        assertEquals("ViewY", request.getOldChildMaster());
    }

    /**
     * Test setter and getter for newChildMaster.
     */
    @Test
    void testSetAndGetNewChildMaster() {
        ReplaceChildRequest request = new ReplaceChildRequest();
        request.setNewChildMaster("ViewZ");
        assertEquals("ViewZ", request.getNewChildMaster());
    }
}
