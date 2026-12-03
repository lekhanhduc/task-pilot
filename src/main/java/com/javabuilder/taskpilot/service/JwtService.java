package com.javabuilder.taskpilot.service;

import com.javabuilder.taskpilot.common.TokenType;
import com.javabuilder.taskpilot.common.UserRole;
import com.javabuilder.taskpilot.configuration.JwtProperties;
import com.javabuilder.taskpilot.dto.response.IntrospectResponse;
import com.javabuilder.taskpilot.exception.AppException;
import com.javabuilder.taskpilot.exception.ErrorCode;
import com.nimbusds.jose.JOSEException;
import com.nimbusds.jose.JWSAlgorithm;
import com.nimbusds.jose.JWSHeader;
import com.nimbusds.jose.JWSSigner;
import com.nimbusds.jose.JWSVerifier;
import com.nimbusds.jose.crypto.MACSigner;
import com.nimbusds.jose.crypto.MACVerifier;
import com.nimbusds.jwt.JWTClaimsSet;
import com.nimbusds.jwt.SignedJWT;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.text.ParseException;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Date;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class JwtService {

    private final SecretKey jwtSecretKey;
    private final JwtProperties jwtProperties;

    public String generateAccessToken(String userId, UserRole role) {
        JWSHeader header = new JWSHeader(JWSAlgorithm.HS256);

        Instant now = Instant.now();
        Instant expiresAt = now.plus(jwtProperties.getAccessTokenExpirationMinutes(), ChronoUnit.MINUTES);

        JWTClaimsSet claims = new JWTClaimsSet.Builder()
                .issuer(jwtProperties.getIssuer())
                .issueTime(Date.from(now))
                .expirationTime(Date.from(expiresAt))
                .subject(userId)
                .jwtID(UUID.randomUUID().toString())
                .claim("type", TokenType.ACCESS.name())
                .claim("roles", List.of(role.name()))
                .build();

        try {
            SignedJWT signedJWT = new SignedJWT(header, claims);
            JWSSigner signer = new MACSigner(jwtSecretKey);
            signedJWT.sign(signer);
            return signedJWT.serialize();
        } catch (JOSEException e) {
            throw new AppException(ErrorCode.TOKEN_GENERATION_FAILED, "Failed to sign access token", e);
        }
    }

    public String generateRefreshToken(String userId) {
        JWSHeader header = new JWSHeader(JWSAlgorithm.HS256);

        Instant now = Instant.now();
        Instant expiresAt = now.plus(jwtProperties.getRefreshTokenExpirationDays(), ChronoUnit.DAYS);

        JWTClaimsSet claims = new JWTClaimsSet.Builder()
                .issuer(jwtProperties.getIssuer())
                .issueTime(Date.from(now))
                .expirationTime(Date.from(expiresAt))
                .subject(userId)
                .jwtID(UUID.randomUUID().toString())
                .claim("type", TokenType.REFRESH.name())
                .build();

        try {
            SignedJWT signedJWT = new SignedJWT(header, claims);
            JWSSigner signer = new MACSigner(jwtSecretKey);
            signedJWT.sign(signer);
            return signedJWT.serialize();
        } catch (JOSEException e) {
            throw new AppException(ErrorCode.TOKEN_GENERATION_FAILED, "Failed to sign refresh token", e);
        }
    }

    public JWTClaimsSet verifyRefreshToken(String token) {
        try {
            SignedJWT signedJWT = SignedJWT.parse(token);
            JWSVerifier verifier = new MACVerifier(jwtSecretKey);
            if (!signedJWT.verify(verifier)) {
                return null;
            }
            JWTClaimsSet claims = signedJWT.getJWTClaimsSet();
            if (claims.getExpirationTime() == null || claims.getExpirationTime().before(new Date())) {
                return null;
            }
            if (!TokenType.REFRESH.name().equals(claims.getStringClaim("type"))) {
                return null;
            }
            return claims;
        } catch (ParseException | JOSEException e) {
            return null;
        }
    }

    public IntrospectResponse introspect(String token) {
        if (token == null || token.isBlank()) {
            return IntrospectResponse.builder().valid(false).role(null).build();
        }
        try {
            SignedJWT signedJWT = SignedJWT.parse(token.trim());
            JWSVerifier verifier = new MACVerifier(jwtSecretKey);
            if (!signedJWT.verify(verifier)) {
                return IntrospectResponse.builder().valid(false).role(null).build();
            }
            JWTClaimsSet claims = signedJWT.getJWTClaimsSet();
            if (claims.getExpirationTime() == null || claims.getExpirationTime().before(new Date())) {
                return IntrospectResponse.builder().valid(false).role(null).build();
            }
            if (!TokenType.ACCESS.name().equals(claims.getStringClaim("type"))) {
                return IntrospectResponse.builder().valid(false).role(null).build();
            }
            List<String> roles = claims.getStringListClaim("roles");
            String role = (roles != null && !roles.isEmpty()) ? roles.getFirst() : null;
            return IntrospectResponse.builder().valid(true).role(role).build();
        } catch (ParseException | JOSEException _) {
            return IntrospectResponse.builder().valid(false).role(null).build();
        }
    }
}
