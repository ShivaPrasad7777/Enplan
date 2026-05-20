package com.iqg.enplan.settings.configuration.model;

import jakarta.persistence.*;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

/**
 * Base entity class for audit fields (createdAt, updatedAt) and lifecycle callbacks.
 * This class reduces code duplication across entity classes.
 */
@MappedSuperclass
@Getter
@Setter
@EqualsAndHashCode
public abstract class BaseAuditEntity {

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        LocalDateTime now = LocalDateTime.now();
        this.createdAt = now;
        this.updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }
}

