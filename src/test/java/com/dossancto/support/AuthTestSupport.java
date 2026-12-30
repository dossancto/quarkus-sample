package com.dossancto.support;

import io.restassured.specification.RequestSpecification;
import org.eclipse.microprofile.config.ConfigProvider;

import java.util.Map;

import static io.restassured.RestAssured.given;

/**
 * Authentication helpers for tests that call secured endpoints.
 *
 * <pre>{@code
 * given().spec(AuthTestSupport.bearer(TestUser.ADMIN))
 *     .when().get("/api/secure/admin")
 *     .then().statusCode(200);
 *
 * given().spec(AuthTestSupport.session(TestUser.ALICE))
 *     .when().get("/api/secure")
 *     .then().statusCode(200);
 * }</pre>
 *
 * Both helpers go through real Keycloak: bearer tokens use the password grant, and sessions use the
 * BFF login endpoint, so the test exercises the same paths as the SPA.
 */
public final class AuthTestSupport {

    public static final String SESSION_COOKIE = "shasha_session";

    private static final String LOGIN_PATH = "/api/auth/login";
    private static final String LOGOUT_PATH = "/api/auth/logout";

    private AuthTestSupport() {
    }

    /** Request spec carrying a fresh Keycloak access token as `Authorization: Bearer`. */
    public static RequestSpecification bearer(TestUser user) {
        return given().header("Authorization", "Bearer " + accessToken(user));
    }

    /** Request spec carrying a BFF session cookie, obtained through the login endpoint. */
    public static RequestSpecification session(TestUser user) {
        return given().cookie(SESSION_COOKIE, sessionCookie(user));
    }

    /** Fresh Keycloak access token from the password grant. */
    public static String accessToken(TestUser user) {
        return given()
                .contentType("application/x-www-form-urlencoded")
                .formParam("grant_type", "password")
                .formParam("client_id", clientId())
                .formParam("username", user.username())
                .formParam("password", user.password())
                .when().post(authServerUrl() + "/protocol/openid-connect/token")
                .then().statusCode(200)
                .extract().path("access_token");
    }

    /** Signs the user in through the BFF and returns the session cookie value. */
    public static String sessionCookie(TestUser user) {
        String cookie = given()
                .contentType("application/json")
                .body(Map.of("username", user.username(), "password", user.password()))
                .when().post(LOGIN_PATH)
                .then().statusCode(200)
                .extract().response().getCookie(SESSION_COOKIE);

        if (cookie == null) {
            throw new IllegalStateException("BFF login did not set " + SESSION_COOKIE);
        }

        return cookie;
    }

    /** Ends a BFF session created by {@link #sessionCookie(TestUser)}. */
    public static void logout(String sessionCookie) {
        given()
                .cookie(SESSION_COOKIE, sessionCookie)
                .when().post(LOGOUT_PATH)
                .then().statusCode(204);
    }

    private static String clientId() {
        return ConfigProvider.getConfig().getValue("shasha.auth.client-id", String.class);
    }

    private static String authServerUrl() {
        return ConfigProvider.getConfig().getValue("quarkus.oidc.auth-server-url", String.class);
    }
}
