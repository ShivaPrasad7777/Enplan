package com.iqg.enplan.settings.configuration.model;

import jakarta.persistence.*;
import lombok.*;
import java.util.Objects;

@Data
@NoArgsConstructor
@AllArgsConstructor
@ToString(callSuper = true)
@Entity
@Table(name = "sms_gateway_credentials")
public class SmsGatewayCredentials extends BaseActiveEntityWithId {
    
    @Column(nullable = false, unique = true)
    private String gatewayName; // Twilio, Nexmo

    @Column(nullable = true)
    private String accountSid; // For Twilio only (nullable for other providers)

    @Column(nullable = true)
    private String authToken; // For Twilio only (nullable for other providers)

    @Column(nullable = true)
    private String phoneNumber; // For Twilio only (phone number in E.164 format)

    @Column(name = "brand_name", nullable = true)
    private String brandName; // For Nexmo/Vonage only (brand name/sender ID)

    @Column(name = "sender_id", nullable = true)
    private String senderId; // Reserved for future use

    // Additional fields for other gateways
    @Column(name = "api_key", nullable = true)
    private String apiKey; // For Nexmo (nullable for Twilio)

    @Column(name = "api_secret", nullable = true)
    private String apiSecret; // For Nexmo only (nullable for Twilio)

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        SmsGatewayCredentials that = (SmsGatewayCredentials) o;
        return Objects.equals(getId(), that.getId());
    }

    @Override
    public int hashCode() {
        return Objects.hash(getId());
    }
}

