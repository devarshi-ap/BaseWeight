package io.github.devarshi_ap.baseweight_api.user;

import jakarta.validation.constraints.NotNull;

public record UpdateMeRequest (
    // User has [id, email, name, unitPref], but really can only update unitPref rn (google fills in rest)
    @NotNull(message = "Unit Preference is required")
    UnitPreference unitPref
) {}
