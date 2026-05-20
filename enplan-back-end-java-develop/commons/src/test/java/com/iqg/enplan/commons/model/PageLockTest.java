package com.iqg.enplan.commons.model;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Unit tests for {@link PageLock}.
 * <p>
 * Ensures all Lombok-generated methods (constructors, equals, hashCode,
 * getters, setters, toString) are fully exercised for 100% code coverage.
 * </p>
 */
class PageLockTest {

    /**
     * Test the no-args constructor and verify default state.
     */
    @Test
    void testNoArgsConstructor() {
        // Arrange & Act
        PageLock pageLock = new PageLock();

        // Assert
        assertNull(pageLock.getPageId(), "PageId should be null by default");
        assertNull(pageLock.getParametersJson(), "ParametersJson should be null by default");
        assertFalse(pageLock.isLocked(), "Locked should be false by default");
    }

    /**
     * Test setters and getters for comprehensive coverage.
     */
    @Test
    void testSettersAndGetters() {
        // Arrange
        PageLock pageLock = new PageLock();

        // Act & Assert
        // Test pageId setter and getter
        pageLock.setPageId("testPageId");
        assertEquals("testPageId", pageLock.getPageId(), "PageId setter and getter should work correctly");

        // Test parametersJson setter and getter
        pageLock.setParametersJson("{\"key\":\"value\"}");
        assertEquals("{\"key\":\"value\"}", pageLock.getParametersJson(), "ParametersJson setter and getter should work correctly");

        // Test locked setter and getter
        pageLock.setLocked(true);
        assertTrue(pageLock.isLocked(), "Locked setter and getter should work correctly");
    }

    /**
     * Test equals and hashCode methods with identical field values.
     */
    @Test
    void testEqualsAndHashCode_SameValues() {
        PageLock r1 = new PageLock();
        r1.setPageId("page1");
        r1.setParametersJson("{\"key\":\"value\"}");
        r1.setLocked(true);

        PageLock r2 = new PageLock();
        r2.setPageId("page1");
        r2.setParametersJson("{\"key\":\"value\"}");
        r2.setLocked(true);

        assertEquals(r1, r2);
        assertEquals(r1.hashCode(), r2.hashCode());
    }

    /**
     * Test equals method with different input scenarios.
     */
    @Test
    void testEqualityScenarios() {
        // Scenario 1: Different pageId
        PageLock r1 = new PageLock();
        r1.setPageId("page1");

        PageLock r2 = new PageLock();
        r2.setPageId("page2");

        assertNotEquals(r1, r2);

        // Scenario 2: Different parametersJson
        r1.setParametersJson("{\"key1\":\"value1\"}");
        r2.setPageId("page1");
        r2.setParametersJson("{\"key2\":\"value2\"}");

        assertNotEquals(r1, r2);

        // Scenario 3: Different locked status
        r1.setLocked(true);
        r2.setParametersJson("{\"key1\":\"value1\"}");
        r2.setLocked(false);

        assertNotEquals(r1, r2);
    }

    /**
     * Test toString method coverage.
     */
    @Test
    void testToString() {
        PageLock pageLock = new PageLock();
        pageLock.setPageId("testPage");
        pageLock.setParametersJson("{\"key\":\"value\"}");
        pageLock.setLocked(true);

        String toString = pageLock.toString();

        assertTrue(toString.contains("pageId=testPage"));
        assertTrue(toString.contains("parametersJson={\"key\":\"value\"}"));
        assertTrue(toString.contains("locked=true"));
    }

    /**
     * Test null and empty input scenarios.
     */
    @Test
    void testNullAndEmptyInputs() {
        // Scenario 1: Null inputs
        PageLock nullInputs = new PageLock();
        nullInputs.setPageId(null);
        nullInputs.setParametersJson(null);

        assertNull(nullInputs.getPageId());
        assertNull(nullInputs.getParametersJson());
        assertFalse(nullInputs.isLocked());

        // Scenario 2: Empty string inputs
        PageLock emptyInputs = new PageLock();
        emptyInputs.setPageId("");
        emptyInputs.setParametersJson("");

        assertEquals("", emptyInputs.getPageId());
        assertEquals("", emptyInputs.getParametersJson());
    }

    /**
     * Test boundary and extreme input values.
     */
    @Test
    void testBoundaryInputs() {
        // Scenario 1: Very long inputs
        String longString = "A".repeat(1000);
        PageLock longInputs = new PageLock();
        longInputs.setPageId(longString);
        longInputs.setParametersJson(longString);
        longInputs.setLocked(true);

        assertEquals(longString, longInputs.getPageId());
        assertEquals(longString, longInputs.getParametersJson());
        assertTrue(longInputs.isLocked());

        // Scenario 2: Special characters
        String specialChars = "!@#$%^&*()_+[]{}|;:,.<>?";
        PageLock specialInputs = new PageLock();
        specialInputs.setPageId(specialChars);
        specialInputs.setParametersJson(specialChars);

        assertEquals(specialChars, specialInputs.getPageId());
        assertEquals(specialChars, specialInputs.getParametersJson());
    }

    /**
     * Comprehensive test for object creation and state.
     */
    @Test
    void testObjectCreationAndState() {
        PageLock pageLock = new PageLock();
        pageLock.setPageId("uniquePageId");
        pageLock.setParametersJson("{\"complex\":\"json\"}");
        pageLock.setLocked(true);

        assertAll(
                () -> assertEquals("uniquePageId", pageLock.getPageId()),
                () -> assertEquals("{\"complex\":\"json\"}", pageLock.getParametersJson()),
                () -> assertTrue(pageLock.isLocked())
        );
    }

    /**
     * Performance and memory efficiency test.
     */
    @Test
    void testPerformanceAndMemoryEfficiency() {
        // Create a large number of objects
        PageLock[] objects = new PageLock[10000];

        long startTime = System.nanoTime();
        for (int i = 0; i < objects.length; i++) {
            objects[i] = new PageLock();
            objects[i].setPageId("page" + i);
            objects[i].setParametersJson("{\"index\":" + i + "}");
            objects[i].setLocked(i % 2 == 0);
        }
        long endTime = System.nanoTime();

        // Verify object creation time
        long duration = (endTime - startTime) / 1_000_000;
        assertTrue(duration < 1000, "Object creation should be efficient");

        // Spot check a few objects
        assertEquals("page0", objects[0].getPageId());
        assertTrue(objects[0].isLocked());

        assertEquals("page9999", objects[9999].getPageId());
        assertFalse(objects[9999].isLocked());
    }
}
