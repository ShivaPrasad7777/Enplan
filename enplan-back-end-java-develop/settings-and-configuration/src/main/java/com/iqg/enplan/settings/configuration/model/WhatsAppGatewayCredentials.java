package com.iqg.enplan.settings.configuration.model;

import jakarta.persistence.*;
import lombok.*;
import java.util.Objects;

@Data
@NoArgsConstructor
@AllArgsConstructor
@ToString(callSuper = true)
@Entity
@Table(name = "whatsapp_gateway_credentials")
public class WhatsAppGatewayCredentials extends BaseActiveEntityWithId {
    
    @Column(nullable = false, unique = true)
    private String gatewayName; // Twilio

    @Column(nullable = true)
    private String accountSid; // For Twilio

    @Column(nullable = true)
    private String authToken; // For Twilio

    @Column(nullable = true)
    private String phoneNumber; // WhatsApp-enabled phone number in E.164 format

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        WhatsAppGatewayCredentials that = (WhatsAppGatewayCredentials) o;
        return Objects.equals(getId(), that.getId());
    }

    @Override
    public int hashCode() {
        return Objects.hash(getId());
    }
}

