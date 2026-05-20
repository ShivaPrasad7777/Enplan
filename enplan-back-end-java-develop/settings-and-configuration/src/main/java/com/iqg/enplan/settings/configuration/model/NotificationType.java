package com.iqg.enplan.settings.configuration.model;

import jakarta.persistence.*;
import lombok.*;
import java.util.Objects;

/**
 * Notification Type Entity
 * Stores master data for different notification types including Email Integrations,
 * Channel Integrations, Mobile Notifications & Alerts, and System Notifications.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@ToString(callSuper = true)
@Entity
@Table(name = "notification_type")
public class NotificationType extends BaseActiveEntityWithId {
    
    @Column(name = "notification_type", nullable = false, unique = true, length = 255)
    private String name;
    
    @Column(name = "description", length = 500)
    private String description;
    
    @Column(name = "is_enable")
    private Boolean isEnable = false;

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        NotificationType that = (NotificationType) o;
        return Objects.equals(getId(), that.getId());
    }

    @Override
    public int hashCode() {
        return Objects.hash(getId());
    }
}

