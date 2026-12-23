package io.github.devarshi_ap.baseweight_api.user;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;


@RestController
@RequestMapping("/api/me")
class MeController {
    private final UserService userService;

    // Package-private constructor injection
    MeController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping
    MeResponse getMe(@AuthenticationPrincipal OidcUser oidcUser) {
        String subject = oidcUser.getSubject();
        User user = userService.getByGoogleSub(subject);
        return MeResponse.from(user);
    }

    @PatchMapping
    MeResponse patchMe(@AuthenticationPrincipal OidcUser oidcUser, @RequestBody @Valid UpdateMeRequest updateMeRequest) {
        return MeResponse.from(userService.updateUnitPreference(oidcUser.getSubject(), updateMeRequest.unitPref()));
    }
    
}
