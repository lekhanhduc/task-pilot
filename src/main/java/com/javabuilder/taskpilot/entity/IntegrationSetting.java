package com.javabuilder.taskpilot.entity;

import com.javabuilder.taskpilot.common.IntegrationType;
import com.javabuilder.taskpilot.converter.SecretConverter;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.util.Map;

@Entity
@Table(name = "integration_settings")
@NoArgsConstructor
@AllArgsConstructor
@Getter
@Setter
@Builder
public class IntegrationSetting extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, updatable = false)
    private IntegrationType type;

    private String name;

    @JdbcTypeCode(SqlTypes.JSON)
    private Map<String, String> settings;

    @Convert(converter = SecretConverter.class)
    @Column(columnDefinition = "text")
    private String secret;
}
