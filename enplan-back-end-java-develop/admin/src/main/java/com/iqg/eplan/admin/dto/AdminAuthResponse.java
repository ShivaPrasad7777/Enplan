package com.iqg.eplan.admin.dto;

public class AdminAuthResponse {
    private String status;
    private String message;
    private AdminAuthData data;

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public AdminAuthData getData() {
        return data;
    }

    public void setData(AdminAuthData data) {
        this.data = data;
    }
}
