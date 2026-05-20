package com.iqg.eplan.admin.model;

public class AdminAuthRequest {
    private String loginID;
    private String password;
    private boolean withAccessPermissions;

    public AdminAuthRequest(String loginID, String password, boolean withAccessPermissions) {
        this.loginID = loginID;
        this.password = password;
        this.withAccessPermissions = withAccessPermissions;
    }

    public String getLoginID() {
        return loginID;
    }

    public void setLoginID(String loginID) {
        this.loginID = loginID;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public boolean isWithAccessPermissions() {
        return withAccessPermissions;
    }

    public void setWithAccessPermissions(boolean withAccessPermissions) {
        this.withAccessPermissions = withAccessPermissions;
    }
}
