package com.iqg.enplan.settings.configuration.model;

import jakarta.persistence.*;
import lombok.*;

import java.util.Objects;

@Data
@NoArgsConstructor
@AllArgsConstructor
@ToString(callSuper = true)
@Entity
@Table(name = "sso_config")
public class SsoConfig extends BaseConfigEntity {

    @Column(name = "provider_id", nullable = false)
    private Long providerId;

    @Column(name = "client_id", length = 500)
    private String clientId;

    @Column(name = "client_secret", length = 500)
    private String clientSecret;

    @Column(name = "idp_url", nullable = false, length = 500)
    private String idpUrl;

    @Column(columnDefinition = "TEXT")
    private String certificate;

    @Column(name = "redirect_url", length = 500)
    private String redirectUrl;

    @Column(name = "tenant_id", length = 255)
    private String tenantId;

    @Column(name = "auth_protocol", length = 100)
    private String authProtocol;

    @Override
    public boolean equals(Object o) {
        if (this == o) {
            return true;
        }
        if (!(o instanceof SsoConfig)) {
            return false;
        }
        if (!super.equals(o)) {
            return false;
        }
        SsoConfig that = (SsoConfig) o;
        return Objects.equals(providerId, that.providerId)
                && Objects.equals(clientId, that.clientId)
                && Objects.equals(clientSecret, that.clientSecret)
                && Objects.equals(idpUrl, that.idpUrl)
                && Objects.equals(certificate, that.certificate)
                && Objects.equals(redirectUrl, that.redirectUrl)
                && Objects.equals(tenantId, that.tenantId)
                && Objects.equals(authProtocol, that.authProtocol);
    }

    @Override
    public int hashCode() {
        return Objects.hash(
                super.hashCode(),
                providerId,
                clientId,
                clientSecret,
                idpUrl,
                certificate,
                redirectUrl,
                tenantId,
                authProtocol
        );
    }
}
