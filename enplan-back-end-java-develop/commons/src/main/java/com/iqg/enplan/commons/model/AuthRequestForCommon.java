package com.iqg.enplan.commons.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@SuppressWarnings("unused")
public class AuthRequestForCommon {
    private String loginID;
    private String password;
    private boolean withAccessPermissions;
}
