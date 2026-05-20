package com.iqg.enplan.settings.configuration.model;

import jakarta.persistence.*;
import java.util.Objects;
import lombok.Getter;
import lombok.Setter;

/**
 * Base entity class for config entities with configId instead of id.
 * Extends BaseAuditEntity to include configId and lifecycle callbacks.
 */
@MappedSuperclass
@Getter
@Setter
public abstract class BaseConfigEntity extends BaseAuditEntity {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "config_id")
    private Long configId;

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        if (!super.equals(o)) return false;
        BaseConfigEntity that = (BaseConfigEntity) o;
        return Objects.equals(configId, that.configId);
    }

    @Override
    public int hashCode() {
        return 31 * super.hashCode() + Objects.hash(configId);
    }
}

