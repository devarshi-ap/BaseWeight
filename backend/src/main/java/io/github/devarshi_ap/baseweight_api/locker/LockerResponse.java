package io.github.devarshi_ap.baseweight_api.locker;

import java.util.List;
import java.util.UUID;

// Each GET /api/locker gives you LockerResponse, which holds 11 LockerSystems, each holding their own LockerSlots, with LockerItems (GearItems) assigned to them
public record LockerResponse (
    // Top level, the whole response for GET /api/locker
    // Holds the locker-wide totals (items & weight) and the list of systems
    int totalItems,
    int totalWeightG,
    List<LockerSystem> systems
) {
    public record LockerSystem (
        // 1 of 11 systems
        Long id, // since systems.id is bigint
        String name,
        int packingOrder,
        int itemCount, // number of gear entries (not sum of quantities)
        int totalWeightG,
        List<LockerSlot> slots
    ) {
        public record LockerSlot (
            // 1 slot inside 1 system
            Long id, // since slots.id is biging
            String name,
            boolean core,
            boolean custom,
            List<LockerItem> items
        ) {
            public record LockerItem (
                // 1 gear entry the user owns
                // Could've used GearResponse record but just stay package-private
                UUID id,
                String name,
                int unitWeightG,
                int quantity,
                int totalWeightG
            ) {}
        }
    }
}
