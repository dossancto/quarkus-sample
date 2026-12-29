package com.dossancto.auth;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.enterprise.context.ApplicationScoped;
import org.eclipse.microprofile.config.inject.ConfigProperty;
import org.jboss.logging.Logger;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

/**
 * Back-channel calls to the Keycloak OpenID Connect endpoints. Tokens are only ever read here and
 * handed to {@link SessionStore}; they never reach the browser.
 */
@ApplicationScoped
public class KeycloakClient {

    private static final Logger LOG = Logger.getLogger(KeycloakClient.class);

    @ConfigProperty(name = "quarkus.oidc.auth-server-url")
    String authServerUrl;

    @ConfigProperty(name = "shasha.auth.client-id")
    String clientId;

    private final ObjectMapper mapper = new ObjectMapper();
    private final HttpClient http = HttpClient.newHttpClient();

    public Optional<TokenResponse> passwordGrant(String username, String password) {
        return token(Map.of(
                "grant_type", "password",
                "client_id", clientId,
                "username", username,
                "password", password));
    }

    public Optional<TokenResponse> authorizationCodeGrant(String code, String redirectUri, String codeVerifier) {
        return token(Map.of(
                "grant_type", "authorization_code",
                "client_id", clientId,
                "code", code,
                "redirect_uri", redirectUri,
                "code_verifier", codeVerifier));
    }

    public Optional<TokenResponse> refresh(String refreshToken) {
        return token(Map.of(
                "grant_type", "refresh_token",
                "client_id", clientId,
                "refresh_token", refreshToken));
    }

    public void logout(String refreshToken) {
        try {
            post("/protocol/openid-connect/logout", Map.of(
                    "client_id", clientId,
                    "refresh_token", refreshToken));
        } catch (RuntimeException e) {
            LOG.warn("Could not revoke the Keycloak session", e);
        }
    }

    /** Empty when Keycloak rejects the grant (wrong credentials, expired code or refresh token). */
    private Optional<TokenResponse> token(Map<String, String> form) {
        HttpResponse<String> response = post("/protocol/openid-connect/token", form);

        if (response.statusCode() == 200) {
            return Optional.of(parseTokens(response.body()));
        }

        if (response.statusCode() >= 400 && response.statusCode() < 500) {
            return Optional.empty();
        }

        throw new IllegalStateException("Keycloak token endpoint answered " + response.statusCode());
    }

    private TokenResponse parseTokens(String body) {
        try {
            return mapper.readValue(body, TokenResponse.class);
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }

    private HttpResponse<String> post(String path, Map<String, String> form) {
        String body = form.entrySet().stream()
                .map(e -> encode(e.getKey()) + "=" + encode(e.getValue()))
                .collect(Collectors.joining("&"));

        HttpRequest request = HttpRequest.newBuilder(URI.create(authServerUrl + path))
                .header("Content-Type", "application/x-www-form-urlencoded")
                .POST(HttpRequest.BodyPublishers.ofString(body))
                .build();

        try {
            return http.send(request, HttpResponse.BodyHandlers.ofString());
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException(e);
        }
    }

    private static String encode(String value) {
        return URLEncoder.encode(value, StandardCharsets.UTF_8);
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record TokenResponse(
            @JsonProperty("access_token") String accessToken,
            @JsonProperty("refresh_token") String refreshToken,
            @JsonProperty("expires_in") long expiresIn,
            @JsonProperty("refresh_expires_in") long refreshExpiresIn) {
    }
}
