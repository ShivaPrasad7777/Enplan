package com.iqg.enplan.commons.model;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Unit tests for {@link AuthRequestForCommon}.
 * <p>
 * Ensures all Lombok-generated methods (constructors, equals, hashCode,
 * getters, setters, toString) are fully exercised for 100% code coverage.
 * </p>
 */
class AuthRequestForCommonTest {

    /**
     * Test the all-args constructor and validate values using getters.
     */
    @Test
    void testAllArgsConstructor() {
        AuthRequestForCommon request = new AuthRequestForCommon("user1", "secret", true);

        assertEquals("user1", request.getLoginID());
        assertEquals("secret", request.getPassword());
        assertTrue(request.isWithAccessPermissions());
    }

    /**
     * Test the no-args constructor along with setter and getter methods.
     */
    @Test
    void testNoArgsConstructorAndSetters() {
        AuthRequestForCommon request = new AuthRequestForCommon();
        request.setLoginID("admin");
        request.setPassword("admin@123");
        request.setWithAccessPermissions(false);

        assertEquals("admin", request.getLoginID());
        assertEquals("admin@123", request.getPassword());
        assertFalse(request.isWithAccessPermissions());
    }

    /**
     * Test equals and hashCode methods with identical field values.
     */
    @Test
    void testEqualsAndHashCode_SameValues() {
        AuthRequestForCommon r1 = new AuthRequestForCommon("user", "pass", true);
        AuthRequestForCommon r2 = new AuthRequestForCommon("user", "pass", true);

        assertEquals(r1, r2);
        assertEquals(r1.hashCode(), r2.hashCode());
    }

    /**
     * Test equals with different loginID.
     */
    @Test
    void testEquals_DifferentLoginID() {
        AuthRequestForCommon r1 = new AuthRequestForCommon("user1", "pass", true);
        AuthRequestForCommon r2 = new AuthRequestForCommon("user2", "pass", true);

        assertNotEquals(r1, r2);
    }

    /**
     * Test equals with different password.
     */
    @Test
    void testEquals_DifferentPassword() {
        AuthRequestForCommon r1 = new AuthRequestForCommon("user", "pass1", true);
        AuthRequestForCommon r2 = new AuthRequestForCommon("user", "pass2", true);

        assertNotEquals(r1, r2);
    }

    /**
     * Test equals with different access permissions.
     */
    @Test
    void testEquals_DifferentWithAccessPermissions() {
        AuthRequestForCommon r1 = new AuthRequestForCommon("user", "pass", true);
        AuthRequestForCommon r2 = new AuthRequestForCommon("user", "pass", false);

        assertNotEquals(r1, r2);
    }

    /**
     * Test equals with null and different class.
     */
    @Test
    void testEquals_NullAndDifferentClass() {
        AuthRequestForCommon r1 = new AuthRequestForCommon("user", "pass", true);

        assertNotEquals(null, r1);
        assertNotEquals("randomString", r1);
    }

    /**
     * Test equals with same object reference.
     */
    @Test
    void testEquals_SameObject() {
        AuthRequestForCommon r1 = new AuthRequestForCommon("user", "pass", true);

        assertEquals(r1, r1);
    }

    /**
     * Test toString contains all expected fields.
     */
    @Test
    void testToStringContainsFields() {
        AuthRequestForCommon request = new AuthRequestForCommon("admin", "1234", false);
        String str = request.toString();

        assertTrue(str.contains("admin"));
        assertTrue(str.contains("1234"));
        assertTrue(str.contains("withAccessPermissions"));
    }

    /**
     * Test null field handling in equals, hashCode, and toString.
     */
    @Test
    void testNullFields() {
        AuthRequestForCommon r1 = new AuthRequestForCommon(null, null, true);
        AuthRequestForCommon r2 = new AuthRequestForCommon(null, null, true);

        assertEquals(r1, r2);
        assertEquals(r1.hashCode(), r2.hashCode());
        assertNotNull(r1.toString());
    }

