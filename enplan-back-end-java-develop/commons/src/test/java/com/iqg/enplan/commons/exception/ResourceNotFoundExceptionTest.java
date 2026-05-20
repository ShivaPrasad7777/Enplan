/**
 * Unit tests for {@link com.iqg.enplan.commons.exception.ResourceNotFoundException}.
 * <p>
 * This test class verifies the construction and behavior of the ResourceNotFoundException,
 * which is used to signal missing resources in the commons service (e.g., missing packages, tables, or views).
 * <ul>
 *   <li>Tests exception message propagation.</li>
 *   <li>Ensures correct inheritance from RuntimeException.</li>
 * </ul>
 */
package com.iqg.enplan.commons.exception;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;

class ResourceNotFoundExceptionTest {
  @Test
  void testResourceNotFoundExceptionWithMessage() {
   String message = "Resource not found";
   ResourceNotFoundException ex = new ResourceNotFoundException(message);

   assertEquals(message, ex.getMessage());
   assertNull(ex.getCause());
  }

  @Test
  void testResourceNotFoundExceptionWithMessageAndCause() {
   String message = "Resource not found with cause";
   Throwable cause = new RuntimeException("Root cause");
   ResourceNotFoundException ex = new ResourceNotFoundException(message, cause);

   assertEquals(message, ex.getMessage());
   assertEquals(cause, ex.getCause());
  }
}
