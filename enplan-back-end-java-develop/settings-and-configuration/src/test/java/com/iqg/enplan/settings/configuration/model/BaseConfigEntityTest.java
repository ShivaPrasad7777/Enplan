package com.iqg.enplan.settings.configuration.model;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.time.LocalDateTime;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Test class for BaseConfigEntity.
 * Since BaseConfigEntity is abstract, we test it through a concrete implementation.
 */
class BaseConfigEntityTest {

    // Create a concrete implementation for testing
    static class TestConfigEntity extends BaseConfigEntity {
        private String name;
        
        public String getName() {
            return name;
        }
        
        public void setName(String name) {
            this.name = name;
        }
    }

    private TestConfigEntity entity;

    @BeforeEach
    void setUp() {
        entity = new TestConfigEntity();
    }

    @Test
    @DisplayName("Test configId getter and setter")
    void testConfigIdGetterAndSetter() {
        entity.setConfigId(1L);
        assertEquals(1L, entity.getConfigId());
        
        entity.setConfigId(999L);
        assertEquals(999L, entity.getConfigId());
    }

    @Test
    @DisplayName("Test configId can be null")
    void testConfigIdCanBeNull() {
        entity.setConfigId(null);
        assertNull(entity.getConfigId());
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
        entity.setConfigId(42L);
        entity.setCreatedAt(now);
        entity.setUpdatedAt(now);
        entity.setName("Test Config Entity");

        assertEquals(42L, entity.getConfigId());
        assertEquals(now, entity.getCreatedAt());
        assertEquals(now, entity.getUpdatedAt());
        assertEquals("Test Config Entity", entity.getName());
    }
}

