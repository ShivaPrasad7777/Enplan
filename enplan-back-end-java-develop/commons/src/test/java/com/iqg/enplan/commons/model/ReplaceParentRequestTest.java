package com.iqg.enplan.commons.model;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Unit tests for {@link ReplaceParentRequest}.
 */
 class ReplaceParentRequestTest {

    /**
     * Tests the getters and setters of the ReplaceParentRequest model.
     * Ensures values are correctly assigned and retrieved.
     */
    @Test
    void testGettersAndSetters() {
        ReplaceParentRequest request = new ReplaceParentRequest();

        request.setOldParentMaster("OldParent");
        request.setNewParentMaster("NewParent");
        request.setChildMaster("Child");

        assertEquals("OldParent", request.getOldParentMaster());
        assertEquals("NewParent", request.getNewParentMaster());
        assertEquals("Child", request.getChildMaster());
    }
}
