package com.iqg.enplan.settings.configuration.model;

import jakarta.persistence.*;
import lombok.*;
import java.util.Objects;

@Data
@NoArgsConstructor
@AllArgsConstructor
@ToString(callSuper = true)
@Entity
@Table(name = "email_gateway_credentials")
public class EmailGatewayCredentials extends BaseActiveEntityWithId {
    
    @Column(nullable = false, unique = true)
    private String gatewayName; // MojoAuth, SendGrid, etc.

    @Column(nullable = true, length = 500)
    private String clientId; // MojoAuth Client ID (acts as API Key) - nullable for Mailersend which uses apiToken

    @Column(nullable = true, length = 500)
    private String idpUrl; // MojoAuth IdP URL (required) or Mailersend fromEmail (optional)

    @Column(nullable = true, length = 500)
    private String apiToken; // Mailersend API Token (dedicated field for Mailersend)

    @Column(nullable = true, length = 500)
    private String fromEmail; // Mailersend From Email (dedicated field for Mailersend)

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        EmailGatewayCredentials that = (EmailGatewayCredentials) o;
        return Objects.equals(getId(), that.getId());
    }

    @Override
    public int hashCode() {
        return Objects.hash(getId());
    }
}

