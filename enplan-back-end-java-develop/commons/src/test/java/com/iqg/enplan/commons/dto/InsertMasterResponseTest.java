package com.iqg.enplan.commons.dto;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

/**
 * Unit tests for the {@link InsertMasterResponse} class.
 *
 * This test suite verifies the correct behavior of constructors, getters, and setters
 * in the InsertMasterResponse DTO, which is used to represent the result of inserting
 * a new master view in a hierarchical relationship.
 */
class InsertMasterResponseTest {

    /**
     * Tests setting and getting values using the no-argument constructor
     * and setters of the InsertMasterResponse class.
     */
    @Test
    void testNoArgsConstructorAndSetters() {
        InsertMasterResponse response = new InsertMasterResponse();
        response.setInserted(true);
        response.setMessage("Inserted successfully");

        assertTrue(response.isInserted(), "The 'inserted' flag should be true.");
        assertEquals("Inserted successfully", response.getMessage(), "The message should match the set value.");
    }

    /**
     * Tests the all-arguments constructor to ensure that both fields
     * are correctly initialized.
     */
    @Test
    void testAllArgsConstructor() {
        InsertMasterResponse response = new InsertMasterResponse(false, "Insertion failed");

        assertFalse(response.isInserted(), "The 'inserted' flag should be false.");
        assertEquals("Insertion failed", response.getMessage(), "The message should match the constructor value.");
    }

    /**
     * Tests updating the message field after initialization.
     */
    @Test
    void testUpdateMessage() {
        InsertMasterResponse response = new InsertMasterResponse(true, "Initial message");
        response.setMessage("Updated message");

        assertEquals("Updated message", response.getMessage(), "The message should reflect the updated value.");
    }

    /**
     * Tests updating the inserted flag after initialization.
     */
    @Test
    void testUpdateInsertedFlag() {
        InsertMasterResponse response = new InsertMasterResponse(false, "Initial");
        response.setInserted(true);

        assertTrue(response.isInserted(), "The 'inserted' flag should be updated to true.");
    }
}
