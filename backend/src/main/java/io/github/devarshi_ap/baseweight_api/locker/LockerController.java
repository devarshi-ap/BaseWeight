package io.github.devarshi_ap.baseweight_api.locker;

import org.springframework.web.bind.annotation.RestController;

import io.github.devarshi_ap.baseweight_api.user.UserService;

import java.util.UUID;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;


@RestController 
@RequestMapping("/api/locker")
public class LockerController {
    private final LockerService lockerService;
    private final UserService userService;

    LockerController(LockerService lockerService, UserService userService) {
        this.lockerService = lockerService;
        this.userService = userService;
    }

    @GetMapping
    LockerResponse getLocker(@AuthenticationPrincipal OidcUser oidcUser) {
        UUID userId = userService.getByGoogleSub(oidcUser.getSubject()).getId(); // convert googleSub -> userId
        return lockerService.getLocker(userId);
    }
    
}
