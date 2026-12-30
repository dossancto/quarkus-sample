package com.dossancto.auth;

import com.dossancto.auth.KeycloakClient.TokenResponse;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.inject.Inject;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.CookieParam;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.NewCookie;
import jakarta.ws.rs.core.Response;
import org.eclipse.microprofile.config.inject.ConfigProperty;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.util.ArrayList;
import java.util.Base64;
import java.util.List;
import java.util.Objects;
import java.util.Optional;
import java.util.stream.Stream;

/**
 * Backend-for-frontend endpoints. The SPA signs in through these, and the tokens stay on the server
 * behind an HttpOnly session cookie.
 */
@Path("/auth")
@Produces(MediaType.APPLICATION_JSON)
public class AuthResource {

    public record LoginRequest(String username, String password) {
    }

    public record CallbackRequest(String code, String redirectUri, String codeVerifier) {
    }

    public record SessionUser(
            String id,
            String userId,
            String username,
            String email,
            String name,
            String uniqueName,
            String organizationId,
            List<String> role,
            List<String> roles) {
    }

    @ConfigProperty(name = "shasha.auth.cookie-secure", defaultValue = "false")
    boolean cookieSecure;

    @Inject
    KeycloakClient keycloak;

    @Inject
    SessionStore sessions;

    private final ObjectMapper mapper = new ObjectMapper();

    @POST
    @Path("/login")
    @Consumes(MediaType.APPLICATION_JSON)
    public Response login(LoginRequest request) {
        if (request == null || blank(request.username()) || blank(request.password())) {
            return Response.status(Response.Status.BAD_REQUEST).build();
        }

        return keycloak.passwordGrant(request.username(), request.password())
                .map(this::startSession)
                .orElseGet(() -> Response.status(Response.Status.UNAUTHORIZED).build());
    }

    @POST
    @Path("/callback")
    @Consumes(MediaType.APPLICATION_JSON)
    public Response callback(CallbackRequest request) {
        if (request == null || blank(request.code()) || blank(request.redirectUri()) || blank(request.codeVerifier())) {
            return Response.status(Response.Status.BAD_REQUEST).build();
        }

        return keycloak.authorizationCodeGrant(request.code(), request.redirectUri(), request.codeVerifier())
                .map(this::startSession)
                .orElseGet(() -> Response.status(Response.Status.UNAUTHORIZED).build());
    }

    @GET
    @Path("/session")
    public Response session(@CookieParam(SessionStore.COOKIE_NAME) String id) {
        return currentAccessToken(id)
                .map(token -> Response.ok(currentUser(token)).build())
                .orElseGet(() -> Response.status(Response.Status.UNAUTHORIZED).build());
    }

    @POST
    @Path("/logout")
    public Response logout(@CookieParam(SessionStore.COOKIE_NAME) String id) {
        if (id != null) {
            sessions.remove(id).ifPresent(keycloak::logout);
        }

        return Response.noContent().cookie(sessionCookie("", 0)).build();
    }

    private Optional<String> currentAccessToken(String id) {
        return id == null ? Optional.empty() : sessions.freshAccessToken(id);
    }

    private Response startSession(TokenResponse tokens) {
        String id = sessions.create(tokens);

        return Response.ok(currentUser(tokens.accessToken()))
                .cookie(sessionCookie(id, tokens.refreshExpiresIn()))
                .build();
    }

    private NewCookie sessionCookie(String value, long maxAgeSeconds) {
        return new NewCookie.Builder(SessionStore.COOKIE_NAME)
                .value(value)
                .path("/")
                .maxAge((int) maxAgeSeconds)
                .httpOnly(true)
                .secure(cookieSecure)
                .sameSite(NewCookie.SameSite.STRICT)
                .build();
    }

    /** Builds the user from the access token claims. The token came straight from Keycloak over the back channel, so it is not verified again here. */
    private SessionUser currentUser(String accessToken) {
        JsonNode claims = claims(accessToken);

        String sub = Objects.requireNonNullElse(textOrNull(claims, "sub"), "");
        String email = textOrNull(claims, "email");
        String username = Objects.requireNonNullElse(textOrNull(claims, "preferred_username"), Objects.requireNonNullElse(email, ""));

        String name = textOrNull(claims, "name");
        if (name == null) {
            String fullName = String.join(" ", Stream.of(
                            textOrNull(claims, "given_name"),
                            textOrNull(claims, "family_name"))
                    .filter(part -> part != null && !part.isBlank())
                    .toList());
            name = fullName.isBlank() ? username : fullName;
        }

        List<String> roles = new ArrayList<>();
        claims.path("realm_access").path("roles").forEach(role -> roles.add(role.asText()));

        return new SessionUser(sub, sub, username, email, name, username, null, roles, roles);
    }

    private JsonNode claims(String accessToken) {
        try {
            String payload = accessToken.split("\\.")[1];
            return mapper.readTree(Base64.getUrlDecoder().decode(payload));
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }

    private static String textOrNull(JsonNode node, String field) {
        JsonNode value = node.get(field);
        return value == null || value.isNull() ? null : value.asText();
    }

    private static boolean blank(String value) {
        return value == null || value.isBlank();
    }
}
