package com.dossancto.support;

import java.util.List;

/**
 * Users imported from src/main/resources/shasha-realm.json. Keep in sync with the realm file.
 */
public enum TestUser {

    ALICE("alice", "alice", List.of("user")),
    ADMIN("admin", "admin", List.of("user", "admin"));

    private final String username;
    private final String password;
    private final List<String> roles;

    TestUser(String username, String password, List<String> roles) {
        this.username = username;
        this.password = password;
        this.roles = roles;
    }

    public String username() {
        return username;
    }

    public String password() {
        return password;
    }

    public List<String> roles() {
        return roles;
    }
}
