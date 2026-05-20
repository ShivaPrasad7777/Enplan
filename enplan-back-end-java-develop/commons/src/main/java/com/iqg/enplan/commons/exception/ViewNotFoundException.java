package com.iqg.enplan.commons.exception;

/**
 * Exception thrown when a requested database view cannot be found.
 *
 * This exception is thrown during package creation when operations attempt
 * to work with a view that does not exist in the database. It extends
 * PackageCreationException with a specific error code for view not found conditions.
 */
public class ViewNotFoundException extends PackageCreationException {
    /**
     * Creates a new view not found exception with the specified view name.
     *
     * @param viewName The name of the view that could not be found
     */
    public ViewNotFoundException(String viewName) {
        super("View not found: " + viewName, "VIEW_NOT_FOUND");
    }

    /**
     * Creates a new view not found exception with the specified view name and cause.
     *
     * @param viewName The name of the view that could not be found
     * @param cause The underlying exception that caused this failure
     */
    public ViewNotFoundException(String viewName, Throwable cause) {
        super("View not found: " + viewName, "VIEW_NOT_FOUND", cause);
    }
}
