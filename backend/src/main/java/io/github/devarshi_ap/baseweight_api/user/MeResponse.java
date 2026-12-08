package io.github.devarshi_ap.baseweight_api.user;

import java.util.Locale;
import java.util.UUID;

// use Java record as transparent & simple data-holding class for Response DTO JSON
record MeResponse (
    UUID id,
    String email,
    String name,
    String unitPref
    // leave out googleSub & timestamps (frontend doesnt need them)
) {
    public static MeResponse from(User user) {
        return new MeResponse(
            user.getId(),
            user.getEmail(),
            user.getName(),
            user.getUnitPref().name().toLowerCase(Locale.ROOT)
        );
    }
}