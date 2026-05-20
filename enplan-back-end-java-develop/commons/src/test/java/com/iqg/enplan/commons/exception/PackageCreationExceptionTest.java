package com.iqg.enplan.commons.exception;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Test class for {@link PackageCreationException}.
 *
 * This test suite verifies the behavior of the PackageCreationException class,
 * which serves as the base exception for all package creation related errors.
 * It tests all four constructors and the error code functionality to ensure
 * proper message formatting, error code assignment, and cause propagation.
 *
 * The tests include verification of:
 * - Default error code when not specified
 * - Custom error code when provided
 * - Message preservation
 * - Cause propagation
 * - Null value handling
 *
 * These tests ensure 100% line coverage of the exception class.
 */
class PackageCreationExceptionTest {

    /**
     * Standard test message used across multiple test methods.
     */
    private static final String TEST_MESSAGE = "Test error message";

    /**
     * Custom error code used for testing error code assignment.
     */
    private static final String TEST_ERROR_CODE = "TEST_ERROR_CODE";

    /**
     * Default error code that should be used when no custom code is provided.
     */
    private static final String DEFAULT_ERROR_CODE = "PACKAGE_CREATION_ERROR";

    /**
     * Tests the basic constructor that takes only an error message.
     *
     * This test verifies that when creating an exception with just a message,
     * the message is correctly stored, the default error code is assigned,
     * and the cause is set to null.
     */
    @Test
    @DisplayName("Should create exception with message only")
    void testConstructorWithMessageOnly() {
        // Arrange & Act
        PackageCreationException exception = new PackageCreationException(TEST_MESSAGE);

        // Assert
        assertEquals(TEST_MESSAGE, exception.getMessage());
        assertEquals(DEFAULT_ERROR_CODE, exception.getErrorCode());
        assertNull(exception.getCause());
    }

    /**
     * Tests the constructor that takes a message and a cause.
     *
     * This test verifies that when creating an exception with a message
     * and cause, the message is correctly stored, the default error code
     * is assigned, and the cause is properly linked to the exception.
     */
    @Test
    @DisplayName("Should create exception with message and cause")
    void testConstructorWithMessageAndCause() {
        // Arrange
        Throwable cause = new RuntimeException("Original cause");

        // Act
        PackageCreationException exception = new PackageCreationException(TEST_MESSAGE, cause);

        // Assert
        assertEquals(TEST_MESSAGE, exception.getMessage());
        assertEquals(DEFAULT_ERROR_CODE, exception.getErrorCode());
        assertEquals(cause, exception.getCause());
    }

    /**
     * Tests the constructor that takes a message and custom error code.
     *
     * This test ensures that when creating an exception with a message and
     * custom error code, the message is correctly stored, the custom error
     * code is assigned instead of the default, and the cause is null.
     */
    @Test
    @DisplayName("Should create exception with message and custom error code")
    void testConstructorWithMessageAndErrorCode() {
        // Arrange & Act
        PackageCreationException exception = new PackageCreationException(TEST_MESSAGE, TEST_ERROR_CODE);

        // Assert
        assertEquals(TEST_MESSAGE, exception.getMessage());
        assertEquals(TEST_ERROR_CODE, exception.getErrorCode());
        assertNull(exception.getCause());
    }

    /**
     * Tests the constructor that takes a message, custom error code, and cause.
     *
     * This test verifies the most complete constructor, ensuring that
     * when all parameters are provided, the message is correctly stored,
     * the custom error code is assigned, and the cause is properly linked.
     */
    @Test
    @DisplayName("Should create exception with message, custom error code, and cause")
    void testConstructorWithMessageErrorCodeAndCause() {
        // Arrange
        Throwable cause = new IllegalArgumentException("Original cause");

        // Act
        PackageCreationException exception = new PackageCreationException(
                TEST_MESSAGE, TEST_ERROR_CODE, cause);

        // Assert
        assertEquals(TEST_MESSAGE, exception.getMessage());
        assertEquals(TEST_ERROR_CODE, exception.getErrorCode());
        assertEquals(cause, exception.getCause());
    }

    /**
     * Tests the proper propagation of cause details.
     *
     * This test focuses on the relationship between the exception and its cause,
     * verifying that the original exception message is maintained, the cause's
     * message is properly accessible through getCause(), and the default error
     * code is still correctly assigned.
     */
    @Test
    @DisplayName("Should correctly propagate cause details")
    void testCauseDetailsPropagation() {
        // Arrange
        String causeMessage = "Detailed cause information";
        Throwable cause = new IllegalStateException(causeMessage);

        // Act
        PackageCreationException exception = new PackageCreationException(
                TEST_MESSAGE, cause);

        // Assert
        assertTrue(exception.toString().contains(TEST_MESSAGE));
        assertEquals(cause.getMessage(), exception.getCause().getMessage());
        assertEquals(DEFAULT_ERROR_CODE, exception.getErrorCode());
    }

    /**
     * Tests the exception's handling of null values.
     *
     * This test verifies edge cases where null values are provided to different
     * constructors, ensuring that the exception handles these gracefully without
     * throwing NullPointerExceptions. It tests all four constructors with various
     * null parameters and verifies the expected behavior for each case.
     */
    @Test
    @DisplayName("Should correctly handle null values")
    void testHandlingOfNullValues() {
        // Arrange & Act
        PackageCreationException exception1 = new PackageCreationException(null);
        PackageCreationException exception2 = new PackageCreationException(null, (Throwable)null);
        PackageCreationException exception3 = new PackageCreationException(null, (String)null);
        PackageCreationException exception4 = new PackageCreationException(null, null, null);

        // Assert
        assertNull(exception1.getMessage());
        assertNull(exception2.getMessage());
        assertNull(exception3.getMessage());
        assertNull(exception4.getMessage());

        assertEquals(DEFAULT_ERROR_CODE, exception1.getErrorCode());
        assertEquals(DEFAULT_ERROR_CODE, exception2.getErrorCode());
        assertNull(exception3.getErrorCode());
        assertNull(exception4.getErrorCode());

        assertNull(exception1.getCause());
        assertNull(exception2.getCause());
        assertNull(exception3.getCause());
        assertNull(exception4.getCause());
    }
}
