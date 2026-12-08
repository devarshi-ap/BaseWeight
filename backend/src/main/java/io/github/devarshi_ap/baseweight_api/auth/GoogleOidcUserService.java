/*
OpenID Connect (OIDC) is an identity auth protocol built on top of OAuth2 that elts apps verify who a user is and retrieve basic profile details
OIDC handles authentication (who is user) vs. OAuth2 handles authorization (what can the user access)
*/

package io.github.devarshi_ap.baseweight_api.auth;
import io.github.devarshi_ap.baseweight_api.user.UserService;

import org.springframework.security.oauth2.client.oidc.userinfo.OidcUserRequest;
import org.springframework.security.oauth2.client.oidc.userinfo.OidcUserService;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.stereotype.Service;

// Runs on every Google sign-in: lets Spring verify the user with Google,
// then creates or updates our own users row for them.
@Service 
class GoogleOidcUserService extends OidcUserService {
    
    private final UserService userService;

    // dependency-inject in contructor
    public GoogleOidcUserService(UserService userService) {
        this.userService = userService;
    }

    @Override
    public OidcUser loadUser(OidcUserRequest userRequest) throws OAuth2AuthenticationException {
        // 1. Fetch the user from Google
        OidcUser oidcUser = super.loadUser(userRequest);

        // 2. Extract stable Google ID (googleSub) and profile info
        String googleSub = oidcUser.getSubject();
        String email = oidcUser.getEmail();
        String name = displayNameOrFallback(oidcUser.getFullName(), email);

        // CREATE/UPDATE the user in your database
        userService.signInOrRegister(googleSub, email, name);

        // 3. Return Google's user unchanged so Spring keeps its authorities and ID token
        return oidcUser;
    }

    // Some Google accounts have no full name; users.name is NOT NULL
    private static String displayNameOrFallback(String fullName, String email) {
        if (fullName != null && !fullName.isBlank()) {
            return fullName;
        }
        return email.substring(0, email.indexOf('@'));
    }
}
