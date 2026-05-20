package com.iqg.enplan.commons.model;


import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
@SuppressWarnings("java:S1068") // Fields are part of DTO used by services/tests and for serialization
public class ColumnMeta {
    private String columnName;
    private String dataType;
}
