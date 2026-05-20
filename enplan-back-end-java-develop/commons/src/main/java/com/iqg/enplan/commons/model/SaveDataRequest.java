package com.iqg.enplan.commons.model;

import lombok.*;
@Data
@AllArgsConstructor
@NoArgsConstructor
public class SaveDataRequest {

    /**
     * Parent view name to be saved in the relationship table.
     */
    @SuppressWarnings("unused")
    private String parentViewName;

    /**
     * Child view name to be saved in the relationship table.
     */
    @SuppressWarnings("unused")
    private String childViewName;
}
