package com.iqg.enplan.settings.configuration.model;

import jakarta.persistence.*;
import lombok.*;
import com.fasterxml.jackson.annotation.JsonProperty;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "saml_response")
public class SamlResponse {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "response_id")
    private Long responseId;

    @Column(name = "saml_response", columnDefinition = "TEXT", nullable = false)
    @JsonProperty("samlResponse")
    private String responseData;
}
