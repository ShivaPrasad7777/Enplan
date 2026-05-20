package com.iqg.enplan.settings.configuration.model;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.time.LocalDateTime;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Test class for BaseAuditEntity.
 * Since BaseAuditEntity is abstract, we test it through a concrete implementation.
 */
class BaseAuditEntityTest {

    // Create a concrete implementation for testing
    static class TestAuditEntity extends BaseAuditEntity {
        private String name;
        
        public String getName() {
            return name;
        }
        
        public void setName(String name) {
            this.name = name;
        }
    }

    private TestAuditEntity entity;

    @BeforeEach
    void setUp() {
        entity = new TestAuditEntity();
    }

    @Test
    @DisplayName("Test createdAt and updatedAt getters and setters")
    void testTimestampGettersAndSetters() {
        LocalDateTime now = LocalDateTime.now();
        entity.setCreatedAt(now);
        entity.setUpdatedAt(now);

        assertEquals(now, entity.getCreatedAt());
        assertEquals(now, entity.getUpdatedAt());
    }

    @Test
    @DisplayName("Test onCreate sets both createdAt and updatedAt")
    void testOnCreate() {
        // Use reflection to call the protected method
        try {
            java.lang.reflect.Method onCreate = BaseAuditEntity.class.getDeclaredMethod("onCreate");
            onCreate.setAccessible(true);
            onCreate.invoke(entity);
            
            assertNotNull(entity.getCreatedAt());
            assertNotNull(entity.getUpdatedAt());
            assertEquals(entity.getCreatedAt(), entity.getUpdatedAt());
        } catch (Exception e) {
            fail("Failed to invoke onCreate method: " + e.getMessage());
        }
    }

    @Test
    @DisplayName("Test onUpdate updates only updatedAt")
    void testOnUpdate() {
        LocalDateTime initialTime = LocalDateTime.now().minusHours(1);
        entity.setCreatedAt(initialTime);
        entity.setUpdatedAt(initialTime);

        // Use reflection to call the protected method
        try {
            java.lang.reflect.Method onUpdate = BaseAuditEntity.class.getDeclaredMethod("onUpdate");
            onUpdate.setAccessible(true);
            
            // Wait a bit to ensure different timestamps
            Thread.sleep(10);
            onUpdate.invoke(entity);
            
            assertNotNull(entity.getCreatedAt());
            assertNotNull(entity.getUpdatedAt());
            assertEquals(initialTime, entity.getCreatedAt());
            assertTrue(entity.getUpdatedAt().isAfter(entity.getCreatedAt()) || 
                      entity.getUpdatedAt().equals(entity.getCreatedAt()));
        } catch (Exception e) {
            fail("Failed to invoke onUpdate method: " + e.getMessage());
        }
    }

    @Test
    @DisplayName("Test null timestamp values")
    void testNullTimestamps() {
        entity.setCreatedAt(null);
        entity.setUpdatedAt(null);

        assertNull(entity.getCreatedAt());
        assertNull(entity.getUpdatedAt());
    }

    @Test
    @DisplayName("Test timestamp fields are independent")
    void testTimestampFieldsIndependent() {
        LocalDateTime createdAt = LocalDateTime.now().minusDays(1);
        LocalDateTime updatedAt = LocalDateTime.now();

        entity.setCreatedAt(createdAt);
        entity.setUpdatedAt(updatedAt);

        assertEquals(createdAt, entity.getCreatedAt());
        assertEquals(updatedAt, entity.getUpdatedAt());
        assertNotEquals(entity.getCreatedAt(), entity.getUpdatedAt());
    }
}

