package io.github.devarshi_ap.baseweight_api.gear;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

import io.github.devarshi_ap.baseweight_api.user.UserService;
import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.PathVariable;




@RestController
@RequestMapping("/api/gear")
class GearController {
    private final GearService gearService;
    private final UserService userService;

    // package-private constructor injection
    GearController(GearService gearService, UserService userService) {
        this.gearService = gearService;
        this.userService = userService;
    }

    // GET: returns all of the user's gear.
    @GetMapping
    @ResponseStatus(HttpStatus.OK)
    List<GearResponse> getGear(@AuthenticationPrincipal OidcUser oidcUser) { // // Spring fills in the oidcUser parameter from the session
        UUID userId = userService.getByGoogleSub(oidcUser.getSubject()).getId(); // convert googleSub -> userId
        return gearService.listGear(userId).stream().map(GearResponse::from).toList(); // get the list of gear as GearResponse[]
    }

    // POST: create a gearItem for userId with the provided GearRequest DTO
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    GearResponse postGear(@AuthenticationPrincipal OidcUser oidcUser, @RequestBody @Valid GearRequest gearRequest) {
        UUID userId = userService.getByGoogleSub(oidcUser.getSubject()).getId(); // convert googleSub -> userId
        GearItem created = gearService.createGear(userId, gearRequest);
        return GearResponse.from(created);
    }

    // PUT: update/replace an existing gearItem at a specific gearId
    @PutMapping("/{gearId}")
    @ResponseStatus(HttpStatus.OK)
    GearResponse putGear(@AuthenticationPrincipal OidcUser oidcUser, @PathVariable UUID gearId, @RequestBody @Valid GearRequest updatedGearRequest) {
        UUID userId = userService.getByGoogleSub(oidcUser.getSubject()).getId(); // convert googleSub -> userId
        return GearResponse.from(gearService.updateGear(userId, gearId, updatedGearRequest));
    }

    // DELETE: remove a gearItem by gearId
    @DeleteMapping("/{gearId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void deleteGear(@AuthenticationPrincipal OidcUser oidcUser, @PathVariable UUID gearId) {
        UUID userId = userService.getByGoogleSub(oidcUser.getSubject()).getId(); // convert googleSub -> userId
        gearService.deleteGear(userId, gearId);
    }

}
