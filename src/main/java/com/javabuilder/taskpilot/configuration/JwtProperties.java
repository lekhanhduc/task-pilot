package com.javabuilder.taskpilot.configuration;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

@Configuration
@ConfigurationProperties(prefix = "app.jwt")
@Getter
@Setter
public class JwtProperties {
    private String secretKey;
    private String issuer = "https://taskpilot.local";
    private long accessTokenExpirationMinutes = 15;
    private long refreshTokenExpirationDays = 7;
    private String refreshCookieName = "refresh_token";
    private boolean refreshCookieSecure = false;
}
