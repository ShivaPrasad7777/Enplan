package com.iqg.enplan.settings.configuration.model;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.time.LocalDateTime;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Test class for BaseEntity.
 * Since BaseEntity is abstract, we test it through a concrete implementation.
 */
class BaseEntityTest {

    // Create a concrete implementation for testing
    static class TestEntity extends BaseEntity {
        private String name;
        
        public String getName() {
            return name;
        }
        
        public void setName(String name) {
            this.name = name;
        }
    }

    private TestEntity entity;

    @BeforeEach
    void setUp() {
        entity = new TestEntity();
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
    @DisplayName("Test id can be null")
    void testIdCanBeNull() {
        entity.setId(null);
        assertNull(entity.getId());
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
        entity.setCreatedAt(now);
        entity.setUpdatedAt(now);
        entity.setName("Test Entity");

        assertEquals(42L, entity.getId());
        assertEquals(now, entity.getCreatedAt());
        assertEquals(now, entity.getUpdatedAt());
        assertEquals("Test Entity", entity.getName());
    }
}

