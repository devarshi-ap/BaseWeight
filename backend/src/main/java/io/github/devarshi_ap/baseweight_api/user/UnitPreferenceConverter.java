/*
Java wants IMPERIAL, your database insists on 'imperial'. 
*/

package io.github.devarshi_ap.baseweight_api.user;

import java.util.Locale;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true) // every UnitPreference field gets translated in both directions automatically
class UnitPreferenceConverter implements AttributeConverter<UnitPreference, String>{

    // convert an enum constant to text string
    @Override
    public String convertToDatabaseColumn(UnitPreference unitPref) {
        return unitPref == null ? null : unitPref.name().toLowerCase(Locale.ROOT);
    }

    // converts a text string into an enum constant
    @Override 
    public UnitPreference convertToEntityAttribute(String unitPref) {
        return unitPref == null ? null : UnitPreference.valueOf(unitPref.toUpperCase(Locale.ROOT));
    }
    
}
