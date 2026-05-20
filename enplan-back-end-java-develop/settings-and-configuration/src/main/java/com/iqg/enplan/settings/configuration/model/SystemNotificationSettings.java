package com.iqg.enplan.settings.configuration.model;

import jakarta.persistence.*;
import lombok.*;
import java.util.Objects;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.LocalTime;
import java.util.List;

/**
 * System Notification Settings Entity
 * Stores configuration for system notification frequency, push notifications, delivery time, and days
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@ToString(callSuper = true)
@Entity
@Table(name = "system_notification_settings")
public class SystemNotificationSettings extends BaseEntity {
    
    @Column(name = "frequency_option", nullable = false, length = 20)
    private String frequencyOption; // Instant, Hourly, Daily, Weekly, Monthly
    
    @Column(name = "enable_push_notification")
    private Boolean enablePushNotification = false;
    
    @Column(name = "time_of_delivery")
    private LocalTime timeOfDelivery;
    
    @Column(name = "days_of_delivery")
    @JdbcTypeCode(SqlTypes.JSON)
    private List<String> daysOfDelivery; // ["Monday", "Tuesday", ...] or ["Select All"]

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        SystemNotificationSettings that = (SystemNotificationSettings) o;
        return Objects.equals(getId(), that.getId());
    }

    @Override
    public int hashCode() {
        return Objects.hash(getId());
    }
}

