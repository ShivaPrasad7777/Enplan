package com.iqg.enplan.commons.model;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

/**
 * Unit tests for {@link SaveDataRequest} DTO class.
 * <p>
 * Validates constructor behavior, getters, setters, {@code toString()}, {@code equals()}, and {@code hashCode()} methods.
 * </p>
 */
class SaveDataRequestTest {

    /**
     * Tests the all-arguments constructor and verifies the getter methods.
     * Ensures that provided parent and child view names are correctly set and retrieved.
     */
    @Test
    void testAllArgsConstructorAndGetters() {
        SaveDataRequest request = new SaveDataRequest("ParentA", "ChildA");

        assertEquals("ParentA", request.getParentViewName());
        assertEquals("ChildA", request.getChildViewName());
    }

    /**
     * Tests the no-arguments constructor along with setter methods.
     * Validates that parent and child view names can be updated and retrieved correctly.
     */
    @Test
    void testNoArgsConstructorAndSetters() {
        SaveDataRequest request = new SaveDataRequest();

        request.setParentViewName("ParentB");
        request.setChildViewName("ChildB");

        assertEquals("ParentB", request.getParentViewName());
        assertEquals("ChildB", request.getChildViewName());
    }

    /**
     * Tests the {@code toString()} method of {@link SaveDataRequest}.
     * Verifies that the returned string contains both parent and child view names.
     */
    @Test
    void testToString() {
        SaveDataRequest request = new SaveDataRequest("P", "C");

        String str = request.toString();
        assertTrue(str.contains("parentViewName=P"));
        assertTrue(str.contains("childViewName=C"));
    }

    /**
     * Tests {@code equals()} and {@code hashCode()} methods.
     * Ensures that two objects with the same data are considered equal,
     * and their hash codes match. Also verifies inequality for different data.
     */
    @Test
    void testEqualsAndHashCode() {
        SaveDataRequest request1 = new SaveDataRequest("X", "Y");
        SaveDataRequest request2 = new SaveDataRequest("X", "Y");
        SaveDataRequest request3 = new SaveDataRequest("X", "Z");

        assertEquals(request1, request2);
        assertEquals(request1.hashCode(), request2.hashCode());
        assertNotEquals(request1, request3);
    }
    /*
  Tests null input for parent and child view names in all-args constructor.
  Ensures that null values can be handled correctly.
*/
    @Test
    void testAllArgsConstructorWithNullValues() {
        SaveDataRequest request = new SaveDataRequest(null, null);

        assertNull(request.getParentViewName());
        assertNull(request.getChildViewName());
    }

    /*
      Tests equality and hash code with null values.
      Verifies that objects with null values are handled correctly in equals and hashCode methods.
    */
    @Test
    void testEqualsAndHashCodeWithNullValues() {
        SaveDataRequest request1 = new SaveDataRequest(null, null);
        SaveDataRequest request2 = new SaveDataRequest(null, null);
        SaveDataRequest request3 = new SaveDataRequest("X", null);

        assertEquals(request1, request2);
        assertEquals(request1.hashCode(), request2.hashCode());
        assertNotEquals(request1, request3);
    }

    /*
      Tests edge cases with empty strings for parent and child view names.
      Ensures that empty strings are handled correctly in constructors and setters.
    */
    @Test
    void testConstructorAndSettersWithEmptyStrings() {
        SaveDataRequest request1 = new SaveDataRequest("", "");
        assertEquals("", request1.getParentViewName());
        assertEquals("", request1.getChildViewName());

        SaveDataRequest request2 = new SaveDataRequest();
        request2.setParentViewName("");
        request2.setChildViewName("");
        assertEquals("", request2.getParentViewName());
        assertEquals("", request2.getChildViewName());
    }

    /*
      Tests the toString() method with empty and null values.
      Verifies that the toString() method handles different input scenarios.
    */
    @Test
    void testToStringWithEmptyAndNullValues() {
        SaveDataRequest request1 = new SaveDataRequest("", "");
        String str1 = request1.toString();
        assertTrue(str1.contains("parentViewName="));
        assertTrue(str1.contains("childViewName="));

        SaveDataRequest request2 = new SaveDataRequest(null, null);
        String str2 = request2.toString();
        assertTrue(str2.contains("parentViewName=null"));
        assertTrue(str2.contains("childViewName=null"));
    }

    /*
      Tests different combinations of parent and child view names.
      Ensures that equals() and hashCode() work correctly with various input combinations.
    */
    @Test
    void testEqualsAndHashCodeWithDifferentCombinations() {
        SaveDataRequest request1 = new SaveDataRequest("A", "B");
        SaveDataRequest request2 = new SaveDataRequest("A", "C");
        SaveDataRequest request3 = new SaveDataRequest("B", "B");

        assertNotEquals(request1, request2);
        assertNotEquals(request1, request3);
        assertNotEquals(request1.hashCode(), request2.hashCode());
        assertNotEquals(request1.hashCode(), request3.hashCode());
    }

    /*
      Tests that SaveDataRequest objects are not equal to objects of different types.
      Verifies that equals() method correctly handles comparison with non-SaveDataRequest objects.
    */
    @Test
    void testEqualsWithDifferentObjectTypes() {
        SaveDataRequest request = new SaveDataRequest("X", "Y");
        Object differentObject = new Object();

        assertNotEquals(request, differentObject);
    }

