package com.iqg.enplan.settings.configuration.model;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.time.LocalDateTime;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Test class for BaseActiveEntity.
 * Since BaseActiveEntity is abstract, we test it through a concrete implementation.
 */
class BaseActiveEntityTest {

    // Create a concrete implementation for testing
    static class TestActiveEntity extends BaseActiveEntity {
        private String name;
        
        public String getName() {
            return name;
        }
        
        public void setName(String name) {
            this.name = name;
        }
    }

    private TestActiveEntity entity;

    @BeforeEach
    void setUp() {
        entity = new TestActiveEntity();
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
        TestActiveEntity newEntity = new TestActiveEntity();
        assertTrue(newEntity.getIsActive());
    }

    @Test
    @DisplayName("Test isActive can be null")
    void testIsActiveCanBeNull() {
        entity.setIsActive(null);
        assertNull(entity.getIsActive());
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
        entity.setIsActive(false);
        entity.setCreatedAt(now);
        entity.setUpdatedAt(now);
        entity.setName("Test Active Entity");

        assertFalse(entity.getIsActive());
        assertEquals(now, entity.getCreatedAt());
        assertEquals(now, entity.getUpdatedAt());
        assertEquals("Test Active Entity", entity.getName());
    }

    @Test
    @DisplayName("equals and hashCode behavior: null, different class, subclass, and equal fields")
    void testEqualsAndHashCodeBranches() {
        LocalDateTime now = LocalDateTime.now();

        // base instance
        TestActiveEntity a = new TestActiveEntity();
        a.setName("A");
        a.setCreatedAt(now);
        a.setUpdatedAt(now);

        // same-class instance with identical audit fields -> super.equals should return true
        TestActiveEntity b = new TestActiveEntity();
        b.setName("B"); // name is not part of BaseAuditEntity equals
        b.setCreatedAt(now);
        b.setUpdatedAt(now);

        assertTrue(a.equals(b));
        assertTrue(b.equals(a));
        assertEquals(a.hashCode(), b.hashCode());

        // different audit field -> super.equals returns false
        TestActiveEntity c = new TestActiveEntity();
        c.setCreatedAt(now.plusMinutes(1));
        c.setUpdatedAt(now.plusMinutes(1));
        assertFalse(a.equals(c));

        // comparing to null
        assertFalse(a.equals(null));

        // comparing to completely different class
        assertFalse(a.equals(new Object()));

        // comparing to an anonymous subclass instance: getClass() differs -> should be false
        TestActiveEntity anon = new TestActiveEntity() { };
        anon.setCreatedAt(now);
        anon.setUpdatedAt(now);
        assertFalse(a.equals(anon));
    }

    @Test
    @DisplayName("equals returns true for same instance (this==o)")
    void testEqualsSameInstance() {
        TestActiveEntity x = new TestActiveEntity();
        assertTrue(x.equals(x));
        assertEquals(x.hashCode(), x.hashCode());
    }

    @Test
    @DisplayName("hashCode is consistent for the same object")
    void testHashCodeConsistency() {
        TestActiveEntity entity = new TestActiveEntity();
        entity.setCreatedAt(LocalDateTime.now());
        entity.setUpdatedAt(LocalDateTime.now());

        int initialHashCode = entity.hashCode();
        assertEquals(initialHashCode, entity.hashCode());
    }

    @Test
    @DisplayName("hashCode differs for objects with different super.hashCode values")
    void testHashCodeDifference() {
        TestActiveEntity entity1 = new TestActiveEntity();
        TestActiveEntity entity2 = new TestActiveEntity();

        entity1.setCreatedAt(LocalDateTime.now());
        entity1.setUpdatedAt(LocalDateTime.now());

        entity2.setCreatedAt(LocalDateTime.now().plusMinutes(1));
        entity2.setUpdatedAt(LocalDateTime.now().plusMinutes(1));

        assertNotEquals(entity1.hashCode(), entity2.hashCode());
    }
}

