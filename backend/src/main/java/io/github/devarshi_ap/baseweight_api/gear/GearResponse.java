// immutable DTO for shaping the exact data returned to the client for Gear (API contract in direction of Server->Client)

package io.github.devarshi_ap.baseweight_api.gear;

import java.util.UUID;

record GearResponse (
    // data-holding class for Gear Response
    UUID id,
    Long slotId,
    String name,
    Integer unitWeightG,
    Integer totalWeightG,
    Integer quantity,
    String photoUrl
) {
    public static GearResponse from(GearItem gearItem) {
        return new GearResponse(
            gearItem.getId(), 
            gearItem.getSlotId(), 
            gearItem.getName(), 
            gearItem.getUnitWeightG(), 
            gearItem.getTotalWeightG(), 
            gearItem.getQuantity(), 
            gearItem.getPhotoUrl()
        );
    }
}
