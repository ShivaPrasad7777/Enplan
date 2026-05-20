package com.iqg.enplan.settings.configuration.model;

import jakarta.persistence.*;
import java.util.Objects;
import lombok.Getter;
import lombok.Setter;

/**
 * Base entity class with id, isActive flag, audit fields, and lifecycle callbacks.
 * This class reduces code duplication across entity classes that have active status.
 */
@MappedSuperclass
@Getter
@Setter
public abstract class BaseActiveEntityWithId extends BaseActiveEntity {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        BaseActiveEntityWithId that = (BaseActiveEntityWithId) o;
        return Objects.equals(id, that.id);
    }

    @Override
    public int hashCode() {
        return Objects.hash(id);
    }
}

