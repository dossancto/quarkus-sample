package com.dossancto;

import com.dossancto.support.AuthTestSupport;
import com.dossancto.support.TestUser;
import io.quarkus.test.junit.QuarkusTest;
import org.junit.jupiter.api.Test;

import static com.dossancto.support.AuthTestSupport.bearer;
import static com.dossancto.support.AuthTestSupport.session;
import static io.restassured.RestAssured.given;
import static org.hamcrest.CoreMatchers.is;

@QuarkusTest
class SecuredResourceTest {

    private static final String SECURE_ENDPOINT = "/api/secure";
    private static final String ADMIN_ENDPOINT = "/api/secure/admin";

    @Test
    void rejectsAnonymousRequests() {
        given().when().get(SECURE_ENDPOINT).then().statusCode(401);
        given().when().get(ADMIN_ENDPOINT).then().statusCode(401);
    }

    @Test
    void rejectsInvalidBearerToken() {
        given()
                .header("Authorization", "Bearer not-a-real-token")
                .when().get(SECURE_ENDPOINT)
                .then().statusCode(401);
    }

    @Test
    void greetsAuthenticatedUserWithBearerToken() {
        given().spec(bearer(TestUser.ALICE))
                .when().get(SECURE_ENDPOINT)
                .then()
                .statusCode(200)
                .body(is("Hello alice"));
    }

    @Test
    void forbidsNonAdminFromAdminEndpoint() {
        given().spec(bearer(TestUser.ALICE))
                .when().get(ADMIN_ENDPOINT)
                .then().statusCode(403);
    }

    @Test
    void allowsAdminOnAdminEndpoint() {
        given().spec(bearer(TestUser.ADMIN))
                .when().get(ADMIN_ENDPOINT)
                .then()
                .statusCode(200)
                .body(is("Hello admin admin"));
    }

    @Test
    void authenticatesWithSessionCookieFromBff() {
        given().spec(session(TestUser.ALICE))
                .when().get(SECURE_ENDPOINT)
                .then()
                .statusCode(200)
                .body(is("Hello alice"));

        given().spec(session(TestUser.ALICE))
                .when().get(ADMIN_ENDPOINT)
                .then().statusCode(403);
    }

    @Test
    void rejectsSessionCookieAfterLogout() {
        String cookie = AuthTestSupport.sessionCookie(TestUser.ADMIN);

        given().cookie(AuthTestSupport.SESSION_COOKIE, cookie)
                .when().get(ADMIN_ENDPOINT)
                .then()
                .statusCode(200)
                .body(is("Hello admin admin"));

        AuthTestSupport.logout(cookie);

        given().cookie(AuthTestSupport.SESSION_COOKIE, cookie)
                .when().get(SECURE_ENDPOINT)
                .then().statusCode(401);
    }
}