    /*
      Tests self-equality and reflexivity of SaveDataRequest.
      Ensures that an object is always equal to itself.
    */
    @Test
    void testSelfEquality() {
        SaveDataRequest request = new SaveDataRequest("A", "B");

        assertEquals(request, request);
        assertEquals(request.hashCode(), request.hashCode());
    }
    /*
  Tests deep copy and cloning behavior of SaveDataRequest.
  Verifies that modifying a copied object does not affect the original object.
*/
    @Test
    void testObjectIndependence() {
        // Original object
        SaveDataRequest originalRequest = new SaveDataRequest("Original", "Parent");

        // Create a new object with same values
        SaveDataRequest copiedRequest = new SaveDataRequest(
                originalRequest.getParentViewName(),
                originalRequest.getChildViewName()
        );

        // Modify copied object
        copiedRequest.setParentViewName("Modified");

        // Verify original object remains unchanged
        assertEquals("Original", originalRequest.getParentViewName());
        assertNotEquals(originalRequest.getParentViewName(), copiedRequest.getParentViewName());
    }

    /*
      Tests boundary conditions and input validation for view names.
      Verifies handling of extremely long or special character view names.
    */
    @Test
    void testBoundaryConditionsAndSpecialCharacters() {
        // Test with very long view names
        String longViewName = "A".repeat(1000); // 1000 character long name
        SaveDataRequest longNameRequest = new SaveDataRequest(longViewName, longViewName);

        assertEquals(longViewName, longNameRequest.getParentViewName());
        assertEquals(longViewName, longNameRequest.getChildViewName());

        // Test with special characters and unicode
        String specialCharViewName = "View_Name@#$%^&*()_+日本語";
        SaveDataRequest specialCharRequest = new SaveDataRequest(specialCharViewName, specialCharViewName);

        assertEquals(specialCharViewName, specialCharRequest.getParentViewName());
        assertEquals(specialCharViewName, specialCharRequest.getChildViewName());

        // Verify that special characters are preserved in equals and hashCode
        SaveDataRequest sameSpecialCharRequest = new SaveDataRequest(specialCharViewName, specialCharViewName);

        assertEquals(specialCharRequest, sameSpecialCharRequest);
        assertEquals(specialCharRequest.hashCode(), sameSpecialCharRequest.hashCode());
    }
    /*
     * Comprehensive equals() method test with multiple comparison scenarios
     */
    @Test
    void testEqualsMethodComprehensively() {
        SaveDataRequest request1 = new SaveDataRequest("Parent1", "Child1");
        SaveDataRequest request2 = new SaveDataRequest("Parent1", "Child1");
        SaveDataRequest request3 = new SaveDataRequest("Parent2", "Child2");

        // Reflexive: An object must be equal to itself
        assertEquals(request1, request1);

        // Symmetric: If a.equals(b), then b.equals(a)
        assertEquals(request1, request2);
        assertEquals(request2, request1);

        // Consistent: Multiple invocations return same result
        assertEquals(request1, request2);
        assertEquals(request1, request2);

        // Non-null comparison
        assertNotEquals(null, request1);

        // Different objects are not equal
        assertNotEquals(request1, request3);
    }

    /*
     * Comprehensive hashCode() method test with multiple scenarios
     */
    @Test
    void testHashCodeMethodComprehensively() {
        SaveDataRequest request1 = new SaveDataRequest("Parent1", "Child1");
        SaveDataRequest request2 = new SaveDataRequest("Parent1", "Child1");
        SaveDataRequest request3 = new SaveDataRequest("Parent2", "Child2");

        // Consistent: Same object always returns same hashCode
        int hashCode1 = request1.hashCode();
        int hashCode2 = request1.hashCode();
        assertEquals(hashCode1, hashCode2);

        // Equal objects must have same hashCode
        assertEquals(request1.hashCode(), request2.hashCode());

        // Different objects should have different hashCodes
        assertNotEquals(request1.hashCode(), request3.hashCode());
    }
    @Test
    void testComprehensiveCoverageScenarios() {
        // Scenario 1: Verify object creation with different input combinations
        SaveDataRequest request1 = new SaveDataRequest("Parent1", "Child1");
        SaveDataRequest request2 = new SaveDataRequest("Parent1", "Child1");
        SaveDataRequest request3 = new SaveDataRequest(null, null);

        // Scenario 2: Comprehensive equality and hash code verification
        assertEquals(request1, request2);
        assertEquals(request1.hashCode(), request2.hashCode());
        assertNotEquals(request1, request3);
        assertNotEquals(null, request1);

        // Scenario 3: Verify toString() method includes all fields
        String toString = request1.toString();
        assertTrue(toString.contains("parentViewName=Parent1"));
        assertTrue(toString.contains("childViewName=Child1"));

        // Scenario 4: Verify setter methods work independently
        SaveDataRequest request5 = new SaveDataRequest();
        request5.setParentViewName("NewParent");
        request5.setChildViewName("NewChild");
        assertEquals("NewParent", request5.getParentViewName());
        assertEquals("NewChild", request5.getChildViewName());

        // Scenario 5: Edge case with special characters and long strings
        String specialChars = "!@#$%^&*()_+";
        String longString = "A".repeat(1000);
        SaveDataRequest request6 = new SaveDataRequest(specialChars, longString);
        assertEquals(specialChars, request6.getParentViewName());
        assertEquals(longString, request6.getChildViewName());

        // Scenario 6: Verify different object instances are not equal
        SaveDataRequest request7 = new SaveDataRequest("Different1", "Different2");
        assertNotEquals(request1, request7);
        assertNotEquals(request1.hashCode(), request7.hashCode());
    }
}