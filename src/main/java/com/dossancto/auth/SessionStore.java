package com.dossancto.auth;

import com.dossancto.auth.KeycloakClient.TokenResponse;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;

import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Server-side sessions keyed by an opaque id that the browser keeps in an HttpOnly cookie.
 * Access and refresh tokens stay in memory on the server and are refreshed here, transparently.
 */
@ApplicationScoped
public class SessionStore {

    public static final String COOKIE_NAME = "shasha_session";

    private static final Duration REFRESH_MARGIN = Duration.ofSeconds(30);

    private final Map<String, Session> sessions = new ConcurrentHashMap<>();
    private final SecureRandom random = new SecureRandom();

    @Inject
    KeycloakClient keycloak;

    public String create(TokenResponse tokens) {
        byte[] bytes = new byte[32];
        random.nextBytes(bytes);
        String id = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);

        sessions.put(id, new Session(tokens));
        return id;
    }

    /** Returns an access token that is valid for at least the refresh margin, or empty when the user must sign in again. */
    public Optional<String> freshAccessToken(String id) {
        Session session = sessions.get(id);

        if (session == null) {
            return Optional.empty();
        }

        synchronized (session) {
            Instant now = Instant.now();

            if (!now.isBefore(session.refreshExpiresAt)) {
                sessions.remove(id);
                return Optional.empty();
            }

            if (now.plus(REFRESH_MARGIN).isBefore(session.accessExpiresAt)) {
                return Optional.of(session.accessToken);
            }

            Optional<TokenResponse> refreshed = keycloak.refresh(session.refreshToken);

            if (refreshed.isEmpty()) {
                sessions.remove(id);
                return Optional.empty();
            }

            session.update(refreshed.get());
            return Optional.of(session.accessToken);
        }
    }

    /** Drops the session and returns its refresh token so it can be revoked at Keycloak. */
    public Optional<String> remove(String id) {
        Session session = sessions.remove(id);

        if (session == null) {
            return Optional.empty();
        }

        synchronized (session) {
            return Optional.of(session.refreshToken);
        }
    }

    private static final class Session {

        private String accessToken;
        private String refreshToken;
        private Instant accessExpiresAt;
        private Instant refreshExpiresAt;

        Session(TokenResponse tokens) {
            update(tokens);
        }

        void update(TokenResponse tokens) {
            Instant now = Instant.now();
            accessToken = tokens.accessToken();
            refreshToken = tokens.refreshToken();
            accessExpiresAt = now.plusSeconds(tokens.expiresIn());
            refreshExpiresAt = now.plusSeconds(tokens.refreshExpiresIn());
        }
    }
}
