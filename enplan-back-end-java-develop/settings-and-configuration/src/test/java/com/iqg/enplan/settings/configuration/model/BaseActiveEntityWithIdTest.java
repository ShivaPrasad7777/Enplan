package com.iqg.enplan.settings.configuration.model;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.time.LocalDateTime;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Test class for BaseActiveEntityWithId.
 * Since BaseActiveEntityWithId is abstract, we test it through a concrete implementation.
 */
class BaseActiveEntityWithIdTest {

    // Create a concrete implementation for testing
    static class TestActiveEntityWithId extends BaseActiveEntityWithId {
        private String name;
        
        public String getName() {
            return name;
        }
        
        public void setName(String name) {
            this.name = name;
        }
    }

    private TestActiveEntityWithId entity;

    @BeforeEach
    void setUp() {
        entity = new TestActiveEntityWithId();
    }

    @Test
    @DisplayName("Test id getter and setter")
    void testIdGetterAndSetter() {
        entity.setId(1L);
        assertEquals(1L, entity.getId());
        
        entity.setId(999L);
        assertEquals(999L, entity.getId());
    }

    @Test
    @DisplayName("Test isActive getter and setter")
    void testIsActiveGetterAndSetter() {
        entity.setIsActive(true);
        assertTrue(entity.getIsActive());
        
        entity.setIsActive(false);
        assertFalse(entity.getIsActive());
    }

    @Test
    @DisplayName("Test isActive defaults to true")
    void testIsActiveDefaultValue() {
        TestActiveEntityWithId newEntity = new TestActiveEntityWithId();
        assertTrue(newEntity.getIsActive());
    }

    @Test
    @DisplayName("Test inherited audit fields")
    void testInheritedAuditFields() {
        LocalDateTime now = LocalDateTime.now();
        entity.setCreatedAt(now);
        entity.setUpdatedAt(now);

        assertEquals(now, entity.getCreatedAt());
        assertEquals(now, entity.getUpdatedAt());
    }

    @Test
    @DisplayName("Test all fields together")
    void testAllFieldsTogether() {
        LocalDateTime now = LocalDateTime.now();
        entity.setId(42L);
        entity.setIsActive(false);
        entity.setCreatedAt(now);
        entity.setUpdatedAt(now);
        entity.setName("Test Active Entity With Id");

        assertEquals(42L, entity.getId());
        assertFalse(entity.getIsActive());
        assertEquals(now, entity.getCreatedAt());
        assertEquals(now, entity.getUpdatedAt());
        assertEquals("Test Active Entity With Id", entity.getName());
    }

    @Test
    @DisplayName("Test id can be null")
    void testIdCanBeNull() {
        entity.setId(null);
        assertNull(entity.getId());
    }

    @Test
    @DisplayName("Test isActive can be null")
    void testIsActiveCanBeNull() {
        entity.setIsActive(null);
        assertNull(entity.getIsActive());
    }
}

