package com.iqg.enplan.settings.configuration.model;

import jakarta.persistence.Column;
import jakarta.persistence.MappedSuperclass;
import java.util.Objects;
import lombok.Getter;
import lombok.Setter;

/**
 * Base entity class for entities with active status flag.
 * Extends BaseAuditEntity to include isActive field.
 */
@MappedSuperclass
@Getter
@Setter
public abstract class BaseActiveEntity extends BaseAuditEntity {
    
    @Column(name = "is_active")
    private Boolean isActive = true;

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        return super.equals(o);
    }

    @Override
    public int hashCode() {
        return Objects.hash(super.hashCode());
    }
}

