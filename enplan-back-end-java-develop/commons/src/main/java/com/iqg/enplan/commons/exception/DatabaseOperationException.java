package com.iqg.enplan.commons.exception;

/**
 * Exception thrown when a database operation fails during package creation.
 *
 * This specialized exception provides specific context about which database operation
 * failed and why, extending the more general PackageCreationException.
 */
public class DatabaseOperationException extends PackageCreationException {
    /**
     * Creates a new database operation exception with operation name and failure reason.
     *
     * @param operation The name of the database operation that failed
     * @param reason The reason for the failure
     */
    public DatabaseOperationException(String operation, String reason) {
        super("Database operation '" + operation + "' failed: " + reason, "DB_OPERATION_FAILED");
    }

    /**
     * Creates a new database operation exception with operation name and cause.
     *
     * @param operation The name of the database operation that failed
     * @param cause The underlying exception that caused the failure
     */
    public DatabaseOperationException(String operation, Throwable cause) {
        super("Database operation '" + operation + "' failed", "DB_OPERATION_FAILED", cause);
    }
}
