package com.iqg.enplan.commons.model;

import com.iqg.enplan.commons.dto.ReplaceRelationResponse;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Unit tests for {@link ReplaceRelationResponse} DTO class.
 */
class ReplaceRelationResponseTest {

    /**
     * Tests default constructor.
     * Ensures all fields are initialized with default values.
     */
    @Test
    void testDefaultConstructor() {
        ReplaceRelationResponse response = new ReplaceRelationResponse();

        assertFalse(response.isReplaced(), "Replaced should be false by default");
        assertNull(response.getMessage(), "Message should be null by default");
        assertNull(response.getOldRelation(), "Old relation should be null by default");
        assertNull(response.getNewRelation(), "New relation should be null by default");
    }

    /**
     * Tests all-arguments constructor.
     * Ensures fields are correctly set through the constructor.
     */
    @Test
    void testAllArgsConstructor() {
        ReplaceRelationResponse response = new ReplaceRelationResponse(
                true,
                "Replacement successful",
                "ViewA -> ViewB",
                "ViewA -> ViewZ"
        );

        assertTrue(response.isReplaced());
        assertEquals("Replacement successful", response.getMessage());
        assertEquals("ViewA -> ViewB", response.getOldRelation());
        assertEquals("ViewA -> ViewZ", response.getNewRelation());
    }

    /**
     * Tests setting and getting the 'replaced' flag.
     */
    @Test
    void testSetAndGetReplaced() {
        ReplaceRelationResponse response = new ReplaceRelationResponse();
        response.setReplaced(true);

        assertTrue(response.isReplaced());
    }

    /**
     * Tests setting and getting the message.
     */
    @Test
    void testSetAndGetMessage() {
        ReplaceRelationResponse response = new ReplaceRelationResponse();
        response.setMessage("Operation completed");

        assertEquals("Operation completed", response.getMessage());
    }

    /**
     * Tests setting and getting the old relation.
     */
    @Test
    void testSetAndGetOldRelation() {
        ReplaceRelationResponse response = new ReplaceRelationResponse();
        response.setOldRelation("ViewA -> ViewB");

        assertEquals("ViewA -> ViewB", response.getOldRelation());
    }

    /**
     * Tests setting and getting the new relation.
     */
    @Test
    void testSetAndGetNewRelation() {
        ReplaceRelationResponse response = new ReplaceRelationResponse();
        response.setNewRelation("ViewA -> ViewZ");

        assertEquals("ViewA -> ViewZ", response.getNewRelation());
    }
}