package com.iqg.enplan.commons.dto;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

/**
 * Unit test class for {@link MasterRelationshipResponse}.
 * <p>
 * Tests constructors and getter/setter methods for correct behavior.
 * </p>
 */
class MasterRelationshipResponseTest {

    /**
     * Tests the no-argument constructor and setter methods.
     * Verifies that fields can be set and retrieved correctly.
     */
    @Test
    void testNoArgsConstructorAndSetters() {
        MasterRelationshipResponse response = new MasterRelationshipResponse();
        response.setStatus(200);
        response.setMessage("Success");

        assertEquals(200, response.getStatus());
        assertEquals("Success", response.getMessage());
    }

    /**
     * Tests the all-arguments constructor.
     * Verifies that the fields are initialized correctly via constructor.
     */
    @Test
    void testAllArgsConstructor() {
        MasterRelationshipResponse response = new MasterRelationshipResponse(400, "Failure");

        assertEquals(400, response.getStatus());
        assertEquals("Failure", response.getMessage());
    }
}
