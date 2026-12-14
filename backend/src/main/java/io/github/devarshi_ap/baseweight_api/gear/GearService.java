package io.github.devarshi_ap.baseweight_api.gear;

import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import io.github.devarshi_ap.baseweight_api.catalog.CatalogService;

// Public entry point for the gear feature. Every method is scoped to one user:
// items are only ever looked up by (id, userId), and slots are checked with CatalogService.
@Service
public class GearService {

    private final GearItemRepository gearItemRepository;
    private final CatalogService catalogService;

    GearService(GearItemRepository gearItemRepository, CatalogService catalogService) {
        this.gearItemRepository = gearItemRepository;
        this.catalogService = catalogService;
    }

    @Transactional(readOnly = true)
    public List<GearItem> listGear(UUID userId) {
        return gearItemRepository.findAllByUserId(userId);
    }

    @Transactional
    public GearItem createGear(UUID userId, GearRequest request) {
        requireUsableSlot(userId, request.slotId());

        return gearItemRepository.save(new GearItem(
                userId,
                request.slotId(),
                request.name(),
                request.unitWeightG(),
                request.quantity(),
                null));
    }

    // PUT = full replacement: @Valid has already guaranteed every field is present and in range
    @Transactional
    public GearItem updateGear(UUID userId, UUID gearId, GearRequest request) {
        GearItem gearItem = findOwned(userId, gearId);

        // Only re-check the slot when it actually changes
        if (!request.slotId().equals(gearItem.getSlotId())) {
            requireUsableSlot(userId, request.slotId());
        }

        gearItem.setSlotId(request.slotId());
        gearItem.setName(request.name());
        gearItem.setUnitWeightG(request.unitWeightG());
        gearItem.setQuantity(request.quantity());

        // No save() needed: dirty checking writes the changes when the transaction commits
        return gearItem;
    }

    @Transactional
    public void deleteGear(UUID userId, UUID gearId) {
        gearItemRepository.delete(findOwned(userId, gearId));
    }

    // Someone else's item is treated as "not found", so we never confirm it exists
    private GearItem findOwned(UUID userId, UUID gearId) {
        return gearItemRepository.findByIdAndUserId(gearId, userId)
                .orElseThrow(() -> new GearNotFoundException(gearId));
    }

    private void requireUsableSlot(UUID userId, Long slotId) {
        if (!catalogService.canUseSlot(userId, slotId)) {
            throw new InvalidSlotException(slotId);
        }
    }
}