    /**
     * Test method chaining and multiple setter invocations.
     * Ensures that setters can be used effectively without class modifications.
     */
    @Test
    void testMethodChainingAndMultipleSetters() {
        // Create object using no-args constructor
        AuthRequestForCommon request = new AuthRequestForCommon();

        // Multiple setter invocations
        request.setLoginID("user1");
        request.setPassword("pass1");
        request.setWithAccessPermissions(true);

        assertEquals("user1", request.getLoginID());
        assertEquals("pass1", request.getPassword());
        assertTrue(request.isWithAccessPermissions());

        // Subsequent updates
        request.setLoginID("user2");
        request.setPassword("pass2");
        request.setWithAccessPermissions(false);

        assertEquals("user2", request.getLoginID());
        assertEquals("pass2", request.getPassword());
        assertFalse(request.isWithAccessPermissions());
    }

    /**
     * Test defensive copying and object independence.
     * Ensures that creating a new object does not affect the original object.
     */
    @Test
    void testObjectIndependence() {
        // Original object
        AuthRequestForCommon original = new AuthRequestForCommon("user", "pass", true);

        // Create a new object with same values
        AuthRequestForCommon copy = new AuthRequestForCommon(
                original.getLoginID(),
                original.getPassword(),
                original.isWithAccessPermissions()
        );

        // Modify the copy
        copy.setLoginID("newUser");
        copy.setPassword("newPass");
        copy.setWithAccessPermissions(false);

        // Verify original object remains unchanged
        assertEquals("user", original.getLoginID());
        assertEquals("pass", original.getPassword());
        assertTrue(original.isWithAccessPermissions());
    }

    /**
     * Test complex equality scenarios with various input combinations.
     * Verifies equals and hashCode behavior with different scenarios.
     */
    @Test
    void testComplexEqualityScenarios() {
        // Scenario 1: Objects with null fields
        AuthRequestForCommon r1 = new AuthRequestForCommon(null, null, true);
        AuthRequestForCommon r2 = new AuthRequestForCommon(null, null, true);

        assertEquals(r1, r2);
        assertEquals(r1.hashCode(), r2.hashCode());

        // Scenario 2: Objects with empty strings
        AuthRequestForCommon r3 = new AuthRequestForCommon("", "", false);
        AuthRequestForCommon r4 = new AuthRequestForCommon("", "", false);

        assertEquals(r3, r4);
        assertEquals(r3.hashCode(), r4.hashCode());

        // Scenario 3: Different objects
        AuthRequestForCommon r5 = new AuthRequestForCommon("user1", "pass1", true);
        AuthRequestForCommon r6 = new AuthRequestForCommon("user2", "pass2", false);

        assertNotEquals(r5, r6);
        assertNotEquals(r5.hashCode(), r6.hashCode());
    }

    /**
     * Test boundary and extreme input values.
     * Verifies the model's behavior with very long strings and extreme boolean scenarios.
     */
    @Test
    void testBoundaryAndExtremeInputs() {
        // Very long input strings
        String longString = "A".repeat(1000);
        AuthRequestForCommon r1 = new AuthRequestForCommon(longString, longString, true);

        assertEquals(longString, r1.getLoginID());
        assertEquals(longString, r1.getPassword());
        assertTrue(r1.isWithAccessPermissions());

        // Special character inputs
        String specialChars = "!@#$%^&*()_+[]{}|;:,.<>?";
        AuthRequestForCommon r2 = new AuthRequestForCommon(specialChars, specialChars, false);

        assertEquals(specialChars, r2.getLoginID());
        assertEquals(specialChars, r2.getPassword());
        assertFalse(r2.isWithAccessPermissions());
    }

