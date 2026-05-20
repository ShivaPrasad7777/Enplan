package com.iqg.enplan.commons.dto;

/**
 * Data Transfer Object (DTO) representing the response from a package creation operation.
 *
 * This class encapsulates all relevant information returned to clients after attempting
 * to create a new data package. It includes:
 *
 * - A unique identifier for the created package (if successful)
 * - Status information indicating success or failure
 * - A descriptive message with additional details about the operation result
 *
 * The response is designed to provide consistent feedback regardless of whether the
 * package creation succeeded or failed, allowing clients to handle both scenarios
 * appropriately.
 */
public class CreatePackageResponse {
    /**
     * The unique identifier for the created package.
     * Will be null if package creation failed.
     */
    private String packageId;

    /**
     * Status of the operation, typically "Ok" for success or "Error" for failure.
     */
    private String status;

    /**
     * Descriptive message providing details about the operation result.
     * Contains success details or error information depending on the status.
     */
    private String message;

    /**
     * Gets the unique identifier for the created package.
     *
     * @return The package identifier, or null if package creation failed
     */
    public String getPackageId() {
        return packageId;
    }

    /**
     * Sets the unique identifier for the created package.
     *
     * @param packageId The package identifier to set
     */
    public void setPackageId(String packageId) {
        this.packageId = packageId;
    }

    /**
     * Gets the status of the package creation operation.
     *
     * @return The operation status, typically "Ok" for success or "Error" for failure
     */
    public String getStatus() {
        return status;
    }

    /**
     * Sets the status of the package creation operation.
     *
     * @param status The operation status to set
     */
    public void setStatus(String status) {
        this.status = status;
    }

    /**
     * Gets the descriptive message about the package creation result.
     *
     * @return A descriptive message providing details about the operation result
     */
    public String getMessage() {
        return message;
    }

    /**
     * Sets the descriptive message about the package creation result.
     *
     * @param message The descriptive message to set
     */
    public void setMessage(String message) {
        this.message = message;
    }

    /**
     * Constructs a new CreatePackageResponse with all required fields.
     *
     * @param packageId The unique identifier for the created package, or null if creation failed
     * @param status The status of the operation ("Ok" for success, "Error" for failure)
     * @param message A descriptive message providing details about the operation result
     */
    public CreatePackageResponse(String packageId, String status, String message) {
        this.packageId = packageId;
        this.status = status;
        this.message = message;
    }
}
