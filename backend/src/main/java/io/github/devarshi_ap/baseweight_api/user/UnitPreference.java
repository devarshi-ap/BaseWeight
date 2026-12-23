package io.github.devarshi_ap.baseweight_api.user;

import java.util.Locale;

import com.fasterxml.jackson.annotation.JsonCreator;

public enum UnitPreference {
    IMPERIAL,
    METRIC;

    @JsonCreator
    public static UnitPreference fromValue(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        return UnitPreference.valueOf(value.trim().toUpperCase(Locale.ROOT));
    }
}