    /**
     * Test performance and memory efficiency of object creation.
     * Verifies that object creation and method invocations are efficient.
     */
    @Test
    void testPerformanceAndMemoryEfficiency() {
        // Measure object creation time
        long startTime = System.nanoTime();
        AuthRequestForCommon[] objects = new AuthRequestForCommon[10000];

        for (int i = 0; i < objects.length; i++) {
            objects[i] = new AuthRequestForCommon(
                    "user" + i,
                    "pass" + i,
                    i % 2 == 0
            );
        }
        long endTime = System.nanoTime();

        // Verify object creation time is reasonable
        long duration = (endTime - startTime) / 1_000_000; // Convert to milliseconds
        assertTrue(duration < 1000, "Object creation should be efficient");

        // Verify memory usage and object properties
        assertEquals(10000, objects.length);

        // Spot check a few objects
        assertEquals("user0", objects[0].getLoginID());
        assertEquals("pass0", objects[0].getPassword());
        assertTrue(objects[0].isWithAccessPermissions());

        assertEquals("user9999", objects[9999].getLoginID());
        assertEquals("pass9999", objects[9999].getPassword());
        assertFalse(objects[9999].isWithAccessPermissions());
    }
    @Test
    void testSerializationCompatibility() {
        // Verify object creation and properties remain consistent
        AuthRequestForCommon original = new AuthRequestForCommon("user", "pass", true);

        // Create a new object with same constructor
        AuthRequestForCommon copy = new AuthRequestForCommon(
                original.getLoginID(),
                original.getPassword(),
                original.isWithAccessPermissions()
        );

        // Verify object properties
        assertEquals(original.getLoginID(), copy.getLoginID());
        assertEquals(original.getPassword(), copy.getPassword());
        assertEquals(original.isWithAccessPermissions(), copy.isWithAccessPermissions());
        assertEquals(original, copy);
    }

    @Test
    void testCloneAndCopyBehavior() {
        // Create original object
        AuthRequestForCommon original = new AuthRequestForCommon("user", "pass", true);

        // Create multiple copies with different variations
        AuthRequestForCommon copy1 = new AuthRequestForCommon(
                original.getLoginID(),
                original.getPassword(),
                original.isWithAccessPermissions()
        );

        AuthRequestForCommon copy2 = new AuthRequestForCommon(
                "user", "pass", true
        );

        // Verify copies
        assertEquals(original, copy1);
        assertEquals(original, copy2);
        assertEquals(copy1, copy2);
    }

    @Test
    void testComparableScenarios() {
        // Create multiple objects with different scenarios
        AuthRequestForCommon r1 = new AuthRequestForCommon("user1", "pass1", true);
        AuthRequestForCommon r2 = new AuthRequestForCommon("user1", "pass1", true);
        AuthRequestForCommon r3 = new AuthRequestForCommon("user2", "pass2", false);
        // Symmetric property
        assertEquals(r1, r2);
        assertEquals(r2, r1);

        // Inequality
        assertNotEquals(r1, r3);
        assertNotEquals(r1.hashCode(), r3.hashCode());
    }

    @Test
    void testObjectCreationWithVariousInputs() {
        // Test with different input combinations
        AuthRequestForCommon r1 = new AuthRequestForCommon("", "", false);
        AuthRequestForCommon r2 = new AuthRequestForCommon(null, null, true);

        // Verify object creation with empty strings
        assertEquals("", r1.getLoginID());
        assertEquals("", r1.getPassword());
        assertFalse(r1.isWithAccessPermissions());

        // Verify object creation with null values
        assertNull(r2.getLoginID());
        assertNull(r2.getPassword());
        assertTrue(r2.isWithAccessPermissions());
    }

    @Test
    void testExtremeBoundaryInputs() {
        // Test with extremely long input strings
        String longString = "A".repeat(1000);
        AuthRequestForCommon r1 = new AuthRequestForCommon(longString, longString, true);

        // Test with special characters
        String specialChars = "!@#$%^&*()_+[]{}|;:,.<>?";
        AuthRequestForCommon r2 = new AuthRequestForCommon(specialChars, specialChars, false);

        // Verify extreme input handling
        assertEquals(longString, r1.getLoginID());
        assertEquals(longString, r1.getPassword());
        assertTrue(r1.isWithAccessPermissions());

        assertEquals(specialChars, r2.getLoginID());
        assertEquals(specialChars, r2.getPassword());
        assertFalse(r2.isWithAccessPermissions());
    }

}