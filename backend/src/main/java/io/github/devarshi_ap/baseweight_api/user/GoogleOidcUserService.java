/*
OpenID Connect (OIDC) is an identity auth protocol built on top of OAuth2 that elts apps verify who a user is and retrieve basic profile details
OIDC handles authentication (who is user) vs. OAuth2 handles authorization (what can the user access)
*/

package io.github.devarshi_ap.baseweight_api.user;

import org.springframework.security.oauth2.client.oidc.userinfo.OidcUserRequest;
import org.springframework.security.oauth2.client.oidc.userinfo.OidcUserService;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.oidc.user.DefaultOidcUser;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.stereotype.Service;

@Service 
public class GoogleOidcUserService extends OidcUserService {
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
        String name = oidcUser.getFullName();

        // 3. Either FIND or CREATE the user in your database
        User localUser = userService.signInOrRegister(googleSub, email, name);

        // 4. Return a new OidcUser with your custom authorities
        return new DefaultOidcUser(null, oidcUser.getIdToken(), oidcUser.getUserInfo());
    }
}
