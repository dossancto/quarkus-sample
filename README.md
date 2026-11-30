# shasha

This project uses Quarkus, the Supersonic Subatomic Java Framework.

If you want to learn more about Quarkus, please visit its website: <https://quarkus.io/>.

## Requirements

- JDK 25
- Docker (running). Postgres and Keycloak are started automatically for you.
- Node.js 26 and pnpm 10 (Quinoa uses pnpm for the Svelte application).

The Maven wrapper (`./mvnw`) is included, so you don't need to install Maven.

## Svelte application

The Svelte application from `src/main/webui/` is served by Quinoa at the root URL. Quinoa runs `pnpm install`
and the Svelte build automatically; the checked-in `pnpm-lock.yaml` makes installs reproducible.

The frontend defaults to the local Keycloak instance. To override it, copy
`src/main/webui/.env.example` to `src/main/webui/.env` and set:

```dotenv
PUBLIC_KEYCLOAK_URL=http://localhost:8180
PUBLIC_KEYCLOAK_REALM=shasha
PUBLIC_KEYCLOAK_CLIENT_ID=shasha-app
```

The login flow uses the generated Orval + Svelte Query Keycloak client. Access and refresh tokens are
stored in browser `localStorage`; access tokens are refreshed automatically before expiry. Registration
uses Keycloak's hosted registration page and a PKCE authorization-code callback.

## Quick start

```shell script
git clone <repo-url> shasha
cd shasha
./mvnw quarkus:dev
```

That's it. In dev mode Quarkus starts:

- **Postgres** (Dev Services), with the datasource configured automatically.
- **Keycloak** (Dev Services), with the `shasha` realm imported from `src/main/resources/shasha-realm.json`.

The app is available at <http://localhost:8080>.

### Default Keycloak users

| Username | Password | Realm roles    |
|----------|----------|----------------|
| `alice`  | `alice`  | `user`         |
| `admin`  | `admin`  | `user`, `admin` |

Realm: `shasha`. Public client: `shasha-app` (direct access grants are enabled, so you can get tokens with curl).

Keycloak is available at <http://localhost:8180> in dev mode (admin console: `admin` / `admin`).

Try the secured endpoints:

```shell script
TOKEN=$(curl -s -d grant_type=password -d client_id=shasha-app -d username=alice -d password=alice \
  http://localhost:8180/realms/shasha/protocol/openid-connect/token | jq -r .access_token)

curl -H "Authorization: Bearer $TOKEN" http://localhost:8080/secure        # any logged-in user
curl -H "Authorization: Bearer $TOKEN" http://localhost:8080/secure/admin  # admin role only (alice gets 403)
```

Log in as `admin` to get 200 on `/secure/admin`.

> **_NOTE:_**  Quarkus now ships with a Dev UI, which is available in dev mode only at <http://localhost:8080/q/dev/>.

### Changing the realm

Edit `src/main/resources/shasha-realm.json` (users, roles, clients) and restart dev mode. Dev Services re-imports it on every start.

## Running with docker-compose (packaged app)

`docker-compose.yml` starts Postgres and Keycloak with fixed ports for running the packaged jar:

```shell script
docker compose up -d
./mvnw package
java -jar target/quarkus-app/quarkus-run.jar
```

Keycloak runs on <http://localhost:8180> (admin console login: `admin` / `admin`) and imports the same `shasha` realm. Postgres runs on port `5432`. If that port is already in use, pick another one:

```shell script
POSTGRES_PORT=5433 docker compose up -d
DB_URL=jdbc:postgresql://localhost:5433/shasha java -jar target/quarkus-app/quarkus-run.jar
```

Dev mode and the compose Keycloak both use port `8180`, so stop `docker compose` before running `quarkus:dev`, or change the port in `application.properties`.

Production settings can be overridden with environment variables: `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, and `KEYCLOAK_URL` (default `http://localhost:8180`).

## Packaging and running the application

The application can be packaged using:

```shell script
./mvnw package
```

It produces the `quarkus-run.jar` file in the `target/quarkus-app/` directory.
Be aware that it’s not an _über-jar_ as the dependencies are copied into the `target/quarkus-app/lib/` directory.

The application is now runnable using `java -jar target/quarkus-app/quarkus-run.jar`.

If you want to build an _über-jar_, execute the following command:

```shell script
./mvnw package -Dquarkus.package.jar.type=uber-jar
```

The application, packaged as an _über-jar_, is now runnable using `java -jar target/*-runner.jar`.

## Creating a native executable

You can create a native executable using:

```shell script
./mvnw package -Dnative
```

Or, if you don't have GraalVM installed, you can run the native executable build in a container using:

```shell script
./mvnw package -Dnative -Dquarkus.native.container-build=true
```

You can then execute your native executable with: `./target/shasha-1.0.0-SNAPSHOT-runner`

If you want to learn more about building native executables, please consult <https://quarkus.io/guides/maven-tooling>.

## Related Guides

- REST ([guide](https://quarkus.io/guides/rest)): Build RESTful web services and APIs using Jakarta REST (formerly JAX-RS)
- Container Image Docker ([guide](https://quarkus.io/guides/container-image#docker)): Build container images of your application using Docker
- Observation ([guide](https://quarkus.io/guides/telemetry-micrometer-observation)): Micrometer Observation API support with optional OpenTelemetry tracing
- REST Jackson ([guide](https://quarkus.io/guides/rest#json-serialisation)): Jackson serialization support for Quarkus REST. This extension is not compatible with the quarkus-resteasy extension, or any of the extensions that depend on it
- OpenTelemetry ([guide](https://quarkus.io/guides/opentelemetry)): Use OpenTelemetry to trace services
- Hibernate ORM with Panache ([guide](https://quarkus.io/guides/hibernate-orm-panache)): Simplified JPA/Hibernate data access layer with active record and repository patterns
- SmallRye JWT ([guide](https://quarkus.io/guides/security-jwt)): Secure your applications with JSON Web Token
- JDBC Driver - PostgreSQL ([guide](https://quarkus.io/guides/datasource)): Connect to the PostgreSQL database via JDBC

## Provided Code

### Hibernate ORM

Create your first JPA entity

[Related guide section...](https://quarkus.io/guides/hibernate-orm)


[Related Hibernate with Panache section...](https://quarkus.io/guides/hibernate-orm-panache)


### REST

Easily start your REST Web Services

[Related guide section...](https://quarkus.io/guides/getting-started-reactive#reactive-jax-rs-resources)
