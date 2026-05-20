package com.iqg.enplan.commons.dto;

/**
 * DTO representing a package entry for the get all packages API.
 * <p>
 * This class is used to transfer package details such as id, name, view id, table id, input data, and deleted status
 * from the backend service to the API response.
 */
public class PackageDetailsResponse {
    private String packageId;
    private String packageName;
    private String viewId;
    private String tableId;
    private String inputData;
    private boolean deleted;

    public PackageDetailsResponse() {}

    public PackageDetailsResponse(String packageId, String packageName, String viewId, String tableId, String inputData, boolean deleted) {
        this.packageId = packageId;
        this.packageName = packageName;
        this.viewId = viewId;
        this.tableId = tableId;
        this.inputData = inputData;
        this.deleted = deleted;
    }

    public String getPackageId() { return packageId; }
    public void setPackageId(String packageId) { this.packageId = packageId; }

    public String getPackageName() { return packageName; }
    public void setPackageName(String packageName) { this.packageName = packageName; }

    public String getViewId() { return viewId; }
    public void setViewId(String viewId) { this.viewId = viewId; }

    public String getTableId() { return tableId; }
    public void setTableId(String tableId) { this.tableId = tableId; }

    public String getInputData() { return inputData; }
    public void setInputData(String inputData) { this.inputData = inputData; }

    public boolean isDeleted() { return deleted; }
    public void setDeleted(boolean deleted) { this.deleted = deleted; }
}
